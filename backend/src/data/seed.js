import dotenv from "dotenv";
import { connectDB } from "../config/db.js";
import { Expense, FeeStructure, Payment, Reminder, Scholarship, Student } from "../models/FinanceModels.js";
import { User } from "../models/User.js";

dotenv.config();

const seed = async () => {
  await connectDB();
  await Promise.all([
    User.deleteMany({}),
    Student.deleteMany({}),
    FeeStructure.deleteMany({}),
    Payment.deleteMany({}),
    Expense.deleteMany({}),
    Scholarship.deleteMany({}),
    Reminder.deleteMany({})
  ]);

  const admin = await User.create({
    name: "NEC Finance Admin",
    email: "admin@necfinance.edu",
    password: "Admin@123",
    role: "admin",
    phone: "9000000001"
  });

  const feeCse = await FeeStructure.create({
    course: "B.Tech CSE",
    academicYear: "2025-26",
    tuitionFee: 120000,
    examFee: 8000,
    libraryFee: 4000,
    labFee: 10000,
    hostelFee: 3000,
    dueDate: new Date("2026-06-10")
  });

  await FeeStructure.create({
    course: "BBA",
    academicYear: "2025-26",
    tuitionFee: 90000,
    examFee: 6000,
    libraryFee: 3000,
    labFee: 0,
    hostelFee: 2000,
    dueDate: new Date("2026-06-08")
  });

  const studentUser = await User.create({
    name: "Aarav Sharma",
    email: "student@necfinance.edu",
    password: "Student@123",
    role: "student",
    phone: "9000000101"
  });

  const aarav = await Student.create({
    user: studentUser._id,
    studentId: "STU-1001",
    name: "Aarav Sharma",
    email: "student@necfinance.edu",
    phone: "9000000101",
    course: "B.Tech CSE",
    department: "Computer Science",
    year: 2,
    section: "A",
    guardianName: "R. Sharma"
  });

  studentUser.student = aarav._id;
  await studentUser.save();

  await Payment.create({
    student: aarav._id,
    feeStructure: feeCse._id,
    amount: 95000,
    method: "upi",
    status: "paid",
    transactionId: "TXN-SEED-001",
    receiptNo: "RCPT-2026-120341"
  });

  await Scholarship.create({
    student: aarav._id,
    schemeName: "Merit Plus",
    requestedAmount: 35000,
    verifiedAmount: 30000,
    status: "verified",
    verifierNotes: "Eligible per NEC policy"
  });

  await Expense.create({
    category: "Laboratory",
    vendor: "Lab Supplies Co.",
    amount: 218000,
    date: new Date("2026-05-01"),
    department: "Computer Science",
    status: "approved"
  });

  await Reminder.create({
    student: aarav._id,
    channel: "email",
    message: "NEC Finance ERP reminder: Your B.Tech CSE fee balance is pending. Please pay before the due date.",
    status: "pending",
    dueDate: feeCse.dueDate,
    amountDue: 30000
  });

  console.log(`Seeded ${process.env.MONGO_DB_NAME || "nec_finance_erp"}.`);
  console.log(`Admin: admin@necfinance.edu / Admin@123`);
  console.log(`Student: student@necfinance.edu / Student@123`);
  process.exit(0);
};

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
