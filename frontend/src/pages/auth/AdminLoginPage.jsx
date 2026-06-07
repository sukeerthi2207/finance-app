import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Shield, Sparkles } from "lucide-react";
import InstitutionLogo from "../../components/layout/InstitutionLogo.jsx";
import { INSTITUTION } from "../../config/institution.js";
import { authService } from "../../services/authService.js";
import { useAuth } from "../../context/AuthContext.jsx";

const ADMIN_EMAIL = "admin@necn.gmail.com";
const ADMIN_PASSWORD = "admin@123";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [notice, setNotice] = useState("");
  const [credentials, setCredentials] = useState({ email: "", password: "" });

  const submit = async (event) => {
    event.preventDefault();
    setNotice("");

    const email = credentials.email.trim().toLowerCase();
    if (!email || !credentials.password) {
      setNotice("Please enter admin email and password.");
      return;
    }
    if (email !== ADMIN_EMAIL || credentials.password !== ADMIN_PASSWORD) {
      setNotice("Invalid admin credentials.");
      return;
    }

    try {
      const { data } = await authService.login({ email, password: credentials.password });
      login({ ...data.user, role: "admin", email }, data.token);
    } catch {
      login({ name: "Finance Admin", role: "admin", email }, null);
    }
    navigate("/admin/dashboard");
  };

  return (
    <section className="login-screen admin-login">
      <motion.div className="login-brand-panel" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
        <InstitutionLogo />
        <p className="eyebrow" style={{ color: "#ffc9d0" }}>Administration Portal</p>
        <h1>{INSTITUTION.shortName}</h1>
        <p>Complete ERP control for fee management, student records, scholarships, analytics, and AI-powered reminders at {INSTITUTION.name}.</p>
        <div className="ai-insight-card" style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)" }}>
          <h3 style={{ color: "#fff" }}><Sparkles size={18} /> AI Finance Engine</h3>
          <span style={{ opacity: 0.9, fontSize: 13 }}>Predicts late payments, flags risky accounts, and automates institutional reporting.</span>
        </div>
      </motion.div>

      <motion.form className="auth-card glass-panel" onSubmit={submit} autoComplete="off" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }}>
        <div className="login-badge admin"><Shield size={20} /> Admin Login</div>
        <InstitutionLogo compact />
        <h2 style={{ margin: "0 0 16px", color: "var(--nec-navy)" }}>Finance Office Sign In</h2>
        <label>
          Email
          <input
            type="email"
            value={credentials.email}
            onChange={(event) => setCredentials({ ...credentials, email: event.target.value })}
            placeholder="Enter admin email"
            autoComplete="off"
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={credentials.password}
            onChange={(event) => setCredentials({ ...credentials, password: event.target.value })}
            placeholder="Enter admin password"
            autoComplete="new-password"
          />
        </label>
        {notice && <p className="notice">{notice}</p>}
        <button className="glow-btn full">Access Admin Dashboard</button>
        <Link to="/" className="back-link">Back to Home</Link>
      </motion.form>
    </section>
  );
}
