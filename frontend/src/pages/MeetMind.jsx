import { useRef, useState } from "react";
import Icon from "../components/icons";
import { AnalysisProgress, UploadProgress, Waveform } from "../components/Progress";
import ResultView from "../components/ResultView";
import useRecorder from "../components/useRecorder";
import { Alert, EmptyState, PageHeader } from "../components/ui";
import { api } from "../lib/api";
import { tr } from "../lib/i18n";

const SAMPLE_EN = `Alex: Good morning everyone. Today we are kicking off project X.
Sarah: Great, I have the timeline ready. We are targeting a launch at the end of this month.
Alex: Sarah, can you handle the design mockup?
Sarah: Sure, I will finish the design mockup before Friday.
David: I will start on the backend setup. It should take about 3 days.
Alex: So we decided to use React for the frontend and Node.js for the backend. David, please confirm the hosting provider today.
David: Noted, I will email them today.
Sarah: Agreed.`;

const SAMPLE_ID = `Alex: Selamat pagi semua. Hari ini kita bahas kick-off project X.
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
  const [percent, setPercent] = useState(0);
  const [dragging, setDragging] = useState(false);
  const output = useRef(null);

  const transcribe = async (file) => {
    setError("");
    setNotice("");
    setStatus("upload");
    setPercent(0);
    const form = new FormData();
    form.append("file", file);
    try {
      const data = await api.upload("/apps/meetmind/upload_audio", form, setPercent);
      setTranscript(data.transcript);
      if (data.used_mock) setNotice(tr("Demo mode: this transcript is a sample, not what is in your recording.", "Mode demo: transkrip ini contoh, bukan isi rekamanmu."));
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
    // Di layar sempit panel hasil ada di bawah form.
    requestAnimationFrame(() => output.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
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
  const words = transcript.trim() ? transcript.trim().split(/\s+/).length : 0;

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (!busy && !recorder.recording && e.dataTransfer.files[0]) transcribe(e.dataTransfer.files[0]);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader title={tr("Analyze meeting", "Analisis Rapat")} description={tr("Turn a transcript or recording into a summary, decisions, and action items.", "Ubah transkrip atau rekaman jadi ringkasan, keputusan, dan action items.")} />
      <div className="grid items-start gap-6 lg:grid-cols-5">
        <section
          className={`card space-y-4 transition lg:col-span-2 ${dragging ? "!border-brand-400 !bg-brand-500/10" : ""}`}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget) && setDragging(false)}
          onDrop={onDrop}
        >
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="transcript" className="text-sm font-semibold">{tr("Transcript", "Transkrip")}</label>
            <button type="button" className="text-xs font-semibold text-brand-300 transition hover:text-brand-200" onClick={() => setTranscript(tr(SAMPLE_EN, SAMPLE_ID))}>{tr("Use sample", "Isi contoh")}</button>
          </div>
          <div>
            <textarea id="transcript" className="input h-64 resize-y font-mono text-xs leading-relaxed" placeholder={tr("Paste a transcript, or drop an audio file here", "Tempel transkrip, atau seret file audio ke sini")} value={transcript} disabled={busy} onChange={(e) => setTranscript(e.target.value)} />
            <p className="mt-1 text-right text-xs tabular-nums text-slate-500">{words} {tr("words", "kata")}</p>
          </div>
          {recorder.recording && <Waveform stream={recorder.stream} />}
          <div className="flex gap-2">
            <button type="button" className={`${recorder.recording ? "btn-danger" : "btn-ghost"} flex-1`} disabled={busy} onClick={recorder.recording ? recorder.stop : recorder.start}>
              <Icon name={recorder.recording ? "stop" : "mic"} />
              {recorder.recording ? `Stop (${recorder.time})` : tr("Record", "Rekam")}
            </button>
            <button type="button" className="btn-ghost flex-1" disabled={busy || recorder.recording} onClick={() => fileInput.current.click()}>
              <Icon name="upload" />
              {tr("Upload audio", "Upload audio")}
            </button>
            <input ref={fileInput} type="file" accept=".mp3,.wav,.webm,.m4a,.mp4,.ogg" hidden onChange={(e) => {
              if (e.target.files[0]) transcribe(e.target.files[0]);
              e.target.value = "";
            }} />
          </div>
          {status === "upload" && <UploadProgress percent={percent} />}
          <label className="block text-sm">
            <span className="mb-1.5 block text-slate-400">{tr("Meeting date (used to work out deadlines)", "Tanggal rapat (untuk menghitung deadline)")}</span>
            <input type="date" className="input" value={meetingDate} onChange={(e) => setMeetingDate(e.target.value)} />
          </label>
          {notice && <Alert tone="warn">{notice}</Alert>}
          {error && <Alert>{error}</Alert>}
          <button type="button" className="btn-primary w-full !py-3" disabled={busy || recorder.recording || !transcript.trim()} onClick={analyze}>
            {status === "analyze" ? tr("Analyzing…", "Menganalisis…") : tr("Analyze meeting", "Analisis rapat")}
          </button>
        </section>
        <div ref={output} className="min-w-0 lg:col-span-3">
          {status === "analyze" ? (
            <AnalysisProgress transcript={transcript} />
          ) : analysis ? (
            <ResultView key={analysis.result.record_id} {...analysis} />
          ) : (
            <div className="card">
              <EmptyState title={tr("Your analysis will appear here", "Hasil analisis akan muncul di sini")}>
                {tr("Paste a transcript, record, or upload audio. Then press Analyze meeting.", "Tempel transkrip, rekam, atau upload audio. Lalu tekan Analisis rapat.")}
              </EmptyState>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
