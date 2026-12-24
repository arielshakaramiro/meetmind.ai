import { useRef, useState } from "react";
import ResultView from "../components/ResultView";
import useRecorder from "../components/useRecorder";
import { Alert, PageHeader } from "../components/ui";
import { api } from "../lib/api";

const SAMPLE = `Alex: Selamat pagi semua. Hari ini kita bahas kick-off project X.
Sarah: Baik, saya sudah siapkan timeline. Target launch akhir bulan ini.
Alex: Sarah, bisa handle design mockup?
Sarah: Siap, saya selesaikan design mockup sebelum Jumat.
David: Saya mulai setup backend. Estimasi selesai 3 hari.
Alex: Keputusannya kita pakai React untuk frontend dan Node.js untuk backend. David, konfirmasi hosting provider hari ini ya.
David: Noted, saya email hari ini.
Sarah: Setuju.`;

const today = () => new Date().toLocaleDateString("en-CA");

export default function MeetMind() {
  const fileInput = useRef(null);
  const [transcript, setTranscript] = useState("");
  const [meetingDate, setMeetingDate] = useState(today);
  const [analysis, setAnalysis] = useState(null);
  const [status, setStatus] = useState(""); // "", "upload", "analyze"
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const transcribe = async (file) => {
    setError("");
    setNotice("");
    setStatus("upload");
    const form = new FormData();
    form.append("file", file);
    try {
      const data = await api.post("/apps/meetmind/upload_audio", form);
      setTranscript(data.transcript);
      if (data.used_mock) setNotice("Mode demo: transkrip ini contoh, bukan isi rekamanmu.");
    } catch (err) {
      setError(err.message);
    } finally {
      setStatus("");
    }
  };

  const recorder = useRecorder(transcribe, setError);

  const analyze = async () => {
    setError("");
    setAnalysis(null);
    setStatus("analyze");
    try {
      const result = await api.post("/apps/meetmind", { transcript, meeting_date: meetingDate || null });
      setAnalysis({ result, transcript });
    } catch (err) {
      setError(err.message);
    } finally {
      setStatus("");
    }
  };

  const busy = Boolean(status);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader title="Analisis Rapat" description="Ubah transkrip atau rekaman jadi ringkasan, keputusan, dan action items." />
      <div className="grid gap-6 lg:grid-cols-5">
        <section className="card space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="transcript" className="text-sm font-semibold">Transkrip</label>
            <button type="button" className="text-xs text-brand-300 hover:underline" onClick={() => setTranscript(SAMPLE)}>Isi contoh</button>
          </div>
          <textarea id="transcript" className="input h-64 resize-y font-mono text-xs leading-relaxed" placeholder="Tempel transkrip di sini…" value={transcript} disabled={busy} onChange={(e) => setTranscript(e.target.value)} />
          <div className="flex gap-2">
            <button type="button" className={`${recorder.recording ? "btn-danger" : "btn-ghost"} flex-1`} disabled={busy} onClick={recorder.recording ? recorder.stop : recorder.start}>
              {recorder.recording ? `Stop (${recorder.time})` : "Rekam"}
            </button>
            <button type="button" className="btn-ghost flex-1" disabled={busy || recorder.recording} onClick={() => fileInput.current.click()}>Upload audio</button>
            <input ref={fileInput} type="file" accept=".mp3,.wav,.webm,.m4a,.mp4,.ogg" hidden onChange={(e) => {
              if (e.target.files[0]) transcribe(e.target.files[0]);
              e.target.value = "";
            }} />
          </div>
          <label className="block text-sm">
            <span className="mb-1 block text-slate-400">Tanggal rapat (untuk menghitung deadline)</span>
            <input type="date" className="input" value={meetingDate} onChange={(e) => setMeetingDate(e.target.value)} />
          </label>
          {status === "upload" && <p className="text-sm text-brand-300" role="status">Mentranskripsi rekaman…</p>}
          {notice && <Alert tone="warn">{notice}</Alert>}
          {error && <Alert>{error}</Alert>}
          <button type="button" className="btn-primary w-full" disabled={busy || recorder.recording || !transcript.trim()} onClick={analyze}>
            {status === "analyze" ? "Menganalisis…" : "Analisis rapat"}
          </button>
        </section>
        <div className="min-w-0 lg:col-span-3">
          {analysis ? (
            <ResultView key={analysis.result.record_id} {...analysis} />
          ) : (
            <p className="flex h-full min-h-64 items-center justify-center rounded-xl border border-dashed border-line p-6 text-center text-sm text-slate-400">
              Hasil analisis akan muncul di sini.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
