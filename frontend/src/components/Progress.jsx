import { useEffect, useRef, useState } from "react";
import Icon from "./icons";
import { tr } from "../lib/i18n";

const SPEAKER = /^\s*(?:\[[\d:]+\]\s*)?([^\W\d_][\w .'-]{0,39}?)\s*:\s/u;
// Hanya tahap yang benar-benar terjadi yang dicentang: server menjawab sekali di akhir,
// jadi bagian-bagian hasil ditampilkan sedang dikerjakan bersamaan.
const STEPS = [["Transcript sent", "Transkrip terkirim"], ["AI is reading and drafting the results", "AI membaca dan menyusun hasil"], ["Results on screen", "Hasil ditampilkan"]];
const OUTPUTS = [["Summary", "Ringkasan"], ["Decisions", "Keputusan"], ["Action items", "Action items"], ["Speakers", "Pembicara"]];

function useSeconds() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);
  return seconds;
}

export function AnalysisProgress({ transcript }) {
  const seconds = useSeconds();
  const stage = 1;
  const lines = transcript.split("\n").filter((l) => l.trim());
  const words = transcript.trim().split(/\s+/).length;
  const speakers = new Set(lines.map((l) => l.match(SPEAKER)?.[1]).filter(Boolean)).size;

  return (
    <section className="card enter space-y-5" aria-busy="true">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-semibold text-white">{tr("AI is analyzing the meeting", "AI sedang menganalisis rapat")}</h2>
        <p className="text-sm tabular-nums text-slate-400">
          {words} {tr("words", "kata")}{speakers > 0 && `, ${speakers} ${tr("speakers", "pembicara")}`}, {seconds} {tr("seconds", "detik")}
        </p>
      </div>
      <div className="relative h-44 overflow-hidden rounded-xl border border-white/[.07] bg-ink/80 p-4" aria-hidden="true">
        <div className="space-y-1.5 font-mono text-xs text-slate-500">
          {lines.slice(0, 8).map((line, i) => <p key={i} className="truncate">{line}</p>)}
        </div>
        <div className="scan pointer-events-none absolute inset-x-0 h-12 border-b border-brand-400 bg-gradient-to-b from-transparent to-brand-400/20" />
      </div>
      <ol className="space-y-2.5" role="status">
        {STEPS.map((label, i) => (
          <li key={label[0]} className={`flex items-center gap-3 text-sm ${i > stage ? "text-slate-500" : i === stage ? "text-white" : "text-slate-400"}`}>
            <span className={`flex h-5 w-5 items-center justify-center rounded-full border ${i < stage ? "border-brand-500 bg-brand-500 text-white" : i === stage ? "border-brand-400" : "border-white/10"}`}>
              {i < stage && <Icon name="check" className="h-3 w-3" />}
              {i === stage && <span className="dot text-brand-400" />}
            </span>
            {tr(...label)}
          </li>
        ))}
      </ol>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-hidden="true">
        {OUTPUTS.map((name, i) => (
          <div key={name[0]} className="space-y-2 rounded-xl border border-white/[.07] p-3">
            <p className="text-xs text-slate-400">{tr(...name)}</p>
            <span className="skeleton h-2 w-full" style={{ animationDelay: `${i * 0.2}s` }} />
            <span className="skeleton h-2 w-2/3" style={{ animationDelay: `${i * 0.2 + 0.1}s` }} />
          </div>
        ))}
      </div>
      {seconds >= 20 && <p className="enter text-sm text-slate-400">{tr("Long transcripts take more time. Keep this page open.", "Transkrip panjang butuh waktu lebih lama. Halaman ini jangan ditutup dulu.")}</p>}
    </section>
  );
}

export function UploadProgress({ percent }) {
  const sent = percent >= 100;
  return (
    <div className="enter space-y-2" role="status">
      <div className="flex justify-between text-sm">
        <span className="text-brand-300">{sent ? tr("Transcribing the recording…", "Mentranskripsi rekaman…") : tr("Uploading the recording…", "Mengunggah rekaman…")}</span>
        {!sent && <span className="tabular-nums text-slate-400">{percent}%</span>}
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full bg-brand-400 transition-all duration-200 ${sent ? "indeterminate w-1/3" : ""}`}
          style={sent ? undefined : { width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

// Batang suara mengikuti mikrofon yang sedang merekam.
export function Waveform({ stream }) {
  const box = useRef(null);
  useEffect(() => {
    if (!stream || !window.AudioContext) return undefined;
    const audio = new AudioContext();
    const analyser = audio.createAnalyser();
    analyser.fftSize = 128;
    audio.createMediaStreamSource(stream).connect(analyser);
    const data = new Uint8Array(analyser.frequencyBinCount);
    const bars = [...box.current.children];
    let frame;
    const draw = () => {
      analyser.getByteFrequencyData(data);
      bars.forEach((bar, i) => { bar.style.transform = `scaleY(${0.1 + (data[i] / 255) * 0.9})`; });
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(frame);
      audio.close();
    };
  }, [stream]);

  return (
    <div ref={box} className="enter flex h-10 items-center justify-center gap-1" aria-hidden="true">
      {Array.from({ length: 32 }, (_, i) => <span key={i} className="h-full w-1 rounded-full bg-rose-400" style={{ transform: "scaleY(.1)" }} />)}
    </div>
  );
}
