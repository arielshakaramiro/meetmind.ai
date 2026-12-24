import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Brand from "./Brand";
import { tr } from "../lib/i18n";

// Bungkus route yang butuh login. `adminOnly` untuk halaman khusus admin.
export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading, isAdmin } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4" role="status" aria-label={tr("Loading", "Memuat")}>
        <Brand className="text-2xl" />
        <div className="h-0.5 w-40 overflow-hidden rounded-full bg-white/10">
          <div className="indeterminate h-full w-1/3 bg-brand-400" />
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && !isAdmin) return <Navigate to="/dashboard" replace />;

  return children;
}
