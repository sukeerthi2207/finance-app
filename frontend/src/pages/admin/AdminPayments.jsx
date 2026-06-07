import { useState } from "react";
import { ModuleTitle, DataTable, Badge } from "../../components/shared/Ui.jsx";
import StudentAvatar from "../../components/shared/StudentAvatar.jsx";
import { useFinanceData } from "../../context/FinanceDataContext.jsx";
import { money } from "../../utils/finance.js";

export default function AdminPayments() {
  const { students, recordPayment } = useFinanceData();
  const [form, setForm] = useState({ studentId: "", amount: "", method: "upi", feeKey: "tuitionFee" });
  const [toast, setToast] = useState("");

  const allPayments = students.flatMap((s) =>
    (s.payments || []).map((p) => ({ ...p, student: s }))
  ).sort((a, b) => String(b.paidAt).localeCompare(String(a.paidAt)));

  const submit = (e) => {
    e.preventDefault();
    const payment = recordPayment({ ...form, amount: Number(form.amount) });
    setToast(`Payment recorded — Receipt ${payment.receiptNo}`);
    setForm({ studentId: "", amount: "", method: "upi", feeKey: "tuitionFee" });
  };

  const downloadReceipt = (p) => {
    const text = `NEC Finance ERP\nNarayana Engineering College\nReceipt: ${p.receiptNo}\nStudent: ${p.student.name}\nAmount: ${money(p.amount)}\nMethod: ${p.method}\nDate: ${p.paidAt}`;
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${p.receiptNo}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <ModuleTitle label="Payments" title="Record payments & generate receipts" />
      {toast && <div className="toast">{toast}</div>}

      <form className="report-toolbar" onSubmit={submit}>
        <select value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} required>
          <option value="">Select student</option>
          {students.map((s) => <option key={s.studentId} value={s.studentId}>{s.name} — {s.rollNumber}</option>)}
        </select>
        <select value={form.feeKey} onChange={(e) => setForm({ ...form, feeKey: e.target.value })}>
          <option value="tuitionFee">Tuition</option>
          <option value="busFee">Bus</option>
          <option value="hostelFee">Hostel</option>
          <option value="buildingFee">Building</option>
          <option value="libraryFee">Library</option>
          <option value="examFee">Exam</option>
          <option value="labFee">Lab</option>
          <option value="miscellaneousFee">Miscellaneous</option>
        </select>
        <input type="number" placeholder="Amount" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
        <select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}>
          <option value="upi">UPI</option>
          <option value="card">Card</option>
          <option value="netbanking">Netbanking</option>
          <option value="cash">Cash</option>
        </select>
        <button className="tiny-btn">Record Payment</button>
      </form>

      <DataTable headers={["Receipt", "Student", "Branch", "Method", "Date", "Amount", "Actions"]}>
        {allPayments.slice(0, 50).map((p) => (
          <tr key={p._id}>
            <td>{p.receiptNo}</td>
            <td><div style={{ display: "flex", alignItems: "center", gap: 8 }}><StudentAvatar name={p.student.name} size={32} /><b>{p.student.name}</b></div></td>
            <td>{p.student.branch}</td>
            <td>{p.method}</td>
            <td>{p.paidAt}</td>
            <td>{money(p.amount)}</td>
            <td><button type="button" className="tiny-btn ghosty" onClick={() => downloadReceipt(p)}>Receipt</button></td>
          </tr>
        ))}
      </DataTable>
    </>
  );
}
