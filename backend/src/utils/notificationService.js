import { Notification, Reminder } from "../models/FinanceModels.js";
import { sendMail } from "./mailer.js";
import { sendSms } from "./smsService.js";
import { emitFinanceUpdate } from "../config/socket.js";

const emailTemplate = ({ studentName, course, amount, dueDate, overdue }) => `
<!DOCTYPE html>
<html><body style="font-family:Arial,sans-serif;background:#f7f4ef;padding:24px">
  <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:16px;padding:28px;border:1px solid #e8dfd4">
    <h2 style="color:#0b1f4d;margin:0 0 8px">Narayana Engineering College — Fee Reminder</h2>
    <p style="color:#666">Dear <strong>${studentName}</strong>,</p>
    <p style="color:#333;line-height:1.6">
      Your <strong>${course}</strong> fee payment of <strong>INR ${amount.toLocaleString("en-IN")}</strong> is
      ${overdue ? "<span style='color:#c0392b'>overdue</span>" : "pending"}.
      Please complete payment before <strong>${dueDate}</strong>${overdue ? " to avoid penalties" : ""}.
    </p>
    <p style="color:#888;font-size:13px">This is an automated message from your institution finance portal.</p>
  </div>
</body></html>`;

export const createInAppNotification = async ({ userId, title, message, type = "reminder", metadata = {} }) => {
  const notification = await Notification.create({
    user: userId,
    title,
    message,
    type,
    metadata,
    read: false
  });
  emitFinanceUpdate("notification", notification);
  return notification;
};

const deliverWithRetry = async (fn, retries = 2) => {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const result = await fn();
      if (result?.success !== false) return result;
      lastError = result.error;
    } catch (error) {
      lastError = error.message;
    }
    if (attempt < retries) await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
  }
  return { success: false, error: lastError };
};

export const deliverReminder = async ({ student, message, balance, channels = ["email", "sms", "in_app"] }) => {
  const dueDateStr = balance.dueDate?.toISOString().slice(0, 10) || "the due date";
  const overdue = balance.dueDate && new Date(balance.dueDate) < new Date();
  const results = [];

  if (channels.includes("email") && student.email) {
    const delivery = await deliverWithRetry(() =>
      sendMail({
        to: student.email,
        subject: overdue ? `Urgent: Fee overdue — ${student.name}` : `Fee reminder — ${student.course}`,
        text: message,
        html: emailTemplate({
          studentName: student.name,
          course: student.course,
          amount: balance.due,
          dueDate: dueDateStr,
          overdue
        })
      }).then(() => ({ success: true }))
    );
    const reminder = await Reminder.create({
      student: student._id,
      channel: "email",
      message,
      status: delivery.success ? "sent" : "failed",
      dueDate: balance.dueDate,
      amountDue: balance.due,
      deliveryStatus: delivery.success ? "delivered" : "failed",
      deliveryError: delivery.error || null,
      sentAt: new Date()
    });
    results.push(reminder);
  }

  if (channels.includes("sms") && student.phone) {
    const smsBody = message.slice(0, 155);
    const delivery = await deliverWithRetry(() => sendSms({ to: student.phone, body: smsBody }));
    const reminder = await Reminder.create({
      student: student._id,
      channel: "sms",
      message: smsBody,
      status: delivery.success ? "sent" : "failed",
      dueDate: balance.dueDate,
      amountDue: balance.due,
      deliveryStatus: delivery.success ? "delivered" : "failed",
      deliveryError: delivery.error || null,
      sentAt: new Date()
    });
    results.push(reminder);
  }

  if (channels.includes("in_app")) {
    const reminder = await Reminder.create({
      student: student._id,
      channel: "in_app",
      message,
      status: "sent",
      dueDate: balance.dueDate,
      amountDue: balance.due,
      deliveryStatus: "delivered",
      sentAt: new Date()
    });
    results.push(reminder);
    if (student.user) {
      await createInAppNotification({
        userId: student.user,
        title: overdue ? "Overdue fee alert" : "Fee payment reminder",
        message,
        type: "reminder",
        metadata: { studentId: student.studentId, amountDue: balance.due }
      });
    }
  }

  emitFinanceUpdate("reminder", { studentId: student.studentId, count: results.length });
  return results;
};
