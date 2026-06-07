export const toAmount = (value = 0) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

export const money = (value = 0) => `₹${toAmount(value).toLocaleString("en-IN")}`;

export const FEE_CATEGORIES = [
  { key: "tuitionFee", label: "Tuition Fee", icon: "🎓" },
  { key: "busFee", label: "Bus Fee", icon: "🚌" },
  { key: "hostelFee", label: "Hostel Fee", icon: "🏠" },
  { key: "buildingFee", label: "Building Fee", icon: "🏛️" },
  { key: "libraryFee", label: "Library Fee", icon: "📚" },
  { key: "examFee", label: "Exam Fee", icon: "📝" },
  { key: "labFee", label: "Lab Fee", icon: "🔬" },
  { key: "miscellaneousFee", label: "Miscellaneous Fee", icon: "📋" }
];

export const BRANCHES = ["CSE", "ECE", "EEE", "MECH", "CIVIL", "IT", "MBA", "BBA"];

export const studentAvatar = (name = "ST") => {
  const parts = name.trim().split(/\s+/);
  return (parts[0]?.[0] || "S") + (parts[1]?.[0] || "");
};

export const feeStatus = (paid, total) => {
  const paidAmount = toAmount(paid);
  const totalAmount = toAmount(total);
  if (totalAmount <= 0) return "paid";
  if (paidAmount >= totalAmount) return "paid";
  if (paidAmount === 0) return "pending";
  return "partial";
};

export const sumFees = (fees = {}) =>
  FEE_CATEGORIES.reduce((sum, { key }) => sum + toAmount(fees[key]?.total), 0);

export const sumPaid = (fees = {}) =>
  FEE_CATEGORIES.reduce((sum, { key }) => sum + toAmount(fees[key]?.paid), 0);

export const sumPending = (fees = {}) =>
  FEE_CATEGORIES.reduce((sum, { key }) => {
    const fee = fees[key] || {};
    return sum + Math.max(toAmount(fee.total) - toAmount(fee.paid), 0);
  }, 0);

export const aggregateAdminStats = (students = []) => {
  const totals = { revenue: 0, pending: 0 };
  const byCategory = Object.fromEntries(FEE_CATEGORIES.map(({ key }) => [key, { collected: 0, pending: 0 }]));

  students.forEach((student) => {
    FEE_CATEGORIES.forEach(({ key }) => {
      const fee = student.fees?.[key] || {};
      const paid = toAmount(fee.paid);
      const pending = Math.max(toAmount(fee.total) - paid, 0);
      totals.revenue += paid;
      totals.pending += pending;
      byCategory[key].collected += paid;
      byCategory[key].pending += pending;
    });
  });

  return {
    totalStudents: students.length,
    totalRevenue: totals.revenue,
    pendingFees: totals.pending,
    scholarshipStudents: students.filter((student) => toAmount(student.scholarship?.amount) > 0).length,
    feeCollections: byCategory,
    paidStudents: students.filter((student) => sumPending(student.fees) === 0).length,
    overdueStudents: students.filter((student) => student.feeStatus === "overdue").length
  };
};
