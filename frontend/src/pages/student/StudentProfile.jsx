import { useOutletContext } from "react-router-dom";
import { ModuleTitle, GlassPanel, Badge } from "../../components/shared/Ui.jsx";
import StudentAvatar from "../../components/shared/StudentAvatar.jsx";
import { money, FEE_CATEGORIES } from "../../utils/finance.js";

export default function StudentProfile() {
  const { student } = useOutletContext();
  if (!student) return <div className="loader-line">Loading profile...</div>;

  return (
    <>
      <ModuleTitle label="My Profile" title="Student profile & academic details" />

      <section className="profile-page-grid">
        <GlassPanel title="Personal Information">
          <div className="profile-header">
            <StudentAvatar name={student.name} size={80} />
            <div>
              <h2>{student.name}</h2>
              <p className="muted">{student.rollNumber}</p>
              <Badge status={student.feeStatus}>{student.feeStatus}</Badge>
            </div>
          </div>
          <div className="profile-details">
            <p><b>Student ID:</b> {student.studentId}</p>
            <p><b>Email:</b> {student.email}</p>
            <p><b>Phone:</b> {student.phone}</p>
            <p><b>Aadhaar / ID:</b> {student.aadhaarId}</p>
            <p><b>Parent:</b> {student.guardianName}</p>
            <p><b>Parent Phone:</b> {student.guardianPhone}</p>
          </div>
        </GlassPanel>

        <GlassPanel title="Academic Details">
          <p><b>Branch:</b> {student.branch}</p>
          <p><b>Course:</b> {student.course}</p>
          <p><b>Department:</b> {student.department}</p>
          <p><b>Year:</b> {student.year}</p>
          <p><b>Semester:</b> {student.semester}</p>
          <p><b>Section:</b> {student.section}</p>
          <p><b>Attendance:</b> {student.attendance}%</p>
        </GlassPanel>

        <GlassPanel title="Fee Summary" wide>
          <div className="fee-summary-row">
            {FEE_CATEGORIES.map(({ key, label }) => {
              const f = student.fees?.[key] || {};
              return (
                <div key={key} className="fee-summary-item">
                  <span>{label}</span>
                  <strong>{money(f.paid || 0)} / {money(f.total || 0)}</strong>
                </div>
              );
            })}
          </div>
        </GlassPanel>

        {student.scholarship && (
          <GlassPanel title="Scholarship">
            <p><b>Type:</b> {student.scholarship.type}</p>
            <p><b>Source:</b> {student.scholarship.source}</p>
            <p><b>Amount:</b> {money(student.scholarship.amount)}</p>
            <p><b>Reduction:</b> {student.scholarship.percent}%</p>
            <Badge status={student.scholarshipStatus}>{student.scholarshipStatus}</Badge>
          </GlassPanel>
        )}
      </section>
    </>
  );
}
