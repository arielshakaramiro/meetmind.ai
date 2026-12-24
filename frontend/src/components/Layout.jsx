import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Layout() {
  const { user, isAdmin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => setOpen(false), [pathname]);

  const links = [["/dashboard", "Dashboard"], ["/meetmind", "Analisis Rapat"], ["/history", "Riwayat"]];
  if (isAdmin) links.push(["/admin", "Panel Admin"]);

  return (
    <div className="min-h-screen lg:flex">
      <aside className="border-b border-line bg-panel lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-56 lg:flex-col lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-5 py-4">
          <p className="text-lg font-bold text-white">MeetMind<span className="text-brand-400">.AI</span></p>
          <button type="button" className="btn-ghost lg:hidden" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
            Menu
          </button>
        </div>
        <div id="menu" className={`${open ? "block" : "hidden"} px-3 pb-4 lg:flex lg:flex-1 lg:flex-col`}>
          <nav className="space-y-1">
            {links.map(([to, label]) => (
              <NavLink key={to} to={to} className={({ isActive }) => `block rounded-lg px-3 py-2 text-sm ${isActive ? "bg-brand-500/20 font-semibold text-white" : "text-slate-400 hover:bg-white/5"}`}>
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-4 border-t border-line px-3 pt-4 lg:mt-auto">
            <p className="truncate text-sm text-slate-200">{user.full_name || user.email}</p>
            <button type="button" className="mt-1 text-xs text-slate-400 hover:text-rose-300" onClick={() => { logout(); navigate("/login"); }}>
              Keluar
            </button>
          </div>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}
