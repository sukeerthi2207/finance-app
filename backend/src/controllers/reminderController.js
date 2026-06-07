import { Reminder } from "../models/FinanceModels.js";
import { deliverReminder } from "../utils/notificationService.js";
import { generateAllRemindersForPendingStudents } from "../utils/reminderEngine.js";
import { logActivity } from "../utils/activityLogger.js";
import { emitFinanceUpdate } from "../config/socket.js";

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export const generateAllReminders = asyncHandler(async (req, res) => {
  const sendNow = req.body?.sendNow !== false;
  const result = await generateAllRemindersForPendingStudents({
    sendNow,
    deliver: sendNow ? deliverReminder : null
  });

  await logActivity(req, {
    action: "Generated all AI reminders",
    module: "Reminders",
    metadata: { created: result.count, skipped: result.skipped.length, sendNow }
  });

  emitFinanceUpdate("reminders-generated", { count: result.count, skipped: result.skipped });

  const reminders = await Reminder.find()
    .populate("student", "name studentId course email phone")
    .sort({ createdAt: -1 })
    .limit(100);

  res.status(201).json({
    message: `${result.count} reminders generated${sendNow ? " and delivery attempted" : ""}.`,
    count: result.count,
    skipped: result.skipped,
    reminders: result.created,
    history: reminders
  });
});

export const listReminderAnalytics = asyncHandler(async (_req, res) => {
  const [total, sent, failed, pending, email, sms, inApp] = await Promise.all([
    Reminder.countDocuments(),
    Reminder.countDocuments({ status: "sent" }),
    Reminder.countDocuments({ status: "failed" }),
    Reminder.countDocuments({ status: { $in: ["pending", "queued"] } }),
    Reminder.countDocuments({ channel: "email", status: "sent" }),
    Reminder.countDocuments({ channel: "sms", status: "sent" }),
    Reminder.countDocuments({ channel: "in_app", status: "sent" })
  ]);

  res.json({
    total,
    sent,
    failed,
    pending,
    byChannel: { email, sms, inApp }
  });
});
