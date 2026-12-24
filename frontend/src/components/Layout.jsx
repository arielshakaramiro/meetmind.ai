import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Brand from "./Brand";
import Credit from "./Credit";
import GlyphBackground from "./glyph/GlyphBackground";
import Icon from "./icons";
import { locale, tr } from "../lib/i18n";
import LanguageToggle from "./LanguageToggle";

const LINKS = [
  ["/dashboard", "dashboard", ["Dashboard", "Dashboard"]],
  ["/meetmind", "mic", ["Analyze meeting", "Analisis Rapat"]],
  ["/history", "history", ["History", "Riwayat"]],
  ["/admin", "shield", ["Admin panel", "Panel Admin"]],
];

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <p className="hidden items-baseline gap-3 text-sm text-slate-400 sm:flex">
      <span>{now.toLocaleDateString(locale(), { weekday: "long", day: "numeric", month: "long" })}</span>
      <time className="font-mono text-lg tabular-nums text-white">{now.toLocaleTimeString(locale(), { hour12: false })}</time>
    </p>
  );
}

export default function Layout() {
  const { user, isAdmin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const name = user.full_name || user.email;

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="min-h-screen md:flex">
      <GlyphBackground />
      <div
        aria-hidden="true"
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-30 bg-black/60 backdrop-blur-sm transition-opacity duration-300 md:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <aside
        id="menu"
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-white/[.07] bg-[#070d18] transition-all duration-300 md:visible md:sticky md:top-0 md:h-screen md:w-56 md:shrink-0 md:translate-x-0 ${open ? "visible translate-x-0" : "invisible -translate-x-full"}`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/[.07] px-4">
          <Brand />
          <button type="button" className="btn-ghost !p-2 md:hidden" aria-label={tr("Close menu", "Tutup menu")} onClick={() => setOpen(false)}>
            <Icon name="close" />
          </button>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {LINKS.filter(([to]) => to !== "/admin" || isAdmin).map(([to, icon, label]) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-medium transition ${isActive ? "bg-brand-500/15 text-white" : "text-slate-400 hover:bg-white/[.04] hover:text-slate-100"}`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={`absolute left-0 w-[3px] rounded-full bg-brand-400 transition-all duration-300 ${isActive ? "h-5" : "h-0"}`} />
                  <Icon name={icon} className={`h-[18px] w-[18px] transition-transform group-hover:scale-110 ${isActive ? "text-brand-400" : ""}`} />
                  {tr(...label)}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-3 border-t border-white/[.07] p-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-500/20 text-sm font-bold text-brand-200" aria-hidden="true">
            {name[0].toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-100">{name}</p>
            <p className="truncate text-xs text-slate-500" title={user.email}>{user.email}</p>
          </div>
          <button type="button" className="btn-ghost !p-2 hover:!text-rose-300" aria-label={tr("Sign out", "Keluar")} title={tr("Sign out", "Keluar")} onClick={() => { logout(); navigate("/login"); }}>
            <Icon name="logout" />
          </button>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-white/[.07] bg-ink/75 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 md:hidden">
            <button type="button" className="btn-ghost !p-2" aria-label={tr("Open menu", "Buka menu")} aria-expanded={open} aria-controls="menu" onClick={() => setOpen(true)}>
              <Icon name="menu" className="h-5 w-5" />
            </button>
            <Brand />
          </div>
          <div className="ml-auto flex items-center gap-4">
            <Clock />
            <LanguageToggle />
          </div>
        </header>
        <main key={pathname} className="enter p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
        <Credit className="mt-auto px-4 py-5" />
      </div>
    </div>
  );
}
