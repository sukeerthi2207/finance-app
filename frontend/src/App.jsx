import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import { ToastProvider } from "./context/ToastContext.jsx";
import { FinanceDataProvider } from "./context/FinanceDataContext.jsx";
import InstitutionLogo from "./components/layout/InstitutionLogo.jsx";
import AdminShell from "./components/layout/AdminShell.jsx";
import StudentShell from "./components/layout/StudentShell.jsx";
import PageTransition from "./components/shared/PageTransition.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import AdminLoginPage from "./pages/auth/AdminLoginPage.jsx";
import StudentLoginPage from "./pages/auth/StudentLoginPage.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AdminStudents from "./pages/admin/AdminStudents.jsx";
import AdminFees from "./pages/admin/AdminFees.jsx";
import AdminPayments from "./pages/admin/AdminPayments.jsx";
import AdminScholarships from "./pages/admin/AdminScholarships.jsx";
import AdminReports from "./pages/admin/AdminReports.jsx";
import AdminReminders from "./pages/admin/AdminReminders.jsx";
import AdminAnalytics from "./pages/admin/AdminAnalytics.jsx";
import AdminSettings from "./pages/admin/AdminSettings.jsx";
import StudentDashboard from "./pages/student/StudentDashboard.jsx";
import StudentFees from "./pages/student/StudentFees.jsx";
import StudentPayments from "./pages/student/StudentPayments.jsx";
import StudentProfile from "./pages/student/StudentProfile.jsx";
import StudentNotifications from "./pages/student/StudentNotifications.jsx";
import { INSTITUTION } from "./config/institution.js";

function LoadingScreen() {
  return (
    <div className="auth-page">
      <div className="auth-card glass-panel" style={{ textAlign: "center" }}>
        <InstitutionLogo />
        <p className="eyebrow">Secure Session</p>
        <h1>Loading {INSTITUTION.shortName}...</h1>
        <div className="ai-processing">Restoring your session...</div>
      </div>
    </div>
  );
}

function RoleRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/" replace />;
  return <Navigate to={user.role === "admin" ? "/admin/dashboard" : "/student/dashboard"} replace />;
}

export default function App() {
  const { user, loading, logout } = useAuth();

  if (loading) return <LoadingScreen />;

  return (
    <FinanceDataProvider>
      <ToastProvider>
        <Routes>
          {/* Public */}
          <Route path="/" element={user ? <RoleRedirect /> : <LandingPage />} />
          <Route path="/admin/login" element={user ? <Navigate to="/admin/dashboard" replace /> : <AdminLoginPage />} />
          <Route path="/student/login" element={user ? <Navigate to="/student/dashboard" replace /> : <StudentLoginPage />} />

          {/* Legacy redirects */}
          <Route path="/login" element={<Navigate to="/" replace />} />
          <Route path="/register" element={<Navigate to="/" replace />} />
          <Route path="/dashboard" element={<RoleRedirect />} />

          {/* Admin portal */}
          <Route element={<ProtectedRoute adminOnly><AdminShell user={user} onLogout={logout} /></ProtectedRoute>}>
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/admin/dashboard" element={<PageTransition><AdminDashboard /></PageTransition>} />
            <Route path="/admin/students" element={<PageTransition><AdminStudents /></PageTransition>} />
            <Route path="/admin/fees" element={<PageTransition><AdminFees /></PageTransition>} />
            <Route path="/admin/payments" element={<PageTransition><AdminPayments /></PageTransition>} />
            <Route path="/admin/scholarships" element={<PageTransition><AdminScholarships /></PageTransition>} />
            <Route path="/admin/reports" element={<PageTransition><AdminReports /></PageTransition>} />
            <Route path="/admin/reminders" element={<PageTransition><AdminReminders /></PageTransition>} />
            <Route path="/admin/analytics" element={<PageTransition><AdminAnalytics /></PageTransition>} />
            <Route path="/admin/settings" element={<PageTransition><AdminSettings /></PageTransition>} />
          </Route>

          {/* Student portal */}
          <Route element={<ProtectedRoute studentOnly><StudentShell user={user} onLogout={logout} /></ProtectedRoute>}>
            <Route path="/student" element={<Navigate to="/student/dashboard" replace />} />
            <Route path="/student/dashboard" element={<PageTransition><StudentDashboard /></PageTransition>} />
            <Route path="/student/fees" element={<PageTransition><StudentFees /></PageTransition>} />
            <Route path="/student/payments" element={<PageTransition><StudentPayments /></PageTransition>} />
            <Route path="/student/profile" element={<PageTransition><StudentProfile /></PageTransition>} />
            <Route path="/student/notifications" element={<PageTransition><StudentNotifications /></PageTransition>} />
          </Route>

          <Route path="*" element={<RoleRedirect />} />
        </Routes>
      </ToastProvider>
    </FinanceDataProvider>
  );
}
