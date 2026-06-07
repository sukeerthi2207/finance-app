import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, adminOnly = false, studentOnly = false }) {
  const { user, loading } = useAuth();

  if (loading) return <div className="loader-line">Restoring secure session...</div>;
  if (!user) return <Navigate to="/" replace />;
  if (adminOnly && user.role !== "admin") return <Navigate to="/student/dashboard" replace />;
  if (studentOnly && user.role !== "student") return <Navigate to="/admin/dashboard" replace />;
  return children;
}
