import { useState } from "react";
import { download, googleCalendarUrl, toCsv, toIcs, toSlack } from "../lib/export";

const PRIORITY = {
  tinggi: "bg-rose-500/15 text-rose-300",
  sedang: "bg-amber-500/15 text-amber-300",
  rendah: "bg-emerald-500/15 text-emerald-300",
};

export default function ActionItems({ items }) {
  const [copied, setCopied] = useState("");
  if (!items?.length) return <p className="text-sm text-slate-400">Tidak ada action items.</p>;
  const dated = items.filter((a) => a.due_date).length;

  const copy = () =>
    navigator.clipboard
      .writeText(toSlack(items))
      .then(() => setCopied("Tersalin"))
      .catch(() => setCopied("Gagal menyalin"));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn-ghost" onClick={copy}>{copied || "Salin untuk Slack"}</button>
        <button type="button" className="btn-ghost" onClick={() => download("action-items.csv", `\uFEFF${toCsv(items)}`, "text/csv")}>
          Unduh CSV
        </button>
        <button type="button" className="btn-ghost" disabled={!dated} onClick={() => download("action-items.ics", toIcs(items), "text/calendar")}>
          Unduh kalender ({dated})
        </button>
      </div>
      <ul className="divide-y divide-line">
        {items.map((a, i) => (
          <li key={i} className="flex flex-wrap items-start gap-x-3 gap-y-1 py-3 text-sm">
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${PRIORITY[a.priority] || PRIORITY.sedang}`}>
              {a.priority}
            </span>
            <div className="min-w-0 flex-1 basis-48">
              <p className="text-slate-100">{a.task}</p>
              <p className="text-xs text-slate-400">
                {a.person}
                {a.deadline && ` · ${a.deadline}`}
                {a.due_date && ` · ${a.due_date}`}
              </p>
            </div>
            {a.due_date && (
              <a className="text-xs text-brand-300 hover:underline" href={googleCalendarUrl(a)} target="_blank" rel="noreferrer">
                Google Calendar
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
