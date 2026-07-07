import { NavLink } from "react-router-dom";
import { APPS } from "../config/apps";
import { useAuth } from "../context/AuthContext";

function NavItem({ to, icon, label, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) => `ni ${isActive ? "on" : ""}`}
    >
      <span dangerouslySetIcon={icon} className="flex-shrink-0 opacity-75" style={{ width: '16px', height: '16px' }} />
      <span>{label}</span>
    </NavLink>
  );
}

// Untuk menggunakan SVG string langsung jika kita copy dari file aslinya
const SVGS = {
  dash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>',
  history: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>',
  admin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>'
};

// Komponen penolong untuk SVG string
function RawIcon({ svgString }) {
  return <span dangerouslySetInnerHTML={{ __html: svgString }} style={{ display: 'flex', width: '16px', height: '16px', opacity: 0.75 }} />;
}

export default function Sidebar({ open, onClose }) {
  const { user, isAdmin } = useAuth();
  const userName = user?.full_name || user?.email?.split('@')[0] || "Guest";

  return (
    <div className={`sb ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"} transition-transform fixed lg:static z-40 h-full`}>
      <div className="logo">
        <div className="logo-row">
          <div className="logo-txt">
            <div className="n">MEETMIND<em>.AI</em></div>
            <div className="s">MEETING WORKSPACE VER 1.0</div>
          </div>
        </div>
      </div>

      <div className="nav">
        <div className="nlbl">Main System</div>

        <NavLink to="/dashboard" end className={({ isActive }) => `ni ${isActive ? "on" : ""}`}>
          <RawIcon svgString={SVGS.dash} />
          <span>Dashboard</span>
        </NavLink>

        <div className="nlbl" style={{ marginTop: '10px' }}>AI Agents</div>
        {APPS.map((app) => (
          <NavLink key={app.slug} to={`/apps/${app.slug}`} className={({ isActive }) => `ni ${isActive ? "on" : ""}`}>
            <span style={{ display: 'flex', width: '16px', height: '16px', opacity: 0.75 }}>
               {/* Use the Icon component directly */}
               {app.icon && <app.icon />}
            </span>
            <span>{app.name}</span>
            {app.status === "soon" && <span className="bdg">SOON</span>}
          </NavLink>
        ))}

        <div className="nlbl" style={{ marginTop: '10px' }}>Account</div>
        <NavLink to="/history" className={({ isActive }) => `ni ${isActive ? "on" : ""}`}>
          <RawIcon svgString={SVGS.history} />
          <span>Riwayat</span>
        </NavLink>

        {isAdmin && (
          <NavLink to="/admin" className={({ isActive }) => `ni ${isActive ? "on" : ""}`}>
            <RawIcon svgString={SVGS.admin} />
            <span>Panel Admin</span>
          </NavLink>
        )}
      </div>

      <div className="sys-status">
        <div className="ss-lbl">SYSTEM STATUS</div>
        <div className="ss-graph">
          <svg viewBox="0 0 100 20" preserveAspectRatio="none" style={{width:'100%', height:'100%'}}>
            <path d="M0 10 L10 15 L20 5 L30 18 L40 8 L50 12 L60 2 L70 16 L80 6 L90 14 L100 10" fill="none" stroke="var(--blue)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M0 10 L10 15 L20 5 L30 18 L40 8 L50 12 L60 2 L70 16 L80 6 L90 14 L100 10 L100 20 L0 20 Z" fill="rgba(26,122,255,0.1)" />
          </svg>
        </div>
        <div className="ss-ok"><div className="dot-g"></div> ALL SYSTEMS NOMINAL</div>
      </div>

      <div className="sb-user">
        <div className="u-row">
          <div className="uav">
            <div style={{ width: '100%', height: '100%', borderRadius: '50%', backgroundColor: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
              {userName[0].toUpperCase()}
            </div>
          </div>
          <div>
            <div className="u-lbl">CURRENT USER</div>
            <div className="u-name">{userName}</div>
            <div className="u-role"><div className="dot-s"></div> {user?.role || "User"}</div>
          </div>
        </div>
      </div>
    </div>
  );
}