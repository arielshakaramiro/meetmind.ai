import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [timeStr, setTimeStr] = useState("");
  const [dateStr, setDateStr] = useState("");

  const initials = (user?.full_name || user?.email || "?")
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const doLogout = () => {
    logout();
    navigate("/login");
  };

  useEffect(() => {
    const intv = setInterval(() => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString("id-ID", { hour12: false }));
      setDateStr(now.toLocaleDateString("id-ID", { weekday: "long", year: "numeric", month: "long", day: "numeric" }).toUpperCase());
    }, 1000);
    return () => clearInterval(intv);
  }, []);

  return (
    <div className="topbar">
      <div className="hero-l">
        <div className="hero-bc">SYS_ID: MEETMIND_VER1.0</div>
        <div className="hero-title">MEETMIND.AI</div>
        <div className="hero-sub">AI-Powered Meeting Assistant</div>

        <div className="hero-wf">
          <div className="wv"></div><div className="wv" style={{animationDelay:'.1s'}}></div>
          <div className="wv" style={{animationDelay:'.2s'}}></div><div className="wv" style={{animationDelay:'.3s'}}></div>
          <div className="wv" style={{animationDelay:'.4s'}}></div><div className="wv" style={{animationDelay:'.5s'}}></div>
          <div className="wv" style={{animationDelay:'.6s'}}></div><div className="wv" style={{animationDelay:'.7s'}}></div>
        </div>

        <div className="hero-online">
          <div className="dot-s"></div> MEETMIND AGENT DEPLOYED & OPERATIONAL
        </div>

        <button
          onClick={onMenuClick}
          className="absolute top-4 right-4 rounded p-2 text-[var(--muted)] hover:bg-[rgba(255,255,255,0.05)] lg:hidden z-50"
          aria-label="Menu"
        >
          ☰
        </button>
      </div>

      <div className="hero-r hidden sm:flex">
        <div className="hr-lbl">SYSTEM TIME (WIB)</div>
        <div className="sys-time">{timeStr || "00:00:00"}</div>
        <div className="sys-date">{dateStr || "LOADING..."}</div>

        <div className="threat-row relative cursor-pointer" onClick={() => setMenuOpen(!menuOpen)}>
          <div className="threat-lbl">CURRENT ACTIVE USER</div>
          <div className="threat-val" style={{color: "var(--glow)", fontSize: "14px"}}>{user?.email}</div>

          {menuOpen && (
            <div className="absolute right-0 top-full mt-2 w-48 rounded-lg bg-[var(--card)] border border-[var(--b1)] p-2 shadow-[0_0_15px_rgba(0,0,0,0.5)] z-50">
               <button
                  onClick={doLogout}
                  className="w-full rounded bg-[var(--red)]/20 px-3 py-2 text-center text-xs font-bold text-[var(--red)] border border-[var(--red)]/30 hover:bg-[var(--red)]/40 transition-colors"
                >
                  TERMINATE SESSION (LOGOUT)
                </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}