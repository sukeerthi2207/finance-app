import { syncPendingReminderQueue } from "./reminderEngine.js";
import { emitFinanceUpdate } from "../config/socket.js";

export const synchronizeReminderQueue = syncPendingReminderQueue;

export const startReminderScheduler = () => {
  const intervalMinutes = Number(process.env.REMINDER_SYNC_MINUTES || 30);
  const intervalMs = Math.max(intervalMinutes, 1) * 60 * 1000;

  const run = () => {
    syncPendingReminderQueue()
      .then((reminders) => {
        console.log(`Reminder automation synced queue (${reminders.length} active reminders)`);
        emitFinanceUpdate("scheduler-sync", { count: reminders.length });
      })
      .catch((error) => console.error("Reminder automation failed", error.message));
  };

  run();
  return setInterval(run, intervalMs);
};
