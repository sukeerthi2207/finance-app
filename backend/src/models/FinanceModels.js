import mongoose from "mongoose";

const money = { type: Number, min: 0, default: 0 };

const studentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    studentId: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    course: { type: String, required: true },
    department: { type: String, required: true },
    year: { type: Number, required: true },
    section: { type: String, trim: true, default: "A" },
    guardianName: String,
    feeStatus: { type: String, enum: ["pending", "partial", "paid", "overdue"], default: "pending" },
    scholarshipStatus: { type: String, enum: ["none", "pending", "approved", "rejected"], default: "none" },
    status: { type: String, enum: ["active", "hold", "graduated"], default: "active" }
  },
  { timestamps: true }
);

const feeStructureSchema = new mongoose.Schema(
  {
    course: { type: String, required: true },
    academicYear: { type: String, required: true },
    tuitionFee: money,
    examFee: money,
    libraryFee: money,
    labFee: money,
    hostelFee: money,
    dueDate: { type: Date, required: true }
  },
  { timestamps: true }
);

const paymentSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    feeStructure: { type: mongoose.Schema.Types.ObjectId, ref: "FeeStructure", required: true },
    amount: { type: Number, required: true, min: 1 },
    method: { type: String, enum: ["card", "upi", "netbanking", "cash", "scholarship"], default: "upi" },
    status: { type: String, enum: ["paid", "pending", "failed"], default: "paid" },
    transactionId: { type: String, required: true },
    paidAt: { type: Date, default: Date.now },
    receiptNo: { type: String, required: true, unique: true }
  },
  { timestamps: true }
);

const expenseSchema = new mongoose.Schema(
  {
    category: { type: String, required: true },
    vendor: { type: String, required: true },
    amount: { type: Number, required: true, min: 1 },
    date: { type: Date, required: true },
    department: { type: String, required: true },
    status: { type: String, enum: ["approved", "review", "rejected"], default: "approved" },
    notes: String
  },
  { timestamps: true }
);

const scholarshipSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    schemeName: { type: String, required: true },
    requestedAmount: { type: Number, required: true, min: 1 },
    verifiedAmount: money,
    status: { type: String, enum: ["pending", "verified", "rejected"], default: "pending" },
    verifierNotes: String,
    documents: [String]
  },
  { timestamps: true }
);

const reminderSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    channel: { type: String, enum: ["email", "sms", "in_app"], required: true },
    message: { type: String, required: true },
    status: { type: String, enum: ["pending", "queued", "sent", "paid", "failed"], default: "pending" },
    dueDate: Date,
    amountDue: money,
    deliveryStatus: { type: String, enum: ["pending", "delivered", "failed"], default: "pending" },
    deliveryError: String,
    sentAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, enum: ["reminder", "payment", "scholarship", "system", "alert"], default: "system" },
    read: { type: Boolean, default: false },
    metadata: mongoose.Schema.Types.Mixed
  },
  { timestamps: true }
);

const reportHistorySchema = new mongoose.Schema(
  {
    reportId: { type: String, required: true, unique: true },
    type: { type: String, required: true },
    title: { type: String, required: true },
    format: { type: String, enum: ["pdf", "xlsx", "csv"], required: true },
    status: { type: String, enum: ["generated", "failed"], default: "generated" },
    filters: {
      startDate: Date,
      endDate: Date,
      search: String,
      selectedOnly: Boolean
    },
    generatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    rowCount: { type: Number, default: 0 },
    fileName: String
  },
  { timestamps: true }
);

const activityLogSchema = new mongoose.Schema(
  {
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    action: { type: String, required: true },
    module: { type: String, required: true },
    entityId: String,
    metadata: mongoose.Schema.Types.Mixed,
    ipAddress: String
  },
  { timestamps: true }
);

export const Student = mongoose.model("Student", studentSchema);
export const FeeStructure = mongoose.model("FeeStructure", feeStructureSchema);
export const Payment = mongoose.model("Payment", paymentSchema);
export const Expense = mongoose.model("Expense", expenseSchema);
export const Scholarship = mongoose.model("Scholarship", scholarshipSchema);
export const Reminder = mongoose.model("Reminder", reminderSchema);
export const Notification = mongoose.model("Notification", notificationSchema);
export const ReportHistory = mongoose.model("ReportHistory", reportHistorySchema);
export const ActivityLog = mongoose.model("ActivityLog", activityLogSchema);
