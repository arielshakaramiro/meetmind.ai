import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Header from "./Header";

const ICONS = {
  dashboard: "M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z",
  meeting: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11v1a7 7 0 0 0 14 0v-1M12 19v3",
  history: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM12 6v6l4 2",
  admin: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
};

function Item({ to, icon, children }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-2.5 rounded-md border-l-[3px] px-3 py-2 text-sm font-medium ${
          isActive ? "border-brand-500 bg-brand-500/15 text-brand-400" : "border-transparent text-slate-400 hover:bg-brand-500/10 hover:text-slate-100"
        }`
      }
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={ICONS[icon]} />
      </svg>
      {children}
    </NavLink>
  );
}

const Label = ({ children }) => <p className="px-3 pb-1 pt-3 text-[10px] uppercase tracking-widest text-slate-500">{children}</p>;

export default function Layout() {
  const { user, isAdmin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const name = user.full_name || user.email;

  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="min-h-screen lg:flex">
      <aside className="border-b border-line bg-gradient-to-b from-[#09111e] to-[#060d17] lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-52 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-4 py-3 lg:border-b lg:border-line">
          <div>
            <p className="font-display text-lg font-bold tracking-wide text-white">MEETMIND<span className="text-brand-400">.AI</span></p>
            <p className="text-[10px] uppercase tracking-widest text-slate-500">Meeting workspace</p>
          </div>
          <button type="button" className="btn-ghost lg:hidden" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
            Menu
          </button>
        </div>
        <div id="menu" className={`${open ? "block" : "hidden"} lg:flex lg:flex-1 lg:flex-col`}>
          <nav className="space-y-0.5 px-2 pb-3">
            <Label>Utama</Label>
            <Item to="/dashboard" icon="dashboard">Dashboard</Item>
            <Item to="/meetmind" icon="meeting">Analisis Rapat</Item>
            <Label>Akun</Label>
            <Item to="/history" icon="history">Riwayat</Item>
            {isAdmin && <Item to="/admin" icon="admin">Panel Admin</Item>}
          </nav>
          <div className="flex items-center gap-2.5 border-t border-line px-4 py-3 lg:mt-auto">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-brand-500/40 text-sm font-bold text-white" aria-hidden="true">
              {name[0].toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-200">{name}</p>
              <button type="button" className="text-xs text-slate-400 hover:text-rose-300" onClick={() => { logout(); navigate("/login"); }}>
                Keluar
              </button>
            </div>
          </div>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <Header email={user.email} />
        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
