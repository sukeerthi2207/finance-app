import { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard, Users, Wallet, CreditCard, Award, FileText,
  Bell, Settings, Moon, Sun, LogOut, Radio, TrendingUp
} from "lucide-react";
import InstitutionLogo from "./InstitutionLogo.jsx";
import AppFooter from "./AppFooter.jsx";
import { INSTITUTION } from "../../config/institution.js";
import { STORAGE_KEYS, SYNC_EVENT } from "../../config/app.js";
import { useFinanceSocket } from "../../hooks/useFinanceSocket.js";
import { useToast } from "../../context/ToastContext.jsx";

const navItems = [
  { label: "Dashboard", path: "/admin/dashboard", Icon: LayoutDashboard },
  { label: "Students", path: "/admin/students", Icon: Users },
  { label: "Fee Management", path: "/admin/fees", Icon: Wallet },
  { label: "Payments", path: "/admin/payments", Icon: CreditCard },
  { label: "Scholarships", path: "/admin/scholarships", Icon: Award },
  { label: "Reports", path: "/admin/reports", Icon: FileText },
  { label: "Reminders", path: "/admin/reminders", Icon: Bell },
  { label: "Analytics", path: "/admin/analytics", Icon: TrendingUp },
  { label: "Settings", path: "/admin/settings", Icon: Settings }
];

export default function AdminShell({ user, onLogout }) {
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem(STORAGE_KEYS.theme) === "dark");
  const [live, setLive] = useState(true);
  const { pushToast } = useToast();

  useEffect(() => {
    document.body.classList.toggle("theme-dark", darkMode);
    localStorage.setItem(STORAGE_KEYS.theme, darkMode ? "dark" : "light");
  }, [darkMode]);

  useFinanceSocket((payload) => {
    setLive(true);
    window.dispatchEvent(new CustomEvent(SYNC_EVENT));
    if (payload?.event) pushToast(`${INSTITUTION.shortName}: ${payload.event.replace(/-/g, " ")}`, "ai", 2800);
  });

  return (
    <div className="app-shell admin-shell">
      <aside className="sidebar">
        <InstitutionLogo className="sidebar-brand" />
        <p className="sidebar-brand-short">Admin Portal</p>
        <p className="sidebar-tagline">{INSTITUTION.tagline}</p>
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
        <header className="topbar">
          <div className="topbar-left">
            <InstitutionLogo compact className="topbar-logo" />
            <div>
              <p className="eyebrow">{INSTITUTION.shortName}</p>
              <strong>Administration Dashboard</strong>
            </div>
          </div>
          <div className="top-actions">
            <span className={`live-badge ${live ? "on" : ""}`}><Radio size={14} /> Live sync</span>
            <div className="admin-chip">
              <span className="avatar-circle admin">{(user.name || "A").split(" ").map((w) => w[0]).join("").slice(0, 2)}</span>
              <div><b>{user.name}</b><small>NEC Finance Admin</small></div>
            </div>
            <button type="button" className="icon-btn" onClick={() => setDarkMode((v) => !v)}>{darkMode ? <Sun size={18} /> : <Moon size={18} />}</button>
            <button type="button" className="btn-outline" onClick={onLogout}><LogOut size={16} /> Logout</button>
          </div>
        </header>
        <div className="page-content">
          <Outlet />
          <AppFooter />
        </div>
      </section>
    </div>
  );
}
