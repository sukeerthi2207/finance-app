import { useState } from "react";
import { ModuleTitle, GlassPanel, Badge } from "../../components/shared/Ui.jsx";
import { useFinanceData } from "../../context/FinanceDataContext.jsx";
import { money, toAmount } from "../../utils/finance.js";
import { INSTITUTION } from "../../config/institution.js";

export default function AdminFees() {
  const { students, feeCategories, updateFeeStructure, recordPayment, applyScholarship } = useFinanceData();
  const [selectedStudent, setSelectedStudent] = useState(students[0]?.studentId || "");
  const [feeUpdates, setFeeUpdates] = useState({});
  const [toast, setToast] = useState("");
  const student = students.find((s) => s.studentId === selectedStudent);

  const saveStructure = () => {
    updateFeeStructure(feeUpdates);
    setToast("Fee structure updated for all students.");
    setFeeUpdates({});
  };

  const markPaid = (feeKey) => {
    if (!student) return;
    const fee = student.fees[feeKey];
    const pending = Math.max(toAmount(fee.total) - toAmount(fee.paid), 0);
    recordPayment({ studentId: student.studentId, feeKey, amount: pending, method: "cash" });
    setToast(`${feeKey} marked as paid for ${student.name}.`);
  };

  const applyDiscount = () => {
    if (!student) return;
    applyScholarship(student.studentId, { type: "Management Discount", source: "Management", amount: 10000, percent: 10 });
    setToast(`Discount scholarship applied to ${student.name}.`);
  };

  return (
    <>
      <ModuleTitle label="Fee Management" title="Manage fee categories, payments & scholarships" />
      {toast && <div className="toast">{toast}</div>}

      <GlassPanel title="Global Fee Structure (per student)">
        <div className="fee-structure-grid">
          {feeCategories.map(({ key, label, icon }) => (
            <label key={key} className="fee-input-card">
              <span>{icon} {label}</span>
              <input
                type="number"
                placeholder={String(student?.fees?.[key]?.total || 0)}
                value={feeUpdates[key] ?? ""}
                onChange={(e) => setFeeUpdates({ ...feeUpdates, [key]: e.target.value })}
              />
            </label>
          ))}
        </div>
        <button className="glow-btn" onClick={saveStructure}>Update Fee Structure</button>
      </GlassPanel>

      <section className="report-toolbar">
        <select className="student-select" value={selectedStudent} onChange={(e) => setSelectedStudent(e.target.value)}>
          {students.map((s) => <option key={s.studentId} value={s.studentId}>{s.name} — {s.rollNumber}</option>)}
        </select>
        <button className="tiny-btn" onClick={applyDiscount}>Apply Discount</button>
      </section>

      {student && (
        <div className="fee-cards-grid">
          {feeCategories.map(({ key, label, icon }) => {
            const fee = student.fees[key] || { total: 0, paid: 0, dueDate: "-" };
            const pending = Math.max(toAmount(fee.total) - toAmount(fee.paid), 0);
            const status = pending <= 0 ? "paid" : toAmount(fee.paid) > 0 ? "partial" : "pending";
            return (
              <article className="fee-card" key={key}>
                <div className="fee-card-head"><span>{icon}</span><h3>{label}</h3></div>
                <div className="fee-card-body">
                  <p><span>Total</span><strong>{money(fee.total)}</strong></p>
                  <p><span>Paid</span><strong className="paid">{money(fee.paid)}</strong></p>
                  <p><span>Pending</span><strong className="due">{money(pending)}</strong></p>
                  <p><span>Due Date</span><small>{fee.dueDate}</small></p>
                </div>
                <Badge status={status}>{status}</Badge>
                {pending > 0 && <button className="tiny-btn" onClick={() => markPaid(key)}>Mark Paid</button>}
              </article>
            );
          })}
        </div>
      )}

      <GlassPanel title={`${INSTITUTION.shortName} Fee Policy`}>
        <p className="muted">8 fee categories: Tuition, Bus, Hostel, Building, Library, Exam, Lab, and Miscellaneous. Scholarships reduce payable amount before payment.</p>
      </GlassPanel>
    </>
  );
}
