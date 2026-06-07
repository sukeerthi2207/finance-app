import api from "../api/client";

export const financeService = {
  overview: () => api.get("/finance/overview"),
  studentDashboard: () => api.get("/finance/student-dashboard"),
  students: () => api.get("/finance/students"),
  createStudent: (payload) => api.post("/finance/students", payload),
  updateStudent: (id, payload) => api.patch(`/finance/students/${id}`, payload),
  deleteStudent: (id) => api.delete(`/finance/students/${id}`),
  payments: () => api.get("/finance/payments"),
  createPayment: (payload) => api.post("/finance/payments", payload),
  autoReminders: () => api.post("/finance/reminders/auto"),
  aiReminders: () => api.post("/finance/reminders/ai"),
  generateAllReminders: (payload = { sendNow: true }) => api.post("/reminders/generate-all", payload),
  reminderAnalytics: () => api.get("/reminders/analytics"),
  pendingReminders: () => api.get("/finance/reminders/pending"),
  reminderHistory: () => api.get("/finance/reminders/history"),
  sendReminder: (studentId, message) => api.post(`/finance/reminders/${studentId}/send`, { message }),
  scholarships: () => api.get("/finance/scholarships"),
  createScholarship: (payload) => api.post("/finance/scholarships", payload),
  updateScholarshipStatus: (id, payload) => api.patch(`/finance/scholarships/${id}/status`, payload),
  activities: () => api.get("/finance/activities"),
  forecast: () => api.get("/finance/forecast"),
  notifications: () => api.get("/finance/notifications"),
  markNotificationRead: (id) => api.patch(`/finance/notifications/${id}/read`),
  markAllNotificationsRead: () => api.post("/finance/notifications/read-all")
};
