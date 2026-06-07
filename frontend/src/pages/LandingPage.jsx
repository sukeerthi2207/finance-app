import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Shield, GraduationCap, Brain, BarChart3, CreditCard, Bell } from "lucide-react";
import InstitutionLogo from "../components/layout/InstitutionLogo.jsx";
import { INSTITUTION } from "../config/institution.js";

export default function LandingPage() {
  return (
    <div className="landing-page">
      <header className="landing-header">
        <InstitutionLogo />
        <nav className="landing-nav">
          <Link to="/admin/login" className="btn-outline light">Admin Login</Link>
          <Link to="/student/login" className="glow-btn">Student Login</Link>
        </nav>
      </header>

      <section className="landing-hero">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <p className="eyebrow light">{INSTITUTION.subtitle}</p>
          <h1>{INSTITUTION.systemTitle}</h1>
          <p className="hero-sub">
            AI-powered institutional finance automation for {INSTITUTION.name}. Manage fees, scholarships, payments, and analytics from one secure ERP platform.
          </p>
          <div className="landing-cta">
            <Link to="/admin/login" className="portal-card admin-card">
              <Shield size={28} />
              <div>
                <strong>Admin Portal</strong>
                <span>Finance office · ERP dashboard · Student management</span>
              </div>
            </Link>
            <Link to="/student/login" className="portal-card student-card">
              <GraduationCap size={28} />
              <div>
                <strong>Student Portal</strong>
                <span>View fees · Pay online · Track scholarships</span>
              </div>
            </Link>
          </div>
        </motion.div>
        <motion.div className="landing-stats" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
          <div className="stat-pill"><Brain size={16} /> AI Fee Reminders</div>
          <div className="stat-pill"><BarChart3 size={16} /> Real-time Analytics</div>
          <div className="stat-pill"><CreditCard size={16} /> Online Payments</div>
          <div className="stat-pill"><Bell size={16} /> Smart Notifications</div>
        </motion.div>
      </section>

      <footer className="landing-footer">
        <span>{INSTITUTION.shortName} · {INSTITUTION.name}</span>
        <span>Autonomous Institution — Nellore</span>
      </footer>
    </div>
  );
}
