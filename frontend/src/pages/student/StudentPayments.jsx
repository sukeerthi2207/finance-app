import { useOutletContext } from "react-router-dom";
import { ModuleTitle, DataTable } from "../../components/shared/Ui.jsx";
import { money } from "../../utils/finance.js";

export default function StudentPayments() {
  const { student } = useOutletContext();
  if (!student) return <div className="loader-line">Loading payments...</div>;

  const payments = student.payments || [];

  const downloadReceipt = (p) => {
    const text = `NEC Finance ERP — Narayana Engineering College\nReceipt: ${p.receiptNo}\nStudent: ${student.name} (${student.rollNumber})\nAmount: ${money(p.amount)}\nMethod: ${p.method}\nTransaction: ${p.transactionId}\nDate: ${p.paidAt}`;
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
      <ModuleTitle label="Payment History" title="Your transaction records & receipts" />

      {payments.length === 0 ? (
        <p className="muted">No payments recorded yet. Visit My Fees to make a payment.</p>
      ) : (
        <DataTable headers={["Receipt No", "Transaction ID", "Method", "Date", "Amount", "Receipt"]}>
          {payments.map((p) => (
            <tr key={p._id}>
              <td>{p.receiptNo}</td>
              <td><small>{p.transactionId}</small></td>
              <td>{p.method}</td>
              <td>{p.paidAt}</td>
              <td>{money(p.amount)}</td>
              <td><button type="button" className="tiny-btn" onClick={() => downloadReceipt(p)}>Download</button></td>
            </tr>
          ))}
        </DataTable>
      )}
    </>
  );
}
