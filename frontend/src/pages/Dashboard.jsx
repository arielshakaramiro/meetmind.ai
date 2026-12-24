import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "../components/ui";
import { api } from "../lib/api";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    api.get("/admin/stats").then(setStats).catch(() => {});
    api.get("/records?limit=5").then(setRecent).catch(() => {});
  }, []);

  const cards = [["Analisis", stats?.total_records], ["Pengguna", stats?.total_users], ["Log aktivitas", stats?.total_events]]
    .filter(([, value], i) => i === 0 || value !== undefined);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <PageHeader title="Dashboard" description="Ringkasan pemakaian MeetMind." />
        <Link to="/meetmind" className="btn-primary">Analisis rapat baru</Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map(([label, value]) => (
          <div key={label} className="card">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-400">{label}</p>
            <p className="mt-1 font-mono text-4xl text-white">{value ?? "—"}</p>
          </div>
        ))}
      </div>
      <section className="card !p-0">
        <h2 className="border-b border-line px-5 py-3 text-sm font-semibold">Analisis terbaru</h2>
        {!recent.length && <p className="px-5 py-6 text-sm text-slate-400">Belum ada analisis.</p>}
        {recent.map((r) => (
          <Link key={r.id} to={`/history?id=${r.id}`} className="flex gap-3 px-5 py-3 text-sm hover:bg-white/5">
            <span className="min-w-0 flex-1 truncate text-slate-100">{r.title}</span>
            <span className="text-slate-400">{new Date(r.created_at).toLocaleDateString("id-ID")}</span>
          </Link>
        ))}
      </section>
    </div>
  );
}
