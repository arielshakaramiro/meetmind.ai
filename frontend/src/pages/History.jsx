import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Icon from "../components/icons";
import ResultView from "../components/ResultView";
import { Alert, EmptyState, PageHeader, Skeleton } from "../components/ui";
import { api } from "../lib/api";
import { locale, tr } from "../lib/i18n";

export default function History() {
  const [records, setRecords] = useState(null);
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [params, setParams] = useSearchParams();
  const selected = params.get("id");

  useEffect(() => {
    api.get("/records?limit=50").then(setRecords).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    setDetail(null);
    if (selected) api.get(`/records/${encodeURIComponent(selected)}`).then(setDetail).catch((e) => setError(e.message));
  }, [selected]);

  const found = records?.filter((r) => (r.title || "").toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title={tr("History", "Riwayat")} description={tr("Every analysis you have run.", "Semua analisis yang pernah kamu jalankan.")} />
      {error && <Alert>{error}</Alert>}
      {selected ? (
        <>
          <button type="button" className="btn-ghost" onClick={() => setParams({})}><Icon name="back" />{tr("Back", "Kembali")}</button>
          {!detail && !error && <div className="card !p-0"><Skeleton rows={6} /></div>}
          {detail && (
            <>
              <h2 className="enter break-words text-lg font-semibold text-white">{detail.title}</h2>
              {detail.result && <ResultView result={detail.result} />}
            </>
          )}
        </>
      ) : (
        <>
          {records?.length > 0 && (
            <label className="relative block">
              <span className="sr-only">{tr("Search analysis titles", "Cari judul analisis")}</span>
              <Icon name="search" className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input className="input !pl-10" placeholder={tr("Search analysis titles", "Cari judul analisis")} value={query} onChange={(e) => setQuery(e.target.value)} />
            </label>
          )}
          <div className="card !p-0">
            {!records && !error && <Skeleton rows={5} />}
            {records?.length === 0 && <EmptyState title={tr("No history yet", "Belum ada riwayat")}>{tr("Run your first analysis from the Analyze meeting menu.", "Jalankan analisis pertamamu dari menu Analisis Rapat.")}</EmptyState>}
            {records?.length > 0 && found.length === 0 && <EmptyState title={tr("No matching titles", "Tidak ada judul yang cocok")}>{tr("Try another keyword.", "Coba kata kunci lain.")}</EmptyState>}
            <ul className="stagger divide-y divide-white/[.05]">
              {found?.map((r) => (
                <li key={r.id}>
                  <button type="button" className="row-link !block" onClick={() => setParams({ id: r.id })}>
                    <span className="block truncate font-medium text-slate-100">{r.title || tr("Untitled", "Tanpa judul")}</span>
                    <span className="text-xs text-slate-400">{new Date(r.created_at).toLocaleString(locale(), { dateStyle: "medium", timeStyle: "short" })}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
