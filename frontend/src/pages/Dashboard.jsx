import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { APPS } from "../config/apps";
import { api } from "../lib/api";

function StatCard({ label, value, subLabel, glow }) {
  return (
    <div className="mc">
      <div className="ml">{label}</div>
      <div className="mf">
        <div className="dw" style={{ boxShadow: glow ? '0 0 15px rgba(59,158,255,0.2)' : 'none', borderRadius: '8px', border: '1px solid var(--b0)' }}>
          <div className="dl" style={{ color: glow ? 'var(--glow)' : 'var(--txt)' }}>
            {value}
            <small>DATA</small>
          </div>
        </div>
        <div className="ml2">
          <div className="mr">
            <span>STATUS</span>
            <span className={glow ? 'rl' : 'rm'}>NOMINAL</span>
          </div>
          <div className="pb"><div className="pbf" style={{width: '100%'}}></div></div>
          <div className="peta"><span>{subLabel}</span> <b>100%</b></div>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get("/admin/stats").then(setStats).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div className="sh">
        <div className="st">SYSTEM METRICS OVERVIEW</div>
      </div>

      <div className="mrow">
        <StatCard label="TOTAL IDENTIFIED USERS" value={stats?.total_users ?? "—"} subLabel="ACTIVE ACCOUNTS" />
        <StatCard label="DATA PROCESSING CYCLES" value={stats?.total_records ?? "—"} subLabel="ANALYZED" glow />
        <StatCard label="SYSTEM SECURITY AUDIT" value={stats?.total_events ?? "—"} subLabel="LOGS RECORDED" />
      </div>

      <div className="sh" style={{ marginTop: '20px' }}>
        <div className="st">DEPOLYED AI AGENT SQUADRON</div>
        <div className="slink">VIEW ALL PROTOCOLS</div>
      </div>

      <div className="squad">
        {APPS.map((app) => {
          const used = stats?.usage_by_app?.[app.slug] || 0;
          return (
            <Link key={app.slug} to={`/apps/${app.slug}`} className="ac">
              {/* Avatar section completely removed as requested */}
              <div className="ai">
                <div className="an" style={{ color: app.status === "live" ? 'var(--glow)' : 'var(--muted)', fontSize: '18px', fontWeight: 'bold' }}>{app.name.toUpperCase()}</div>
                <div className="ar">{app.tagline}</div>
                <div className="as2" style={{ marginTop: '8px' }}>
                  {app.status === "live" ? (
                    <><div className="asd"></div> ACTIVE — {used} CYCLES</>
                  ) : (
                    <span style={{ color: 'var(--orange)' }}>OFFLINE (STANDBY)</span>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}