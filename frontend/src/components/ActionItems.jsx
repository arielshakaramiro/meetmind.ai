import { useState } from "react";
import Icon from "./icons";
import { download, googleCalendarUrl, priorityLabel, toCsv, toIcs, toSlack } from "../lib/export";
import { tr } from "../lib/i18n";

const PRIORITY = {
  tinggi: "bg-rose-500/15 text-rose-300",
  sedang: "bg-amber-500/15 text-amber-300",
  rendah: "bg-emerald-500/15 text-emerald-300",
};

export default function ActionItems({ items }) {
  const [copied, setCopied] = useState(""); // "", "ok", "fail"
  if (!items?.length) return <p className="text-sm text-slate-400">{tr("No action items.", "Tidak ada action items.")}</p>;
  const dated = items.filter((a) => a.due_date).length;

  const copy = () =>
    navigator.clipboard
      .writeText(toSlack(items))
      .then(() => setCopied("ok"))
      .catch(() => setCopied("fail"))
      .finally(() => setTimeout(() => setCopied(""), 2000));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn-ghost" onClick={copy}><Icon name={copied === "ok" ? "check" : "copy"} />
          {copied === "ok" ? tr("Copied", "Tersalin") : copied === "fail" ? tr("Copy failed", "Gagal menyalin") : tr("Copy for Slack", "Salin untuk Slack")}</button>
        <button type="button" className="btn-ghost" onClick={() => download("action-items.csv", `\uFEFF${toCsv(items)}`, "text/csv")}>
          <Icon name="download" />
          {tr("Download CSV", "Unduh CSV")}
        </button>
        <button type="button" className="btn-ghost" disabled={!dated} onClick={() => download("action-items.ics", toIcs(items), "text/calendar")}>
          <Icon name="calendar" />
          {tr("Download calendar", "Unduh kalender")} ({dated})
        </button>
      </div>
      <ul className="stagger divide-y divide-white/[.07]">
        {items.map((a, i) => (
          <li key={i} className="-mx-2 flex flex-wrap items-start gap-x-3 gap-y-1 rounded-lg px-2 py-3 text-sm transition hover:bg-white/[.03]">
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${PRIORITY[a.priority] || PRIORITY.sedang}`}>
              {priorityLabel(a.priority)}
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
