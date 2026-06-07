import { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { LayoutDashboard, Wallet, CreditCard, User, Bell, Moon, Sun, LogOut } from "lucide-react";
import InstitutionLogo from "./InstitutionLogo.jsx";
import AppFooter from "./AppFooter.jsx";
import { INSTITUTION } from "../../config/institution.js";
import { STORAGE_KEYS } from "../../config/app.js";
import { useFinanceData } from "../../context/FinanceDataContext.jsx";
import StudentAvatar from "../shared/StudentAvatar.jsx";

const navItems = [
  { label: "Dashboard", path: "/student/dashboard", Icon: LayoutDashboard },
  { label: "My Fees", path: "/student/fees", Icon: Wallet },
  { label: "Payments", path: "/student/payments", Icon: CreditCard },
  { label: "Profile", path: "/student/profile", Icon: User },
  { label: "Notifications", path: "/student/notifications", Icon: Bell }
];

export default function StudentShell({ user, onLogout }) {
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem(STORAGE_KEYS.theme) === "dark");
  const { getStudent } = useFinanceData();
  const student = getStudent(user.studentId || user.email);

  useEffect(() => {
    document.body.classList.toggle("theme-dark", darkMode);
    localStorage.setItem(STORAGE_KEYS.theme, darkMode ? "dark" : "light");
  }, [darkMode]);

  return (
    <div className="app-shell student-shell">
      <aside className="sidebar student-sidebar">
        <InstitutionLogo className="sidebar-brand" compact />
        <p className="sidebar-brand-short">Student Portal</p>
        <div className="student-sidebar-profile">
          <StudentAvatar name={student?.name || user.name} size={48} />
          <strong>{student?.name || user.name}</strong>
          <small>{student?.rollNumber || student?.studentId}</small>
          <span className="branch-tag">{student?.branch} · Year {student?.year}</span>
        </div>
        <nav className="sidebar-nav">
          {navItems.map(({ label, path, Icon }) => (
            <NavLink key={path} to={path} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              <Icon size={18} strokeWidth={2} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
      <section className="workspace">
        <header className="topbar student-topbar">
          <div className="topbar-left">
            <div>
              <p className="eyebrow">{INSTITUTION.shortName}</p>
              <strong>Student Finance Portal</strong>
            </div>
          </div>
          <div className="top-actions">
            <div className="admin-chip">
              <StudentAvatar name={student?.name || user.name} size={36} />
              <div><b>{student?.name || user.name}</b><small>Semester {student?.semester || "-"}</small></div>
            </div>
            <button type="button" className="icon-btn" onClick={() => setDarkMode((v) => !v)}>{darkMode ? <Sun size={18} /> : <Moon size={18} />}</button>
            <button type="button" className="btn-outline" onClick={onLogout}><LogOut size={16} /> Logout</button>
          </div>
        </header>
        <div className="page-content">
          <Outlet context={{ student, user }} />
          <AppFooter />
        </div>
      </section>
    </div>
  );
}
