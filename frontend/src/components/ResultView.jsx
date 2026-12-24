import { useState } from "react";
import ActionItems from "./ActionItems";
import Chat from "./Chat";
import { Alert, Tabs } from "./ui";
import { tr } from "../lib/i18n";

const empty = (text) => <p className="text-sm text-slate-400">{text}</p>;

function Summary({ result }) {
  return (
    <div className="space-y-4">
      <ol className="stagger space-y-3">
        {result.summary?.map((point, i) => (
          <li key={i} className="flex gap-3 text-sm text-slate-100">
            <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-brand-500/20 text-xs font-bold text-brand-200">{i + 1}</span>
            <span className="pt-0.5">{point}</span>
          </li>
        ))}
      </ol>
      {result.topics?.length > 0 && (
        <ul className="stagger flex flex-wrap gap-2 border-t border-white/[.07] pt-4">
          {result.topics.map((t, i) => (
            <li key={i} className="rounded-full bg-white/5 px-3 py-1 text-xs text-slate-300">{t}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Decisions({ items }) {
  if (!items?.length) return empty(tr("No decisions found.", "Tidak ada keputusan terdeteksi."));
  return (
    <ul className="stagger space-y-3">
      {items.map((d, i) => (
        <li key={i} className="rounded-xl border border-white/[.07] bg-white/[.03] p-4 transition hover:border-brand-400/40">
          <p className="text-sm font-semibold text-slate-100">{d.text}</p>
          {d.context && <p className="mt-1 text-xs text-slate-400">{d.context}</p>}
        </li>
      ))}
    </ul>
  );
}

function Speakers({ result }) {
  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-400">
        {tr("Meeting mood", "Suasana rapat")}: <span className="font-semibold text-white">{result.sentiment || tr("Neutral", "Netral")}</span>
      </p>
      {!result.speaker_stats?.length
        ? empty(tr("Talk share needs speaker labels, for example “Sarah: …”.", "Porsi bicara butuh label pembicara, misalnya “Sarah: …”."))
        : result.speaker_stats.map((s) => (
            <div key={s.name}>
              <div className="mb-1 flex justify-between text-sm">
                <span className="text-slate-100">{s.name}</span>
                <span className="text-slate-400">{s.word_count} {tr("words", "kata")} · {s.percentage}%</span>
              </div>
              <div className="h-2 rounded-full bg-white/10">
                <div className="grow-x h-2 rounded-full bg-brand-400" style={{ width: `${s.percentage}%` }} />
              </div>
            </div>
          ))}
    </div>
  );
}

// `transcript` hanya ada untuk analisis yang baru dibuat; riwayat tidak menampilkan chat.
export default function ResultView({ result, transcript }) {
  const [tab, setTab] = useState("summary");
  const tabs = [["summary", tr("Summary", "Ringkasan")], ["decisions", tr("Decisions", "Keputusan")], ["actions", "Action Items"], ["speakers", tr("Speakers", "Pembicara")]];
  if (transcript) tabs.push(["chat", tr("Q&A", "Tanya Jawab")]);

  return (
    <section className="card enter !p-0">
      {result.used_mock && (
        <div className="p-4 pb-0">
          <Alert tone="warn">{tr("Demo mode: the summary, decisions, and action items below are only samples.", "Mode demo: ringkasan, keputusan, dan action items di bawah ini hanya contoh.")}</Alert>
        </div>
      )}
      <Tabs label={tr("Analysis results", "Hasil analisis")} tabs={tabs} active={tab} onChange={setTab} />
      <div className="p-5">
        <div key={tab} className="enter">
          {tab === "summary" && <Summary result={result} />}
          {tab === "decisions" && <Decisions items={result.decisions} />}
          {tab === "actions" && <ActionItems items={result.action_items} />}
          {tab === "speakers" && <Speakers result={result} />}
        </div>
        {transcript && (
          <div hidden={tab !== "chat"}>
            <Chat transcript={transcript} />
          </div>
        )}
      </div>
    </section>
  );
}
