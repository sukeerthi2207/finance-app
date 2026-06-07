import { useState } from "react";
import { motion } from "framer-motion";
import { ModuleTitle, Badge } from "../../components/shared/Ui.jsx";
import StudentAvatar from "../../components/shared/StudentAvatar.jsx";
import { useFinanceData } from "../../context/FinanceDataContext.jsx";
import { money } from "../../utils/finance.js";

export default function AdminScholarships() {
  const { students, applyScholarship, updateStudent } = useFinanceData();
  const [toast, setToast] = useState("");
  const scholarshipStudents = students.filter((s) => s.scholarship || s.scholarshipStatus !== "none");

  const approve = (s) => {
    applyScholarship(s.studentId, { ...s.scholarship, amount: s.scholarship?.amount || 20000 });
    setToast(`Scholarship approved for ${s.name}.`);
  };

  const reject = (s) => {
    updateStudent(s.studentId, { scholarshipStatus: "rejected" });
    setToast(`Scholarship rejected for ${s.name}.`);
  };

  return (
    <>
      <ModuleTitle label="Scholarship Management" title="Verify, approve & track institutional scholarships" />
      {toast && <div className="toast">{toast}</div>}

      <section className="profile-grid">
        {scholarshipStudents.map((s) => (
          <motion.article className="profile-card" key={s.studentId} whileHover={{ y: -6 }}>
            <StudentAvatar name={s.name} size={56} />
            <h3>{s.name}</h3>
            <p>{s.rollNumber} · {s.branch}</p>
            {s.scholarship ? (
              <>
                <Badge status={s.scholarshipStatus}>{s.scholarship.type}</Badge>
                <small>{s.scholarship.source} · {s.scholarship.percent}% reduction</small>
                <strong>{money(s.scholarship.amount)}</strong>
                <p className="muted">Remaining payable: {money(Math.max(s.due, 0))}</p>
              </>
            ) : (
              <Badge status="pending">Application pending</Badge>
            )}
            <div className="card-actions">
              <button type="button" className="tiny-btn" onClick={() => approve(s)}>Approve</button>
              <button type="button" className="tiny-btn ghosty" onClick={() => reject(s)}>Reject</button>
            </div>
          </motion.article>
        ))}
      </section>
    </>
  );
}
