import express from "express";
import {
  addStudent,
  autoGenerateReminders,
  createExpense,
  createFeeStructure,
  createScholarship,
  deleteExpense,
  deletePayment,
  deleteStudent,
  downloadReceipt,
  forecastBudget,
  getOverview,
  getStudentDashboard,
  listActivities,
  listFeeStructures,
  listNotifications,
  listPendingReminders,
  listPayments,
  listReminderHistory,
  listScholarships,
  listStudents,
  markAllNotificationsRead,
  markNotificationRead,
  recordPayment,
  sendAiReminders,
  sendReminderToStudent,
  updateScholarshipStatus,
  updateStudent,
  verifyScholarship
} from "../controllers/financeController.js";
import { downloadReport, listReportDefinitions, listReportHistory, previewReport } from "../controllers/reportController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";
import { requireFields, validateAmount } from "../middleware/validateRequest.js";

const router = express.Router();

router.use(protect);
router.get("/student-dashboard", authorize("student", "admin"), getStudentDashboard);
router.get("/overview", authorize("admin"), getOverview);
router.get("/students", authorize("admin"), listStudents);
router.post("/students", authorize("admin"), requireFields("name", "email", "studentId", "course", "department", "year"), addStudent);
router.patch("/students/:id", authorize("admin"), updateStudent);
router.delete("/students/:id", authorize("admin"), deleteStudent);
router.get("/notifications", authorize("admin", "student"), listNotifications);
router.patch("/notifications/:id/read", authorize("admin", "student"), markNotificationRead);
router.post("/notifications/read-all", authorize("admin", "student"), markAllNotificationsRead);
router.get("/fees", authorize("admin"), listFeeStructures);
router.post("/fees", authorize("admin"), requireFields("course", "academicYear", "dueDate"), createFeeStructure);
router.get("/payments", authorize("admin"), listPayments);
router.post("/payments", authorize("admin", "student"), requireFields("studentId", "amount"), validateAmount("amount"), recordPayment);
router.delete("/payments/:id", authorize("admin"), deletePayment);
router.get("/receipts/:id", authorize("admin", "student"), downloadReceipt);
router.post("/expenses", authorize("admin"), requireFields("category", "vendor", "amount", "date", "department"), validateAmount("amount"), createExpense);
router.delete("/expenses/:id", authorize("admin"), deleteExpense);
router.get("/scholarships", authorize("admin", "student"), listScholarships);
router.post("/scholarships", authorize("admin", "student"), requireFields("studentId"), createScholarship);
router.patch("/scholarships/:id/status", authorize("admin"), requireFields("status"), updateScholarshipStatus);
router.post("/scholarships/verify", authorize("admin"), verifyScholarship);
router.get("/reminders/pending", authorize("admin"), listPendingReminders);
router.get("/reminders/history", authorize("admin"), listReminderHistory);
router.post("/reminders/:studentId/send", authorize("admin"), sendReminderToStudent);
router.post("/reminders/auto", authorize("admin"), autoGenerateReminders);
router.post("/reminders/ai", authorize("admin"), sendAiReminders);
router.get("/activities", authorize("admin"), listActivities);
router.get("/forecast", authorize("admin"), forecastBudget);
router.get("/reports", authorize("admin"), listReportDefinitions);
router.get("/reports/history", authorize("admin"), listReportHistory);
router.get("/reports/:type/preview", authorize("admin"), previewReport);
router.get("/reports/:type/download", authorize("admin"), downloadReport);

export default router;
