import { FeeStructure, Payment, Reminder, Scholarship, Student } from "../models/FinanceModels.js";

const feeTotal = (fee) =>
  ["tuitionFee", "examFee", "libraryFee", "labFee", "hostelFee"].reduce((sum, key) => sum + (fee?.[key] || 0), 0);

export const getStudentBalance = async (student) => {
  const fee = await FeeStructure.findOne({ course: student.course }).sort({ createdAt: -1 });
  const payments = await Payment.find({ student: student._id, status: "paid" });
  const scholarship = await Scholarship.findOne({ student: student._id, status: "verified" });
  const paid = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const discount = scholarship?.verifiedAmount || 0;
  const total = feeTotal(fee);
  return {
    fee,
    total,
    paid,
    discount,
    due: Math.max(total - paid - discount, 0),
    dueDate: fee?.dueDate
  };
};

export const buildAiReminderMessage = (student, balance) => {
  const dueDate = balance.dueDate
    ? balance.dueDate.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
    : "the due date";
  const overdue = balance.dueDate && new Date(balance.dueDate) < new Date();
  if (overdue) {
    return `Dear ${student.name}, your ${student.course} fee payment of INR ${balance.due.toLocaleString("en-IN")} is overdue. Please complete payment before ${dueDate} to avoid penalties.`;
  }
  return `Dear ${student.name}, your ${student.course} fee payment of INR ${balance.due.toLocaleString("en-IN")} is pending. Please complete payment before ${dueDate}.`;
};

const isDuplicateReminder = async (studentId, amountDue) => {
  const since = new Date();
  since.setHours(0, 0, 0, 0);
  return Reminder.exists({
    student: studentId,
    amountDue,
    status: { $in: ["pending", "queued", "sent"] },
    createdAt: { $gte: since }
  });
};

export const syncPendingReminderQueue = async () => {
  const students = await Student.find({ status: "active" });
  const reminders = [];

  for (const student of students) {
    const balance = await getStudentBalance(student);
    if (balance.due <= 0) {
      await Reminder.updateMany(
        { student: student._id, status: { $in: ["pending", "queued"] } },
        { status: "paid" }
      );
      continue;
    }

    const duplicate = await isDuplicateReminder(student._id, balance.due);
    if (duplicate) {
      const existing = await Reminder.findOne({
        student: student._id,
        status: { $in: ["pending", "queued"] }
      }).sort({ createdAt: -1 });
      if (existing) reminders.push(existing);
      continue;
    }

    const message = buildAiReminderMessage(student, balance);
    reminders.push(
      await Reminder.create({
        student: student._id,
        channel: "email",
        message,
        status: "pending",
        dueDate: balance.dueDate,
        amountDue: balance.due
      })
    );
  }

  return reminders;
};

export const generateAllRemindersForPendingStudents = async ({ sendNow = false, deliver }) => {
  await syncPendingReminderQueue();
  const students = await Student.find({ status: "active" });
  const created = [];
  const skipped = [];

  for (const student of students) {
    const balance = await getStudentBalance(student);
    if (balance.due <= 0) continue;

    const duplicate = await isDuplicateReminder(student._id, balance.due);
    if (duplicate) {
      skipped.push(student.studentId);
      continue;
    }

    const message = buildAiReminderMessage(student, balance);
    const pending = await Reminder.create({
      student: student._id,
      channel: "email",
      message,
      status: sendNow ? "queued" : "pending",
      dueDate: balance.dueDate,
      amountDue: balance.due
    });
    created.push(pending);

    if (sendNow && deliver) {
      const delivered = await deliver({
        student,
        message,
        balance,
        channels: ["email", "sms", "in_app"]
      });
      created.push(...delivered);
    }
  }

  return { created, skipped, count: created.length };
};

export const listPendingFeeStudents = async () => {
  const students = await Student.find({ status: "active" });
  const rows = [];

  for (const student of students) {
    const balance = await getStudentBalance(student);
    if (balance.due <= 0) continue;

    const daysLeft = balance.dueDate ? Math.ceil((new Date(balance.dueDate) - new Date()) / 86400000) : null;
    const message = buildAiReminderMessage(student, balance);
    const critical = daysLeft !== null && daysLeft < 0;

    rows.push({
      student,
      due: balance.due,
      dueDate: balance.dueDate,
      daysLeft,
      status: critical ? "Critical" : daysLeft !== null && daysLeft <= 7 ? "Overdue" : "Pending",
      message,
      critical
    });
  }

  return rows;
};
