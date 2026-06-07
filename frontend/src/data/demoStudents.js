import { FEE_CATEGORIES } from "../utils/finance.js";

const FIRST = ["Aarav", "Meera", "Kabir", "Ananya", "Ishita", "Rohan", "Priya", "Vikram", "Sneha", "Arjun", "Kavya", "Rahul", "Divya", "Nikhil", "Pooja", "Aditya", "Lakshmi", "Harish", "Swathi", "Gopal"];
const LAST = ["Sharma", "Nair", "Khan", "Rao", "Verma", "Das", "Reddy", "Patel", "Iyer", "Gupta", "Menon", "Singh", "Kumar", "Chowdary", "Prasad"];
const BRANCHES = ["CSE", "ECE", "EEE", "MECH", "CIVIL", "IT", "MBA", "BBA"];
const SCHOLARSHIPS = [
  { type: "Merit Scholarship", source: "Management", percent: 25 },
  { type: "EAPCET Merit", source: "Government", percent: 50 },
  { type: "Sports Excellence", source: "Management", percent: 15 },
  { type: "Need-Based Aid", source: "Government", percent: 30 },
  { type: "Research Grant", source: "Management", percent: 20 }
];

const baseFees = () => ({
  tuitionFee: { total: 85000, paid: 0, dueDate: "2026-06-15" },
  busFee: { total: 12000, paid: 0, dueDate: "2026-06-10" },
  hostelFee: { total: 45000, paid: 0, dueDate: "2026-06-12" },
  buildingFee: { total: 8000, paid: 0, dueDate: "2026-06-08" },
  libraryFee: { total: 3000, paid: 0, dueDate: "2026-06-20" },
  examFee: { total: 5000, paid: 0, dueDate: "2026-06-18" },
  labFee: { total: 6000, paid: 0, dueDate: "2026-06-14" },
  miscellaneousFee: { total: 2500, paid: 0, dueDate: "2026-06-25" }
});

const applyPaymentPattern = (fees, pattern) => {
  const copy = JSON.parse(JSON.stringify(fees));
  FEE_CATEGORIES.forEach(({ key }, idx) => {
    const pct = Array.isArray(pattern) ? pattern[idx % pattern.length] : pattern;
    copy[key].paid = Math.round(copy[key].total * pct);
  });
  return copy;
};

export const generateDemoStudents = () => {
  const patterns = [1, 0.75, 0.5, 0.25, 0, 0.9, 0.6, 0.4];
  const students = [];

  for (let i = 1; i <= 50; i += 1) {
    const branch = BRANCHES[i % BRANCHES.length];
    const year = (i % 4) + 1;
    const semester = year * 2 - (i % 2);
    const name = `${FIRST[i % FIRST.length]} ${LAST[i % LAST.length]}`;
    const rollNumber = `NEC${branch}${String(2020 + year)}${String(i).padStart(3, "0")}`;
    const studentId = rollNumber;
    const fees = applyPaymentPattern(baseFees(), patterns[i % patterns.length]);
    const hasScholarship = i % 5 === 0;
    const scholarship = hasScholarship
      ? { ...SCHOLARSHIPS[i % SCHOLARSHIPS.length], amount: 15000 + (i % 4) * 5000 }
      : null;

    const total = FEE_CATEGORIES.reduce((s, { key }) => s + fees[key].total, 0);
    const paid = FEE_CATEGORIES.reduce((s, { key }) => s + fees[key].paid, 0);
    const pending = total - paid - (scholarship?.amount || 0);

    students.push({
      _id: `demo-${studentId}`,
      studentId,
      rollNumber,
      name,
      email: `${name.replace(/\s+/g, "").toLowerCase()}@gmail.com`,
      phone: `+91 9${String(100000000 + i * 123457).slice(0, 9)}`,
      branch,
      course: branch === "MBA" || branch === "BBA" ? branch : `B.Tech ${branch}`,
      department: branch === "MBA" || branch === "BBA" ? "Management" : `${branch} Department`,
      year,
      semester,
      section: ["A", "B", "C"][i % 3],
      guardianName: `Mr. ${LAST[i % LAST.length]}`,
      guardianPhone: `+91 8${String(200000000 + i * 98765).slice(0, 9)}`,
      aadhaarId: `${String(1000 + i).padStart(4, "0")}-${String(5000 + i).padStart(4, "0")}-${String(9000 + i).padStart(4, "0")}`,
      attendance: 72 + (i % 25),
      scholarship,
      fees,
      totalFee: total,
      paid,
      due: Math.max(pending, 0),
      feeStatus: pending <= 0 ? "paid" : i % 7 === 0 ? "overdue" : paid > 0 ? "partial" : "pending",
      scholarshipStatus: hasScholarship ? (i % 3 === 0 ? "approved" : "pending") : "none",
      status: "active",
      avatar: null,
      payments: paid > 0
        ? [{
            _id: `pay-${i}`,
            receiptNo: `RCPT-2026-${120000 + i}`,
            amount: paid,
            method: ["UPI", "Card", "Netbanking"][i % 3],
            paidAt: `2026-0${(i % 5) + 1}-${String((i % 27) + 1).padStart(2, "0")}`,
            transactionId: `TXN${Date.now().toString().slice(-6)}${i}`
          }]
        : []
    });
  }

  students[0].email = "aaravsharma@gmail.com";
  students[0].name = "Aarav Sharma";
  students[0].studentId = "NECCSE2021001";
  students[0].rollNumber = "NECCSE2021001";

  return students;
};

export const DEMO_STUDENTS = generateDemoStudents();

export const findStudentByEmail = (email) =>
  DEMO_STUDENTS.find((s) => s.email.toLowerCase() === email.toLowerCase());

export const findStudentById = (id) =>
  DEMO_STUDENTS.find((s) => s.studentId === id || s._id === id || s.rollNumber === id);

export const DEMO_ADMIN_OVERVIEW = {
  revenueByMonth: [
    { month: "Jan", revenue: 6200000, collection: 74 },
    { month: "Feb", revenue: 7300000, collection: 79 },
    { month: "Mar", revenue: 8100000, collection: 82 },
    { month: "Apr", revenue: 9400000, collection: 88 },
    { month: "May", revenue: 10600000, collection: 91 },
    { month: "Jun", revenue: 11650000, collection: 94 }
  ],
  recentPayments: DEMO_STUDENTS.filter((s) => s.payments.length)
    .slice(0, 8)
    .map((s) => ({
      _id: s.payments[0]._id,
      receiptNo: s.payments[0].receiptNo,
      amount: s.payments[0].amount,
      method: s.payments[0].method,
      paidAt: s.payments[0].paidAt,
      student: { name: s.name, studentId: s.studentId, branch: s.branch }
    })),
  notifications: [
    { _id: "n1", title: "Fee Reminder Sent", message: "AI reminders dispatched to 12 students with pending dues.", type: "reminder", read: false, createdAt: new Date().toISOString() },
    { _id: "n2", title: "Scholarship Approved", message: "Merit scholarship verified for 3 applicants.", type: "scholarship", read: false, createdAt: new Date().toISOString() },
    { _id: "n3", title: "Payment Received", message: "UPI payment of ₹45,000 recorded for STU-1001.", type: "payment", read: true, createdAt: new Date().toISOString() }
  ]
};
