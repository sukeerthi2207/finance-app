import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { ModuleTitle, Badge } from "../../components/shared/Ui.jsx";
import PaymentModal from "../../components/shared/PaymentModal.jsx";
import { useFinanceData } from "../../context/FinanceDataContext.jsx";
import { money, toAmount } from "../../utils/finance.js";

export default function StudentFees() {
  const { student } = useOutletContext();
  const { recordPayment, feeCategories } = useFinanceData();
  const [payModal, setPayModal] = useState(null);

  if (!student) return <div className="loader-line">Loading fees...</div>;

  const handlePay = ({ amount, method }) => {
    recordPayment({ studentId: student.studentId, feeKey: payModal.key, amount, method });
  };

  return (
    <>
      <ModuleTitle label="My Fees" title="Complete fee breakdown by category" />

      {student.scholarship && (
        <div className="scholarship-banner">
          <strong>{student.scholarship.type}</strong> — {student.scholarship.source} scholarship of {money(student.scholarship.amount)} ({student.scholarship.percent}% reduction) applied.
        </div>
      )}

      <div className="fee-cards-grid student-fees">
        {feeCategories.map(({ key, label, icon }) => {
          const fee = student.fees?.[key] || { total: 0, paid: 0, dueDate: "-" };
          const pending = Math.max(toAmount(fee.total) - toAmount(fee.paid), 0);
          const status = pending <= 0 ? "paid" : toAmount(fee.paid) > 0 ? "partial" : "pending";
          return (
            <article className={`fee-card ${status}`} key={key}>
              <div className="fee-card-head"><span>{icon}</span><h3>{label}</h3></div>
              <div className="fee-card-body">
                <p><span>Total</span><strong>{money(fee.total)}</strong></p>
                <p><span>Paid</span><strong className="paid">{money(fee.paid)}</strong></p>
                <p><span>Pending</span><strong className="due">{money(pending)}</strong></p>
                <p><span>Due Date</span><small>{fee.dueDate}</small></p>
              </div>
              <Badge status={status}>{status}</Badge>
              {pending > 0 && (
                <button className="glow-btn pay-btn" onClick={() => setPayModal({ key, label, total: fee.total, paid: fee.paid })}>
                  Pay Now — {money(pending)}
                </button>
              )}
            </article>
          );
        })}
      </div>

      <PaymentModal
        open={!!payModal}
        fee={payModal}
        studentName={student.name}
        onClose={() => setPayModal(null)}
        onPay={handlePay}
      />
    </>
  );
}
