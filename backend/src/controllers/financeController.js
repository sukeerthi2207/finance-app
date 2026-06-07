import { ActivityLog, Expense, FeeStructure, Notification, Payment, Reminder, Scholarship, Student } from "../models/FinanceModels.js";
import { User } from "../models/User.js";
import mongoose from "mongoose";
import { logActivity } from "../utils/activityLogger.js";
import { deliverReminder } from "../utils/notificationService.js";
import { emitFinanceUpdate } from "../config/socket.js";
import {
  buildAiReminderMessage,
  generateAllRemindersForPendingStudents,
  getStudentBalance,
  listPendingFeeStudents,
  syncPendingReminderQueue
} from "../utils/reminderEngine.js";

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const findStudent = (id) => {
  const query = [{ studentId: id }];
  if (mongoose.Types.ObjectId.isValid(id)) query.push({ _id: id });
  return Student.findOne({ $or: query });
};

const statusFromBalance = (balance) => {
  if (balance.due <= 0) return "paid";
  if (balance.dueDate && new Date(balance.dueDate) < new Date()) return "overdue";
  if (balance.paid > 0 || balance.discount > 0) return "partial";
  return "pending";
};

const scholarshipStatusFor = (scholarship) => {
  if (!scholarship) return "none";
  if (scholarship.status === "verified") return "approved";
  return scholarship.status;
};

const createStudentSnapshot = async (student) => {
  const balance = await getStudentBalance(student);
  const scholarship = await Scholarship.findOne({ student: student._id }).sort({ createdAt: -1 });
  const feeStatus = statusFromBalance(balance);
  const scholarshipStatus = scholarshipStatusFor(scholarship);
  if (student.feeStatus !== feeStatus || student.scholarshipStatus !== scholarshipStatus) {
    await Student.updateOne({ _id: student._id }, { feeStatus, scholarshipStatus });
  }
  return {
    ...student.toObject(),
    feeStatus,
    scholarshipStatus,
    totalFee: balance.total,
    paid: balance.paid,
    due: balance.due,
    dueDate: balance.dueDate,
    scholarshipAmount: balance.discount
  };
};

export const getOverview = asyncHandler(async (_req, res) => {
  await syncPendingReminderQueue();
  const students = await Student.find().sort({ createdAt: -1 });
  const fees = await FeeStructure.find();
  const payments = await Payment.find({ status: "paid" }).populate("student", "name course studentId");
  const expenses = await Expense.find().sort({ date: -1 });
  const scholarships = await Scholarship.find().populate("student", "name studentId");
  const activities = await ActivityLog.find().populate("actor", "name role").sort({ createdAt: -1 }).limit(10);
  const snapshots = await Promise.all(students.map(createStudentSnapshot));
  const balances = await Promise.all(students.map(async (student) => ({ student, ...(await getStudentBalance(student)) })));
  const expectedRevenue = balances.reduce((sum, item) => sum + item.total, 0);
  const collected = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const expenseTotal = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const notificationsSent = await Reminder.countDocuments({ status: "sent" });

  const expenseByCategory = Object.values(expenses.reduce((acc, expense) => {
    acc[expense.category] ||= { name: expense.category, amount: 0 };
    acc[expense.category].amount += expense.amount;
    return acc;
  }, {}));

  const revenueByMonth = Object.values(payments.reduce((acc, payment) => {
    const date = new Date(payment.paidAt);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    acc[key] ||= { month: key, revenue: 0, collection: 0 };
    acc[key].revenue += payment.amount;
    return acc;
  }, {})).sort((a, b) => a.month.localeCompare(b.month));

  const paidStudents = snapshots.filter((s) => s.feeStatus === "paid").length;

  res.json({
    summary: {
      students: students.length,
      expectedRevenue,
      collected,
      totalRevenue: collected,
      pendingDues: balances.reduce((sum, item) => sum + item.due, 0),
      expenses: expenseTotal,
      scholarships: scholarships.filter((item) => item.status === "verified").reduce((sum, item) => sum + item.verifiedAmount, 0),
      paidFees: collected,
      pendingFees: balances.reduce((sum, item) => sum + item.due, 0),
      overdueStudents: snapshots.filter((student) => student.feeStatus === "overdue").length,
      paidStudents,
      scholarshipApprovals: scholarships.filter((item) => item.status === "verified").length,
      reminderNotifications: notificationsSent,
      notificationsSent
    },
    students: snapshots,
    feeStatus: snapshots.map((item) => ({
      studentId: item.studentId,
      name: item.name,
      course: item.course,
      year: item.year,
      section: item.section,
      email: item.email,
      phone: item.phone,
      total: item.totalFee,
      paid: item.paid,
      due: item.due,
      dueDate: item.dueDate,
      status: item.feeStatus,
      scholarshipStatus: item.scholarshipStatus
    })),
    expenseByCategory,
    revenueByMonth,
    scholarships,
    recentPayments: payments.slice(-8).reverse(),
    expenses: expenses.slice(0, 8),
    fees,
    activities
  });
});

export const getStudentDashboard = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ $or: [{ user: req.user._id }, { email: req.user.email }] });
  if (!student) return res.status(404).json({ message: "Student profile not found" });
  const balance = await getStudentBalance(student);
  const payments = await Payment.find({ student: student._id }).sort({ paidAt: -1 });
  const scholarship = await Scholarship.findOne({ student: student._id }).sort({ createdAt: -1 });
  const reminders = await Reminder.find({ student: student._id }).sort({ sentAt: -1 }).limit(5);
  const notifications = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(10);
  res.json({ student, balance, payments, scholarship, reminders, notifications });
});

export const addStudent = asyncHandler(async (req, res) => {
  const { name, email, password = "Student@123", studentId, phone, course, department, year, section = "A", guardianName } = req.body;
  if (!name || !email || !studentId || !course || !department || !year) {
    return res.status(400).json({ message: "Name, email, student id, course, department and year are required" });
  }
  const duplicate = await Student.findOne({ $or: [{ studentId }, { email }] });
  if (duplicate) return res.status(409).json({ message: "Student ID or email already exists" });
  let user = await User.findOne({ email });
  if (!user) user = await User.create({ name, email, password, role: "student", phone });
  const student = await Student.create({ user: user._id, name, email, studentId, phone, course, department, year, section, guardianName });
  user.student = student._id;
  await user.save();
  await syncPendingReminderQueue();
  await logActivity(req, { action: "Created student", module: "Students", entityId: student._id, metadata: { studentId, course } });
  emitFinanceUpdate("student-added", { studentId: student.studentId });
  res.status(201).json(await createStudentSnapshot(student));
});

export const updateStudent = asyncHandler(async (req, res) => {
  const student = await findStudent(req.params.id);
  if (!student) return res.status(404).json({ message: "Student not found" });
  const fields = ["name", "email", "phone", "course", "department", "year", "section", "guardianName", "status"];
  fields.forEach((field) => {
    if (req.body[field] !== undefined) student[field] = req.body[field];
  });
  await student.save();
  if (req.body.name && student.user) await User.updateOne({ _id: student.user }, { name: req.body.name, phone: req.body.phone });
  await syncPendingReminderQueue();
  await logActivity(req, { action: "Updated student", module: "Students", entityId: student._id });
  emitFinanceUpdate("student-updated", { studentId: student.studentId });
  res.json(await createStudentSnapshot(student));
});

export const deleteStudent = asyncHandler(async (req, res) => {
  const student = await findStudent(req.params.id);
  if (!student) return res.status(404).json({ message: "Student not found" });
  await Payment.deleteMany({ student: student._id });
  await Reminder.deleteMany({ student: student._id });
  await Scholarship.deleteMany({ student: student._id });
  await Notification.deleteMany({ "metadata.studentId": student.studentId });
  await student.deleteOne();
  await logActivity(req, { action: "Deleted student", module: "Students", entityId: req.params.id });
  emitFinanceUpdate("student-deleted", { studentId: student.studentId });
  res.json({ message: "Student deleted successfully" });
});

export const listStudents = asyncHandler(async (_req, res) => {
  await syncPendingReminderQueue();
  const students = await Student.find().sort({ createdAt: -1 });
  res.json(await Promise.all(students.map(createStudentSnapshot)));
});

export const createFeeStructure = asyncHandler(async (req, res) => {
  const fee = await FeeStructure.create(req.body);
  await logActivity(req, { action: "Created fee structure", module: "Fees", entityId: fee._id, metadata: { course: fee.course } });
  emitFinanceUpdate("fee-structure", { course: fee.course });
  res.status(201).json(fee);
});

export const listFeeStructures = asyncHandler(async (_req, res) => res.json(await FeeStructure.find().sort({ createdAt: -1 })));

export const createExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.create(req.body);
  await logActivity(req, { action: "Created expense", module: "Expenses", entityId: expense._id, metadata: { amount: expense.amount, category: expense.category } });
  emitFinanceUpdate("expense", { category: expense.category });
  res.status(201).json(expense);
});

export const recordPayment = asyncHandler(async (req, res) => {
  const { studentId, feeStructureId, amount, method = "upi" } = req.body;
  const student = await findStudent(studentId);
  const feeStructure = (feeStructureId && await FeeStructure.findById(feeStructureId)) || await FeeStructure.findOne({ course: student?.course }).sort({ createdAt: -1 });
  if (!student || !feeStructure || !amount) return res.status(400).json({ message: "Valid student, fee structure and amount are required" });
  const payment = await Payment.create({
    student: student._id,
    feeStructure: feeStructure._id,
    amount,
    method,
    status: "paid",
    transactionId: `TXN-${Date.now()}`,
    receiptNo: `RCPT-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`
  });
  await logActivity(req, { action: "Recorded payment", module: "Payments", entityId: payment._id, metadata: { amount, studentId: student.studentId } });
  await syncPendingReminderQueue();
  emitFinanceUpdate("payment", { studentId: student.studentId, amount });
  res.status(201).json(await payment.populate("student", "name studentId course"));
});

export const listPayments = asyncHandler(async (_req, res) => {
  const payments = await Payment.find().populate("student", "name studentId course section email phone").populate("feeStructure", "course academicYear dueDate").sort({ paidAt: -1 }).limit(200);
  res.json(payments);
});

export const downloadReceipt = asyncHandler(async (req, res) => {
  const payment = await Payment.findById(req.params.id).populate("student", "name studentId course email");
  if (!payment) return res.status(404).json({ message: "Receipt not found" });
  res.setHeader("Content-Type", "text/plain");
  res.setHeader("Content-Disposition", `attachment; filename=${payment.receiptNo}.txt`);
  res.send([
    "Narayana Engineering College — Fee Receipt",
    `Receipt No: ${payment.receiptNo}`,
    `Student: ${payment.student.name} (${payment.student.studentId})`,
    `Course: ${payment.student.course}`,
    `Amount: INR ${payment.amount}`,
    `Method: ${payment.method}`,
    `Transaction: ${payment.transactionId}`,
    `Date: ${payment.paidAt.toISOString().slice(0, 10)}`
  ].join("\n"));
});

export const verifyScholarship = asyncHandler(async (req, res) => {
  const { scholarshipId, studentId, schemeName, requestedAmount, verifiedAmount, status = "verified", verifierNotes } = req.body;
  const student = studentId ? await findStudent(studentId) : null;
  if (!student && !scholarshipId) return res.status(400).json({ message: "Valid student is required" });
  const scholarship = scholarshipId
    ? await Scholarship.findByIdAndUpdate(scholarshipId, { verifiedAmount, status, verifierNotes }, { new: true })
    : await Scholarship.create({ student: student._id, schemeName, requestedAmount, verifiedAmount, status, verifierNotes });
  await logActivity(req, { action: `${status} scholarship`, module: "Scholarships", entityId: scholarship._id, metadata: { schemeName: scholarship.schemeName, verifiedAmount } });
  emitFinanceUpdate("scholarship", { status });
  res.json(scholarship);
});

export const sendAiReminders = asyncHandler(async (req, res) => {
  const result = await generateAllRemindersForPendingStudents({
    sendNow: true,
    deliver: deliverReminder
  });
  await logActivity(req, { action: "Generated AI reminders", module: "Reminders", metadata: { count: result.count } });
  res.json({ count: result.count, reminders: result.created, skipped: result.skipped });
});

export const autoGenerateReminders = asyncHandler(async (req, res) => {
  const reminders = await syncPendingReminderQueue();
  await logActivity(req, { action: "Synchronized automatic reminder queue", module: "Reminders", metadata: { count: reminders.length } });
  res.json({ count: reminders.length, reminders });
});

export const listPendingReminders = asyncHandler(async (_req, res) => {
  await syncPendingReminderQueue();
  res.json(await listPendingFeeStudents());
});

export const listReminderHistory = asyncHandler(async (_req, res) => {
  const reminders = await Reminder.find().populate("student", "name studentId course email phone").sort({ createdAt: -1 }).limit(100);
  res.json(reminders);
});

export const sendReminderToStudent = asyncHandler(async (req, res) => {
  const student = await findStudent(req.params.studentId);
  if (!student) return res.status(404).json({ message: "Student not found" });
  const balance = await getStudentBalance(student);
  if (balance.due <= 0) return res.status(400).json({ message: "Student has no pending fees" });
  const message = req.body.message || buildAiReminderMessage(student, balance);
  const reminders = await deliverReminder({ student, message, balance, channels: ["email", "sms", "in_app"] });
  await logActivity(req, { action: "Sent email/SMS/in-app reminder", module: "Reminders", entityId: student._id, metadata: { studentId: student.studentId, due: balance.due } });
  emitFinanceUpdate("reminder-sent", { studentId: student.studentId });
  res.status(201).json({ message: "Reminders sent successfully", reminders });
});

export const listScholarships = asyncHandler(async (_req, res) => {
  const scholarships = await Scholarship.find().populate("student", "name studentId course email").sort({ createdAt: -1 });
  res.json(scholarships);
});

export const createScholarship = asyncHandler(async (req, res) => {
  const { studentId, schemeName, scholarshipType, requestedAmount, amount, incomeCertificate, documents = [] } = req.body;
  const student = await findStudent(studentId);
  if (!student) return res.status(404).json({ message: "Student not found" });
  const scholarship = await Scholarship.create({
    student: student._id,
    schemeName: schemeName || scholarshipType,
    requestedAmount: requestedAmount || amount,
    verifiedAmount: 0,
    status: "pending",
    documents: incomeCertificate ? [incomeCertificate, ...documents] : documents
  });
  student.scholarshipStatus = "pending";
  await student.save();
  await logActivity(req, { action: "Submitted scholarship", module: "Scholarships", entityId: scholarship._id, metadata: { studentId: student.studentId } });
  emitFinanceUpdate("scholarship-submitted", { studentId: student.studentId });
  res.status(201).json(scholarship);
});

export const updateScholarshipStatus = asyncHandler(async (req, res) => {
  const { status, verifiedAmount = 0, verifierNotes = "" } = req.body;
  if (!["pending", "verified", "rejected"].includes(status)) return res.status(400).json({ message: "Invalid scholarship status" });
  const scholarship = await Scholarship.findByIdAndUpdate(req.params.id, { status, verifiedAmount, verifierNotes }, { new: true }).populate("student", "name studentId course");
  if (!scholarship) return res.status(404).json({ message: "Scholarship not found" });
  await Student.updateOne({ _id: scholarship.student._id }, { scholarshipStatus: scholarshipStatusFor(scholarship) });
  await syncPendingReminderQueue();
  await logActivity(req, { action: `Updated scholarship to ${status}`, module: "Scholarships", entityId: scholarship._id, metadata: { verifiedAmount } });
  emitFinanceUpdate("scholarship-updated", { status });
  res.json(scholarship);
});

export const listActivities = asyncHandler(async (_req, res) => {
  const activities = await ActivityLog.find().populate("actor", "name role").sort({ createdAt: -1 }).limit(100);
  res.json(activities);
});

export const listNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50);
  res.json(notifications);
});

export const markNotificationRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { read: true },
    { new: true }
  );
  if (!notification) return res.status(404).json({ message: "Notification not found" });
  res.json(notification);
});

export const markAllNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
  res.json({ message: "All notifications marked as read" });
});

export const deletePayment = asyncHandler(async (req, res) => {
  const payment = await Payment.findByIdAndDelete(req.params.id);
  if (!payment) return res.status(404).json({ message: "Payment not found" });
  await logActivity(req, { action: "Deleted payment", module: "Payments", entityId: req.params.id });
  emitFinanceUpdate("payment-deleted", {});
  res.json({ message: "Payment deleted" });
});

export const deleteExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.findByIdAndDelete(req.params.id);
  if (!expense) return res.status(404).json({ message: "Expense not found" });
  await logActivity(req, { action: "Deleted expense", module: "Expenses", entityId: req.params.id });
  res.json({ message: "Expense deleted" });
});

export const forecastBudget = asyncHandler(async (_req, res) => {
  const expenses = await Expense.find().sort({ date: 1 });
  const monthly = Object.values(expenses.reduce((acc, expense) => {
    const date = new Date(expense.date);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    acc[key] ||= { month: key, amount: 0 };
    acc[key].amount += expense.amount;
    return acc;
  }, {}));
  const last = monthly.at(-1)?.amount || 100000;
  const avgGrowth = monthly.length > 1 ? monthly.slice(1).reduce((sum, point, index) => sum + ((point.amount - monthly[index].amount) / Math.max(monthly[index].amount, 1)), 0) / (monthly.length - 1) : 0.06;
  const forecast = Array.from({ length: 6 }, (_, index) => ({ month: `M+${index + 1}`, predictedExpense: Math.round(last * Math.pow(1 + avgGrowth, index + 1)) }));
  res.json({
    model: "API forecast. Run ai/budget_forecasting.py for the Scikit-learn implementation.",
    historical: monthly,
    forecast,
    recommendation: avgGrowth > 0.08 ? "Expense growth is high. Review vendor contracts and department budgets." : "Expense growth is stable. Continue monthly monitoring."
  });
});
