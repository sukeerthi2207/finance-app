import { useOutletContext } from "react-router-dom";
import { Brain, Calendar, Award } from "lucide-react";
import MetricCard from "../../components/shared/MetricCard.jsx";
import { Badge, GlassPanel } from "../../components/shared/Ui.jsx";
import StudentAvatar from "../../components/shared/StudentAvatar.jsx";
import { money, FEE_CATEGORIES, sumPaid, sumPending, toAmount } from "../../utils/finance.js";
import { INSTITUTION } from "../../config/institution.js";

export default function StudentDashboard() {
  const { student } = useOutletContext();
  if (!student) return <div className="loader-line">Loading your profile...</div>;

  const total = FEE_CATEGORIES.reduce((s, { key }) => s + toAmount(student.fees?.[key]?.total), 0);
  const paid = sumPaid(student.fees);
  const pending = sumPending(student.fees) - toAmount(student.scholarship?.amount);

  return (
    <>
      <section className="student-hero">
        <StudentAvatar name={student.name} size={72} />
        <div>
          <p className="eyebrow">Welcome back</p>
          <h1>{student.name}</h1>
          <p className="muted">{student.rollNumber} · {student.branch} · Year {student.year}, Semester {student.semester}, Section {student.section}</p>
        </div>
        <div className="attendance-badge">{student.attendance}% Attendance</div>
      </section>

      <div className="ai-insight-card">
        <h3><Brain size={18} /> AI Payment Insight</h3>
        <p className="muted" style={{ margin: 0 }}>
          {pending > 0
            ? `You have ${money(Math.max(pending, 0))} pending. Next due date: ${student.fees?.tuitionFee?.dueDate || "—"}. Pay early to avoid late fees.`
            : "All fees cleared! Your account is in good standing."}
        </p>
      </div>

      <section className="metrics-grid">
        <MetricCard label="Total Fees" value={money(total)} detail="All categories" tone="cyan" />
        <MetricCard label="Paid Amount" value={money(paid)} detail="Successfully paid" tone="cyan" />
        <MetricCard label="Pending Amount" value={money(Math.max(pending, 0))} detail="Outstanding balance" tone="yellow" />
        <MetricCard label="Scholarship" value={student.scholarship ? money(student.scholarship.amount) : "None"} detail={student.scholarship?.type || "Not applied"} tone="yellow" />
      </section>

      <section className="dashboard-grid">
        <GlassPanel title="Semester Details">
          <p><Calendar size={16} /> <b>Semester {student.semester}</b> — {student.course}</p>
          <p><b>Department:</b> {student.department}</p>
          <p><b>Section:</b> {student.section}</p>
          <p><b>Attendance:</b> {student.attendance}%</p>
          <Badge status={student.feeStatus}>{student.feeStatus} fees</Badge>
        </GlassPanel>

        {student.scholarship && (
          <GlassPanel title="Scholarship Details">
            <p><Award size={16} /> <b>{student.scholarship.type}</b></p>
            <p><b>Source:</b> {student.scholarship.source}</p>
            <p><b>Amount:</b> {money(student.scholarship.amount)}</p>
            <p><b>Reduction:</b> {student.scholarship.percent}%</p>
            <p><b>Remaining Payable:</b> {money(Math.max(pending, 0))}</p>
            <Badge status={student.scholarshipStatus}>{student.scholarshipStatus}</Badge>
          </GlassPanel>
        )}

        <GlassPanel title="Recent Notifications" wide={!student.scholarship}>
          <div className="stack-list">
            <div className="mini-row unread"><span><b>Fee Reminder</b><small>Tuition fee due on {student.fees?.tuitionFee?.dueDate}</small></span></div>
            {student.scholarship && <div className="mini-row"><span><b>Scholarship Update</b><small>{student.scholarship.type} — {student.scholarshipStatus}</small></span></div>}
            <div className="mini-row"><span><b>{INSTITUTION.shortName}</b><small>Welcome to the student finance portal</small></span></div>
          </div>
        </GlassPanel>
      </section>

      <GlassPanel title="Quick Fee Overview">
        <div className="fee-mini-grid">
          {FEE_CATEGORIES.slice(0, 4).map(({ key, label, icon }) => {
            const f = student.fees?.[key] || {};
            const due = Math.max(toAmount(f.total) - toAmount(f.paid), 0);
            return (
              <div className="fee-mini-card" key={key}>
                <span>{icon} {label}</span>
                <strong>{money(due)}</strong>
                <small>{due <= 0 ? "Paid" : `Due ${f.dueDate}`}</small>
              </div>
            );
          })}
        </div>
      </GlassPanel>
    </>
  );
}
