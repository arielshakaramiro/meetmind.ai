import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { getApp } from "../config/apps";

export default function History() {
  const [records, setRecords] = useState([]);
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() =>{
    api
      .get("/records?limit=50")
      .then(setRecords)
      .catch(() =>{})
      .finally(() =>setLoading(false));
  }, []);

  const open = async (id) =>{
    const d = await api.get(`/records/${id}`);
    setDetail(d);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Riwayat Analisis</h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">
          Semua hasil analisis yang pernah Anda jalankan.
        </p>
      </div>

      {loading ? (
        <p className="text-slate-400">Memuat...</p>
      ) : records.length === 0 ? (
        <div className="card text-center text-slate-500">
          Belum ada riwayat. Jalankan salah satu aplikasi AI dulu.
        </div>
      ) : (
        <div className="card divide-y divide-slate-100 dark:divide-slate-800 p-0">
          {records.map((r) =>{
            const app = getApp(r.app_slug);
            return (
              <button
                key={r.id}
                onClick={() =>open(r.id)}
                className="flex w-full items-center gap-3 px-5 py-3.5 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/50"
              >
                <div className={`flex h-10 w-10 flex-none items-center justify-center rounded-lg bg-gradient-to-br ${app?.accent || "from-slate-400 to-slate-500"} text-white`}>
                  {app ? <app.icon className="h-5 w-5"/>: ""}
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className="truncate text-sm font-medium">
                    {r.title || "Tanpa judul"}
                  </p>
                  <p className="text-xs text-slate-400">
                    {app?.name || r.app_slug} ·{""}
                    {new Date(r.created_at).toLocaleString("id-ID")}
                  </p>
                </div>
                <span className="text-slate-300">→</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Detail modal */}
      {detail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() =>setDetail(null)}
        >
          <div
            className="max-h-[80vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 dark:bg-slate-900"
            onClick={(e) =>e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold">{detail.title}</h3>
              <button
                onClick={() =>setDetail(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                
              </button>
            </div>
            <pre className="whitespace-pre-wrap rounded-lg bg-slate-50 p-4 text-xs dark:bg-slate-800">
              {JSON.stringify(detail.result, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
