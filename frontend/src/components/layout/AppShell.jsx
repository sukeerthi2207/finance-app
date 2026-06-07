import React, { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  Bell,
  Users,
  CreditCard,
  FileText,
  Settings,
  GraduationCap,
  TrendingUp,
  Wallet,
  Award,
  Moon,
  Sun,
  LogOut,
  Radio
} from "lucide-react";
import { INSTITUTION } from "../../config/institution.js";
import { STORAGE_KEYS, SYNC_EVENT } from "../../config/app.js";
import InstitutionLogo from "./InstitutionLogo.jsx";
import AppFooter from "./AppFooter.jsx";
import { useFinanceSocket } from "../../hooks/useFinanceSocket.js";
import { financeService } from "../../services/financeService.js";
import { useToast } from "../../context/ToastContext.jsx";

export const announceDataSync = () => window.dispatchEvent(new CustomEvent(SYNC_EVENT));

const navItems = [
  { label: "Dashboard", path: "/dashboard", Icon: LayoutDashboard },
  { label: "Fee Reminders", path: "/reminders", Icon: Bell },
  { label: "Budget Forecast", path: "/forecasting", Icon: TrendingUp },
  { label: "Expenses", path: "/expenses", Icon: Wallet },
  { label: "Scholarships", path: "/scholarships", Icon: Award },
  { label: "Students", path: "/students", Icon: Users },
  { label: "Payments", path: "/payments", Icon: CreditCard },
  { label: "Reports", path: "/reports", Icon: FileText },
  { label: "Notifications", path: "/notifications", Icon: Bell },
  { label: "Settings", path: "/settings", Icon: Settings }
];

export default function AppShell({ user, onLogout }) {
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem(STORAGE_KEYS.theme) === "dark");
  const [live, setLive] = useState(true);
  const [notifCount, setNotifCount] = useState(0);
  const { pushToast } = useToast();

  useEffect(() => {
    document.body.classList.toggle("theme-dark", darkMode);
    localStorage.setItem(STORAGE_KEYS.theme, darkMode ? "dark" : "light");
  }, [darkMode]);

  useFinanceSocket((payload) => {
    setLive(true);
    announceDataSync();
    if (payload?.event) {
      pushToast(`${INSTITUTION.shortName}: ${payload.event.replace(/-/g, " ")}`, "ai", 2800);
    }
  });

  useEffect(() => {
    const loadNotifs = () => {
      financeService.notifications()
        .then(({ data }) => setNotifCount(data.filter((n) => !n.read).length))
        .catch(() => {});
    };
    loadNotifs();
    window.addEventListener(SYNC_EVENT, loadNotifs);
    return () => window.removeEventListener(SYNC_EVENT, loadNotifs);
  }, []);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <InstitutionLogo className="sidebar-brand" />
        <p className="sidebar-brand-short">{INSTITUTION.shortName}</p>
        <p className="sidebar-tagline">{INSTITUTION.tagline}</p>
        <nav className="sidebar-nav">
          {navItems.map(({ label, path, Icon }) => (
            <NavLink key={path} to={path} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              <Icon size={18} strokeWidth={2} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <GraduationCap size={16} />
          <span>{INSTITUTION.subtitle}</span>
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div className="topbar-left">
            <InstitutionLogo compact className="topbar-logo" />
            <div>
              <p className="eyebrow">{INSTITUTION.shortName}</p>
              <strong>{INSTITUTION.systemTitle}</strong>
            </div>
          </div>
          <div className="top-actions">
            <span className={`live-badge ${live ? "on" : ""}`}>
              <Radio size={14} /> Live sync
            </span>
            <NavLink to="/notifications" className="icon-btn notif-btn" title="Notifications">
              <Bell size={18} />
              {notifCount > 0 && <em>{notifCount}</em>}
            </NavLink>
            <div className="admin-chip">
              <span className="avatar-circle">{(user.name || "A").split(" ").map((w) => w[0]).join("").slice(0, 2)}</span>
              <div>
                <b>{user.name || "Administrator"}</b>
                <small>{user.role === "admin" ? "NEC Finance Admin" : "NEC Student"}</small>
              </div>
            </div>
            <button type="button" className="icon-btn" onClick={() => setDarkMode((v) => !v)} title="Toggle theme">
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button type="button" className="btn-outline" onClick={onLogout}>
              <LogOut size={16} /> Logout
            </button>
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

export { SYNC_EVENT as syncEventName };
