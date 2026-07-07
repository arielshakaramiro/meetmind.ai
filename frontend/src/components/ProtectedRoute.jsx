import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Bungkus route yang butuh login. `adminOnly` untuk halaman khusus admin.
export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading, isAdmin } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent"/>
      </div>
    );
  }

  if (!user) return <Navigate to="/login"replace />;
  if (adminOnly && !isAdmin) return <Navigate to="/dashboard"replace />;

  return children;
}
