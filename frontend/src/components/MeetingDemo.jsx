import { useEffect, useState } from "react";
import Icon from "./icons";
import { tr } from "../lib/i18n";

const PEOPLE = {
  Sarah: "bg-sky-400/20 text-sky-200",
  David: "bg-indigo-400/25 text-indigo-200",
  Alex: "bg-teal-400/20 text-teal-200",
};
const LINES = [
  ["00:12", "Alex", "We ship at the end of the month. Who takes design?", "Target rilis akhir bulan. Siapa pegang desain?"],
  ["00:19", "Sarah", "Me. The home page design will be done by Friday.", "Saya. Desain halaman utama selesai sebelum Jumat."],
  ["00:31", "David", "I will have the backend ready in three days.", "Backend saya siapkan dalam tiga hari."],
  ["00:44", "Alex", "Agreed, we use React for the frontend.", "Sepakat, frontend pakai React."],
];
// [muncul setelah baris ke-, jenis, [isi EN, ID], penanggung jawab, [tenggat EN, ID]]
const RESULTS = [
  [2, "task", ["Home page design", "Desain halaman utama"], "Sarah", ["Friday", "Jumat"]],
  [3, "task", ["Set up the backend", "Siapkan backend"], "David", ["3 days", "3 hari"]],
  [4, "decision", ["Use React for the frontend", "Frontend memakai React"], "Alex", ["Agreed", "Disepakati"]],
];
const LAST = LINES.length + 3; // beberapa ketukan diam sebelum diulang
const BARS = Array.from({ length: 56 }, (_, i) => 22 + Math.round(78 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.43))));

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Avatar({ name, className = "h-8 w-8 text-xs" }) {
  return <span className={`flex shrink-0 items-center justify-center rounded-full font-bold ${PEOPLE[name]} ${className}`}>{name[0]}</span>;
}

// Contoh yang berjalan sendiri: ucapan rapat berubah menjadi tugas dan keputusan.
export default function MeetingDemo() {
  const [step, setStep] = useState(() => (reducedMotion() ? LAST : 1));
  const [paused, setPaused] = useState(reducedMotion);

  useEffect(() => {
    if (paused) return undefined;
    const id = setInterval(() => setStep((s) => (s >= LAST ? 1 : s + 1)), 1500);
    return () => clearInterval(id);
  }, [paused]);

  const spoken = Math.min(step, LINES.length);

  return (
    <figure className="overflow-hidden rounded-2xl border border-white/10 bg-[#081120]/80 shadow-2xl shadow-black/60 backdrop-blur">
      <figcaption className="flex items-center gap-4 border-b border-white/[.07] px-5 py-3.5">
        <button type="button" className="btn-ghost !rounded-full !p-2" aria-label={paused ? tr("Play example", "Putar contoh") : tr("Pause example", "Jeda contoh")} onClick={() => setPaused(!paused)}>
          <Icon name={paused ? "play" : "pause"} />
        </button>
        <div className="flex h-8 flex-1 items-center gap-[3px]" aria-hidden="true">
          {BARS.map((height, i) => (
            <span key={i} className={`flex-1 rounded-full transition-colors duration-500 ${i < (spoken / LINES.length) * BARS.length ? "bg-brand-400" : "bg-white/10"}`} style={{ height: `${height}%` }} />
          ))}
        </div>
        <span className="text-xs text-slate-400">{tr("Example meeting", "Contoh rapat")}</span>
      </figcaption>

      <ol className="space-y-2.5 px-5 py-3.5">
        {LINES.map(([time, name, english, indonesian], i) => (
          <li key={time} className={`flex items-start gap-3 transition-all duration-500 ${i < spoken ? "" : "opacity-30"}`}>
            <Avatar name={name} />
            <div className="min-w-0">
              <p className="text-xs text-slate-500">
                <span className="font-semibold text-slate-200">{name}</span> <span className="tabular-nums">{time}</span>
              </p>
              <p className="text-sm text-slate-300">{tr(english, indonesian)}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="min-h-[13.5rem] border-t border-white/[.07] bg-white/[.02] px-5 py-4">
        <p className="mb-3 text-xs font-semibold text-slate-400">{tr("MeetMind results", "Hasil MeetMind")}</p>
        <ul className="space-y-2">
          {RESULTS.map(([after, kind, title, name, due]) => step < after ? (
            <li key={name} aria-hidden="true" className="flex h-[3.875rem] items-center gap-3 rounded-xl border border-dashed border-white/10 px-3.5">
              <span className="h-5 w-5 shrink-0 rounded-full border border-white/15" />
              <span className="flex-1 space-y-2">
                <span className="block h-2 w-1/2 rounded-full bg-white/10" />
                <span className="block h-2 w-1/4 rounded-full bg-white/[.06]" />
              </span>
            </li>
          ) : (
            <li key={name} className="enter flex h-[3.875rem] items-center gap-3 rounded-xl border border-white/[.07] bg-panel px-3.5 py-2.5">
              <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${kind === "task" ? "bg-brand-500/25 text-brand-200" : "bg-emerald-400/20 text-emerald-200"}`}>
                <Icon name="check" className="h-3 w-3" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-white">{tr(...title)}</span>
                <span className="text-xs text-slate-400">{kind === "task" ? tr("Task", "Tugas") : tr("Decision", "Keputusan")}, {tr(...due)}</span>
              </span>
              <Avatar name={name} className="h-6 w-6 text-[10px]" />
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}
