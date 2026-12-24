import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/icons";
import SpotlightCard from "../components/reactbits/SpotlightCard";
import { CountUp, EmptyState, PageHeader, Skeleton } from "../components/ui";
import { api } from "../lib/api";
import { locale, tr } from "../lib/i18n";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState(null);

  useEffect(() => {
    api.get("/admin/stats").then(setStats).catch(() => {});
    api.get("/records?limit=5").then(setRecent).catch(() => setRecent([]));
  }, []);

  const cards = [[tr("Analyses", "Analisis"), stats?.total_records], [tr("Users", "Pengguna"), stats?.total_users], [tr("Activity logs", "Log aktivitas"), stats?.total_events]]
    .filter(([, value], i) => i === 0 || value !== undefined);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader title="Dashboard" description={tr("How MeetMind is being used.", "Ringkasan pemakaian MeetMind.")}>
        <Link to="/meetmind" className="btn-primary"><Icon name="mic" />{tr("Analyze a new meeting", "Analisis rapat baru")}</Link>
      </PageHeader>
      <div className="stagger grid gap-4 sm:grid-cols-3">
        {cards.map(([label, value]) => (
          <SpotlightCard
            key={label}
            className="card-link border-0"
            spotlightColor="#3b9eff"
            intensity={0.22}
            style={{ padding: "1.25rem", borderRadius: "1rem", "--spotlight-card-surface": "rgb(12 22 36 / .92)" }}
          >
            <p className="text-sm text-slate-400">{label}</p>
            <p className="mt-2 font-display text-5xl font-bold tabular-nums text-white">
              {value === undefined ? <span className="skeleton h-12 w-16" /> : <CountUp value={value} />}
            </p>
          </SpotlightCard>
        ))}
      </div>
      <section className="card !p-0">
        <h2 className="border-b border-white/[.07] px-5 py-4 text-sm font-semibold">{tr("Recent analyses", "Analisis terbaru")}</h2>
        {!recent && <Skeleton />}
        {recent?.length === 0 && <EmptyState title={tr("No analyses yet", "Belum ada analisis")}>{tr("Your first meeting result will show up here.", "Hasil rapat pertamamu akan tampil di sini.")}</EmptyState>}
        <div className="stagger divide-y divide-white/[.05]">
          {recent?.map((r) => (
            <Link key={r.id} to={`/history?id=${r.id}`} className="row-link">
              <span className="min-w-0 flex-1 truncate text-slate-100">{r.title}</span>
              <span className="text-slate-400">{new Date(r.created_at).toLocaleDateString(locale(), { day: "numeric", month: "short" })}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
