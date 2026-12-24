import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ResultView from "../components/ResultView";
import { Alert, PageHeader } from "../components/ui";
import { api } from "../lib/api";

export default function History() {
  const [records, setRecords] = useState(null);
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState("");
  const [params, setParams] = useSearchParams();
  const selected = params.get("id");

  useEffect(() => {
    api.get("/records?limit=50").then(setRecords).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    setDetail(null);
    if (selected) api.get(`/records/${encodeURIComponent(selected)}`).then(setDetail).catch((e) => setError(e.message));
  }, [selected]);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title="Riwayat" description="Semua analisis yang pernah kamu jalankan." />
      {error && <Alert>{error}</Alert>}
      {selected ? (
        <>
          <button type="button" className="btn-ghost" onClick={() => setParams({})}>← Kembali</button>
          {detail && (
            <>
              <h2 className="break-words text-lg font-semibold text-white">{detail.title}</h2>
              {detail.result && <ResultView result={detail.result} />}
            </>
          )}
        </>
      ) : records?.length === 0 ? (
        <p className="card text-center text-sm text-slate-400">Belum ada riwayat.</p>
      ) : (
        <ul className="card divide-y divide-line !p-0">
          {records?.map((r) => (
            <li key={r.id}>
              <button type="button" className="block w-full px-5 py-3 text-left hover:bg-white/5" onClick={() => setParams({ id: r.id })}>
                <span className="block truncate text-sm font-medium text-slate-100">{r.title || "Tanpa judul"}</span>
                <span className="text-xs text-slate-400">{new Date(r.created_at).toLocaleString("id-ID")}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
