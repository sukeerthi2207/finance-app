import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DEMO_ADMIN_OVERVIEW, DEMO_STUDENTS } from "../data/demoStudents.js";
import { aggregateAdminStats, FEE_CATEGORIES, sumPaid, sumPending, toAmount } from "../utils/finance.js";
import { financeService } from "../services/financeService.js";
import { SYNC_EVENT } from "../config/app.js";

const STORAGE_KEY = "nec-finance-students-v3";

const FinanceDataContext = createContext(null);

const normalizeStudent = (student) => {
  if (!student?.fees) return student;
  const paid = sumPaid(student.fees);
  const pending = sumPending(student.fees);
  const scholarshipAmount = toAmount(student.scholarship?.amount);
  return {
    ...student,
    paid,
    due: Math.max(pending - scholarshipAmount, 0),
    feeStatus: pending <= 0 ? "paid" : student.feeStatus || "pending"
  };
};

const loadStoredStudents = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw).map(normalizeStudent);
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
  return DEMO_STUDENTS.map(normalizeStudent);
};

export function FinanceDataProvider({ children }) {
  const [students, setStudents] = useState(loadStoredStudents);
  const [loading, setLoading] = useState(true);

  const persist = useCallback((next, options = { notify: false }) => {
    setStudents(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    if (options.notify) window.dispatchEvent(new CustomEvent(SYNC_EVENT));
  }, []);

  const refreshFromApi = useCallback(async () => {
    try {
      const { data } = await financeService.students();
      if (Array.isArray(data) && data.length >= 5) {
        const merged = data.map((row) => normalizeStudent({
          ...row,
          rollNumber: row.rollNumber || row.studentId,
          branch: row.branch || row.course?.split(" ").pop() || "CSE",
          semester: row.semester || (row.year || 1) * 2,
          fees: row.fees || DEMO_STUDENTS[0].fees,
          scholarship: row.scholarship || null,
          attendance: row.attendance || 85,
          aadhaarId: row.aadhaarId || "XXXX-XXXX-XXXX",
          guardianName: row.guardianName || "Guardian",
          guardianPhone: row.guardianPhone || row.phone
        }));
        persist(merged, { notify: false });
        return;
      }
    } catch {
      /* use local demo data */
    }
  }, [persist]);

  useEffect(() => {
    refreshFromApi().finally(() => setLoading(false));
    const onSync = () => refreshFromApi();
    window.addEventListener(SYNC_EVENT, onSync);
    return () => window.removeEventListener(SYNC_EVENT, onSync);
  }, [refreshFromApi]);

  const adminStats = useMemo(() => aggregateAdminStats(students), [students]);

  const getStudent = useCallback(
    (id) => students.find((s) => s.studentId === id || s._id === id || s.rollNumber === id || s.email === id),
    [students]
  );

  const addStudent = useCallback((payload) => {
    const student = normalizeStudent({
      _id: `local-${Date.now()}`,
      studentId: payload.studentId || `STU-${1000 + students.length + 1}`,
      rollNumber: payload.rollNumber || `NEC${payload.branch}${payload.year}${String(students.length + 1).padStart(3, "0")}`,
      fees: payload.fees || DEMO_STUDENTS[0].fees,
      scholarship: payload.scholarship || null,
      attendance: payload.attendance || 85,
      payments: [],
      feeStatus: "pending",
      scholarshipStatus: "none",
      status: "active",
      ...payload
    });
    persist([student, ...students]);
    financeService.createStudent(student).catch(() => {});
    return student;
  }, [persist, students]);

  const updateStudent = useCallback((id, payload) => {
    persist(students.map((s) => (s.studentId === id || s._id === id ? normalizeStudent({ ...s, ...payload }) : s)));
    financeService.updateStudent(id, payload).catch(() => {});
  }, [persist, students]);

  const deleteStudent = useCallback((id) => {
    persist(students.filter((s) => s.studentId !== id && s._id !== id));
    financeService.deleteStudent(id).catch(() => {});
  }, [persist, students]);

  const recordPayment = useCallback(({ studentId, feeKey, amount, method = "upi" }) => {
    const paymentAmount = toAmount(amount);
    const receiptNo = `RCPT-2026-${Math.floor(100000 + Math.random() * 899999)}`;
    const payment = {
      _id: `pay-${Date.now()}`,
      receiptNo,
      amount: paymentAmount,
      method,
      feeKey,
      paidAt: new Date().toISOString().slice(0, 10),
      transactionId: `TXN${Date.now()}`
    };

    persist(students.map((s) => {
      if (s.studentId !== studentId && s._id !== studentId) return s;
      const fees = { ...s.fees };
      if (feeKey && fees[feeKey]) {
        fees[feeKey] = { ...fees[feeKey], paid: Math.min(toAmount(fees[feeKey].paid) + paymentAmount, toAmount(fees[feeKey].total)) };
      }
      return normalizeStudent({
        ...s,
        fees,
        payments: [payment, ...(s.payments || [])]
      });
    }));

    financeService.createPayment({ studentId, amount, method, feeCategory: feeKey }).catch(() => {});
    return payment;
  }, [persist, students]);

  const updateFeeStructure = useCallback((updates) => {
    persist(students.map((s) => {
      const fees = { ...s.fees };
      Object.entries(updates).forEach(([key, value]) => {
        if (fees[key]) fees[key] = { ...fees[key], total: Number(value) };
      });
      return normalizeStudent({ ...s, fees });
    }));
  }, [persist, students]);

  const applyScholarship = useCallback((studentId, scholarship) => {
    updateStudent(studentId, { scholarship, scholarshipStatus: "approved" });
  }, [updateStudent]);

  const value = useMemo(() => ({
    students,
    loading,
    adminStats,
    overview: DEMO_ADMIN_OVERVIEW,
    feeCategories: FEE_CATEGORIES,
    getStudent,
    addStudent,
    updateStudent,
    deleteStudent,
    recordPayment,
    updateFeeStructure,
    applyScholarship,
    refreshFromApi
  }), [students, loading, adminStats, getStudent, addStudent, updateStudent, deleteStudent, recordPayment, updateFeeStructure, applyScholarship, refreshFromApi]);

  return <FinanceDataContext.Provider value={value}>{children}</FinanceDataContext.Provider>;
}

export const useFinanceData = () => {
  const ctx = useContext(FinanceDataContext);
  if (!ctx) throw new Error("useFinanceData must be used within FinanceDataProvider");
  return ctx;
};
