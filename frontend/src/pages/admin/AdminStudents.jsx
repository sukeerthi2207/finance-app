import { useState } from "react";
import { motion } from "framer-motion";
import { ModuleTitle, Badge, DataTable } from "../../components/shared/Ui.jsx";
import StudentAvatar from "../../components/shared/StudentAvatar.jsx";
import { useFinanceData } from "../../context/FinanceDataContext.jsx";
import { money } from "../../utils/finance.js";
import { INSTITUTION } from "../../config/institution.js";

const emptyForm = {
  studentId: "", rollNumber: "", name: "", email: "", phone: "",
  branch: "CSE", year: 1, semester: 2, section: "A",
  guardianName: "", guardianPhone: "", aadhaarId: "", attendance: 85
};

export default function AdminStudents() {
  const { students, addStudent, updateStudent, deleteStudent } = useFinanceData();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [toast, setToast] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const visible = students.filter((s) => {
    const text = `${s.name} ${s.rollNumber} ${s.studentId} ${s.branch} ${s.email}`.toLowerCase();
    const matchSearch = text.includes(query.toLowerCase());
    const matchFilter = filter === "all" || s.feeStatus === filter || s.branch === filter;
    return matchSearch && matchFilter;
  });

  const totalPages = Math.max(1, Math.ceil(visible.length / pageSize));
  const paged = visible.slice((page - 1) * pageSize, page * pageSize);

  const submit = (e) => {
    e.preventDefault();
    if (editingId) {
      updateStudent(editingId, { ...form, course: `B.Tech ${form.branch}` });
      setToast("Student updated successfully.");
    } else {
      addStudent({ ...form, course: `B.Tech ${form.branch}`, department: `${form.branch} Department` });
      setToast("Student added successfully.");
    }
    setForm(emptyForm);
    setEditingId(null);
  };

  const startEdit = (s) => {
    setEditingId(s.studentId);
    setForm({
      studentId: s.studentId, rollNumber: s.rollNumber, name: s.name, email: s.email,
      phone: s.phone, branch: s.branch, year: s.year, semester: s.semester, section: s.section,
      guardianName: s.guardianName, guardianPhone: s.guardianPhone, aadhaarId: s.aadhaarId, attendance: s.attendance
    });
  };

  return (
    <>
      <ModuleTitle label="Student Management" title={`${INSTITUTION.shortName} — Centralized student records`} />
      {toast && <div className="toast">{toast}</div>}

      <form className="student-form glass-panel" onSubmit={submit}>
        <input placeholder="Student ID" value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} required disabled={!!editingId} />
        <input placeholder="Roll Number" value={form.rollNumber} onChange={(e) => setForm({ ...form, rollNumber: e.target.value })} required />
        <input placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <select value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })}>
          {["CSE", "ECE", "EEE", "MECH", "CIVIL", "IT", "MBA", "BBA"].map((b) => <option key={b}>{b}</option>)}
        </select>
        <input type="number" placeholder="Year" value={form.year} onChange={(e) => setForm({ ...form, year: Number(e.target.value) })} />
        <input type="number" placeholder="Semester" value={form.semester} onChange={(e) => setForm({ ...form, semester: Number(e.target.value) })} />
        <input placeholder="Section" value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })} />
        <input placeholder="Parent/Guardian" value={form.guardianName} onChange={(e) => setForm({ ...form, guardianName: e.target.value })} />
        <input placeholder="Parent Phone" value={form.guardianPhone} onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })} />
        <input placeholder="Aadhaar / ID" value={form.aadhaarId} onChange={(e) => setForm({ ...form, aadhaarId: e.target.value })} />
        <input type="number" placeholder="Attendance %" value={form.attendance} onChange={(e) => setForm({ ...form, attendance: Number(e.target.value) })} />
        <button className="tiny-btn">{editingId ? "Update" : "Add Student"}</button>
        {editingId && <button type="button" className="tiny-btn ghosty" onClick={() => { setEditingId(null); setForm(emptyForm); }}>Cancel</button>}
      </form>

      <section className="report-toolbar">
        <input placeholder="Search by name, roll, branch..." value={query} onChange={(e) => setQuery(e.target.value)} />
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All status</option>
          <option value="paid">Paid</option>
          <option value="partial">Partial</option>
          <option value="pending">Pending</option>
          <option value="overdue">Overdue</option>
          {["CSE", "ECE", "EEE", "MECH"].map((b) => <option key={b} value={b}>{b} Branch</option>)}
        </select>
        <span className="muted">{visible.length} students</span>
      </section>

      <DataTable headers={["Student", "Roll No", "Branch", "Year/Sem", "Attendance", "Paid", "Due", "Status", "Actions"]}>
        {paged.map((s) => (
          <tr key={s.studentId}>
            <td><div style={{ display: "flex", alignItems: "center", gap: 10 }}><StudentAvatar name={s.name} /><div><b>{s.name}</b><small>{s.email}</small></div></div></td>
            <td>{s.rollNumber}</td>
            <td>{s.branch}</td>
            <td>Y{s.year} / S{s.semester}</td>
            <td>{s.attendance}%</td>
            <td>{money(s.paid)}</td>
            <td>{money(s.due)}</td>
            <td><Badge status={s.feeStatus}>{s.feeStatus}</Badge></td>
            <td>
              <button type="button" className="tiny-btn" onClick={() => setDetail(s)}>View</button>
              <button type="button" className="tiny-btn ghosty" onClick={() => startEdit(s)}>Edit</button>
              <button type="button" className="tiny-btn ghosty" onClick={() => { if (confirm(`Delete ${s.name}?`)) deleteStudent(s.studentId); }}>Delete</button>
            </td>
          </tr>
        ))}
      </DataTable>

      <div className="pagination-bar">
        <button className="tiny-btn ghosty" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
        <span>Page {page} of {totalPages} ({visible.length} total)</span>
        <button className="tiny-btn ghosty" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
      </div>

      {detail && (
        <div className="modal-overlay" onClick={() => setDetail(null)}>
          <motion.div className="modal-card profile-modal" onClick={(e) => e.stopPropagation()} initial={{ scale: 0.95 }} animate={{ scale: 1 }}>
            <StudentAvatar name={detail.name} size={64} />
            <h2>{detail.name}</h2>
            <p className="muted">{detail.rollNumber} · {detail.branch} · Year {detail.year}, Sem {detail.semester}</p>
            <div className="profile-grid-detail">
              <p><b>Email:</b> {detail.email}</p>
              <p><b>Phone:</b> {detail.phone}</p>
              <p><b>Parent:</b> {detail.guardianName} ({detail.guardianPhone})</p>
              <p><b>Aadhaar:</b> {detail.aadhaarId}</p>
              <p><b>Attendance:</b> {detail.attendance}%</p>
              <p><b>Scholarship:</b> {detail.scholarship ? `${detail.scholarship.type} — ${money(detail.scholarship.amount)}` : "None"}</p>
              <p><b>Fees:</b> Paid {money(detail.paid)} · Due {money(detail.due)}</p>
            </div>
            <button className="glow-btn" onClick={() => setDetail(null)}>Close</button>
          </motion.div>
        </div>
      )}
    </>
  );
}
