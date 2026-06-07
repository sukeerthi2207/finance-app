import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { GraduationCap } from "lucide-react";
import InstitutionLogo from "../../components/layout/InstitutionLogo.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { useFinanceData } from "../../context/FinanceDataContext.jsx";

export default function StudentLoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { students } = useFinanceData();
  const [notice, setNotice] = useState("");
  const [credentials, setCredentials] = useState({ email: "", password: "" });

  const submit = (event) => {
    event.preventDefault();
    setNotice("");

    const email = credentials.email.trim().toLowerCase();
    if (!email || !credentials.password) {
      setNotice("Please enter student email and Student ID password.");
      return;
    }
    if (!/^[a-z0-9]+@gmail\.com$/i.test(email)) {
      setNotice("Student email must use the format studentname@gmail.com.");
      return;
    }

    const student = students.find((item) => item.email?.toLowerCase() === email);
    if (!student) {
      setNotice("No student record found for this email.");
      return;
    }

    const validPassword = credentials.password === student.studentId || credentials.password === student.rollNumber;
    if (!validPassword) {
      setNotice("Invalid password. Use your Student ID.");
      return;
    }

    login({
      name: student.name,
      role: "student",
      email: student.email,
      studentId: student.studentId,
      rollNumber: student.rollNumber
    }, null);
    navigate("/student/dashboard");
  };

  return (
    <section className="login-screen student-login">
      <motion.div className="login-brand-panel student-panel" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
        <InstitutionLogo />
        <p className="eyebrow" style={{ color: "#ffc9d0" }}>Student Portal</p>
        <h1>Welcome, NEC Student</h1>
        <p>View your fee breakdown, pay online, track scholarships, download receipts, and receive AI-powered payment reminders.</p>
      </motion.div>

      <motion.form className="auth-card glass-panel" onSubmit={submit} autoComplete="off" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }}>
        <div className="login-badge student"><GraduationCap size={20} /> Student Login</div>
        <InstitutionLogo compact />
        <h2 style={{ margin: "0 0 16px", color: "var(--nec-navy)" }}>Student Sign In</h2>
        <label>
          Email
          <input
            type="email"
            value={credentials.email}
            onChange={(event) => setCredentials({ ...credentials, email: event.target.value })}
            placeholder="studentname@gmail.com"
            autoComplete="off"
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={credentials.password}
            onChange={(event) => setCredentials({ ...credentials, password: event.target.value })}
            placeholder="Student ID"
            autoComplete="new-password"
          />
        </label>
        <p className="muted" style={{ fontSize: 12 }}>Example: aaravsharma@gmail.com / NECCSE2021001</p>
        {notice && <p className="notice">{notice}</p>}
        <button className="glow-btn full student-btn">Access Student Dashboard</button>
        <Link to="/" className="back-link">Back to Home</Link>
      </motion.form>
    </section>
  );
}
