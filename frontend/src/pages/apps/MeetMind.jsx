import { useState, useRef } from "react";
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from "recharts";
import { api, tokenStore } from "../../lib/api";
import { getApp } from "../../config/apps";

const SAMPLE = `Alex: Selamat pagi semua. Hari ini kita bahas kick-off project X.
Sarah: Baik, saya sudah siapkan timeline. Target launch akhir bulan ini.
Alex: Perfect. Sarah, bisa handle design mockup minggu depan?
Sarah: Siap, saya selesaikan design mockup sebelum Jumat.
David: Saya mulai setup backend infrastructure. Estimasi selesai 3 hari.
Alex: Oke, keputusannya kita pakai React untuk frontend dan Node.js untuk backend. David, confirm hosting provider hari ini ya.
David: Noted, saya email hari ini.
Alex: Kita schedule meeting review design Jumat jam 2 siang. All agreed?
Sarah, David: Agreed.`;

const priorityStyle = {
  tinggi: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
  sedang: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  rendah: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
};

const TABS = [
  { key: "summary", label: "Ringkasan" },
  { key: "decisions", label: "Keputusan" },
  { key: "actions", label: "Action Items" },
  { key: "stats", label: "Meeting Vibe" },
  { key: "chat", label: "Tanya Jawab" },
];

const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#0ea5e9", "#8b5cf6", "#ec4899"];

export default function MeetMind() {
  const app = getApp("meetmind");
  const fileInputRef = useRef(null);

  // States
  const [transcript, setTranscript] = useState("");
  const [result, setResult] = useState(null);
  const [tab, setTab] = useState("summary");

  // Loading states
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Chat Q&A
  const [threadId, setThreadId] = useState(null);
  const [chatHist, setChatHist] = useState([]);
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);

  // Recording States
  const [recording, setRecording] = useState(false);
  const [recordTime, setRecordTime] = useState(0);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: "audio/webm" });
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        await processAudioBlob(audioBlob);
      };

      mediaRecorderRef.current.start();
      setRecording(true);
      setRecordTime(0);
      timerRef.current = setInterval(() => setRecordTime((t) => t + 1), 1000);
    } catch (err) {
      setError("Gagal mengakses mikrofon. Pastikan Anda memberikan izin.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      // Matikan semua track (mic)
      mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
      setRecording(false);
      clearInterval(timerRef.current);
    }
  };

  const processAudioBlob = async (blob) => {
    setError("");
    setUploading(true);

    const formData = new FormData();
    formData.append("file", blob, "rekaman.webm");

    try {
      const res = await fetch("/api/apps/meetmind/upload_audio", {
        method: "POST",
        headers: { Authorization: `Bearer ${tokenStore.get()}` },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Gagal mentranskripsi rekaman.");

      setTranscript(data.transcript);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleUploadAudio = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setError("");
    setUploading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/apps/meetmind/upload_audio", {
        method: "POST",
        headers: { Authorization: `Bearer ${tokenStore.get()}` },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Gagal mentranskripsi audio.");

      setTranscript(data.transcript);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      e.target.value = null;
    }
  };

  const analyze = async () => {
    setError("");
    setResult(null);
    setBusy(true);
    setChatHist([]);
    setThreadId(null);
    try {
      const data = await api.post("/apps/meetmind", { transcript });
      setResult(data);
      setTab("summary");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const ask = async (e) => {
    e.preventDefault();
    if (!question.trim() || asking) return;

    const q = question.trim();
    setQuestion("");
    setChatHist((h) => [...h, { role: "user", text: q }, { role: "assistant", text: "", isStreaming: true }]);
    setAsking(true);

    try {
      const response = await fetch("/api/chat/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokenStore.get()}`,
        },
        body: JSON.stringify({
          thread_id: threadId,
          app_slug: "meetmind",
          context_data: JSON.stringify({ transcript_text: transcript }),
          question: q,
        }),
      });

      if (!response.ok) throw new Error("Gagal memulai stream.");

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let done = false;
      let textAcc = "";

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        if (value) {
          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split("\n\n");
          for (const line of lines) {
            if (line.startsWith("data: ")) {
              try {
                const data = JSON.parse(line.substring(6));
                if (data.event === "metadata") setThreadId(data.thread_id);
                if (data.event === "token") {
                  textAcc += data.text;
                  setChatHist((h) => {
                    const newH = [...h];
                    newH[newH.length - 1] = { ...newH[newH.length - 1], text: textAcc };
                    return newH;
                  });
                }
                if (data.event === "error") throw new Error(data.text);
              } catch (e) {
                // Ignore parse errors for incomplete chunks
              }
            }
          }
        }
      }

      setChatHist((h) => {
        const newH = [...h];
        newH[newH.length - 1] = { ...newH[newH.length - 1], isStreaming: false };
        return newH;
      });

    } catch (err) {
      setChatHist((h) => [
        ...h.slice(0, -1),
        { role: "assistant", text: `Error: ${err.message}`, isError: true },
      ]);
    } finally {
      setAsking(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className={`flex h-14 w-14 flex-none items-center justify-center rounded-2xl bg-gradient-to-br ${app.accent} text-white shadow`}>
          <app.icon className="w-7 h-7" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">{app.name}</h1>
          <p className="text-slate-500 dark:text-slate-400">{app.description}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Kiri: Input Transkrip */}
        <div className="space-y-4 lg:col-span-2">
          <div className="card space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold">Teks Transkrip Rapat</label>
              <button onClick={() => setTranscript(SAMPLE)} className="text-xs font-medium text-brand-600 hover:underline">
                Isi contoh teks
              </button>
            </div>

            <textarea
              className="input h-64 font-mono text-xs leading-relaxed resize-none"
              placeholder="Paste teks rapat di sini..."
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              disabled={uploading}
            />

            <div className="flex flex-col gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <label className="text-xs font-semibold text-slate-500">Audio / Rekaman Suara:</label>

              <div className="flex gap-2">
                {recording ? (
                  <button
                    onClick={stopRecording}
                    className="flex-1 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-rose-700 flex items-center justify-center gap-2 animate-pulse"
                  >
                    <span className="h-2 w-2 rounded-full bg-white"></span>
                    Stop Rekaman ({Math.floor(recordTime / 60)}:{(recordTime % 60).toString().padStart(2, "0")})
                  </button>
                ) : (
                  <button
                    onClick={startRecording}
                    disabled={uploading}
                    className="flex-1 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 flex items-center justify-center gap-2"
                  >
                    <span className="h-2 w-2 rounded-full bg-white"></span>
                    Mulai Rekam Live
                  </button>
                )}

                <input type="file" accept="audio/*,video/mp4" className="hidden" ref={fileInputRef} onChange={handleUploadAudio}/>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading || recording}
                  className="btn-ghost flex-1 py-2 shadow-sm text-xs"
                >
                  Upload File
                </button>
              </div>

              {uploading && (
                <p className="text-xs text-brand-600 dark:text-brand-400 font-medium text-center mt-1">
                  AI sedang menulis transkripsi rekaman...
                </p>
              )}
            </div>

            {error && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                {error}
              </p>
            )}

            <button onClick={analyze} disabled={busy || !transcript.trim()} className="btn-primary w-full mt-2">
              {busy ? "Menganalisis Rapat..." : "Analisis Rapat Ini"}
            </button>
          </div>
        </div>

        {/* Kanan: Hasil & Insight */}
        <div className="lg:col-span-3">
          {!result ? (
            <div className="flex h-full min-h-[300px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center dark:border-slate-800 dark:bg-slate-900/50">
              <app.icon className="mb-2 h-10 w-10 text-slate-400" />
              <p className="text-slate-500">Isi transkrip di sebelah kiri lalu klik Analisis.</p>
            </div>
          ) : (
            <div className="card p-0">
              {result.used_mock && (
                <div className="m-4 mb-0 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                  Menampilkan <b>data demo</b> (GEMINI_API_KEY kosong/kuota habis).
                </div>
              )}

              {/* Tabs */}
              <div className="flex flex-wrap border-b border-slate-200 px-2 pt-2 dark:border-slate-800">
                {TABS.map((t) => (
                  <button
                    key={t.key}
                    onClick={() => setTab(t.key)}
                    className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-medium transition ${
                      tab === t.key
                        ? "border-brand-600 text-brand-600"
                        : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="p-5 min-h-[400px]">
                {tab === "summary" && (
                  <ol className="space-y-3">
                    {result.summary?.length ? (
                      result.summary.map((s, i) => (
                        <li key={i} className="flex gap-3">
                          <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700 dark:bg-brand-900 dark:text-brand-200">
                            {i + 1}
                          </span>
                          <span className="pt-0.5 text-sm text-slate-700 dark:text-slate-200">{s}</span>
                        </li>
                      ))
                    ) : (
                      <p className="text-slate-400">Tidak ada ringkasan.</p>
                    )}
                  </ol>
                )}

                {tab === "decisions" && (
                  <div className="space-y-3">
                    {result.decisions?.length ? (
                      result.decisions.map((d, i) => (
                        <div key={i} className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
                          <p className="font-semibold text-sm">{d.text}</p>
                          {d.context && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Alasan: {d.context}</p>}
                        </div>
                      ))
                    ) : (
                      <p className="text-slate-400">Tidak ada keputusan terdeteksi.</p>
                    )}
                  </div>
                )}

                {tab === "actions" && (
                  <div className="overflow-x-auto">
                    {result.action_items?.length ? (
                      <table className="w-full text-sm">
                        <thead className="bg-slate-50 dark:bg-slate-800/50">
                          <tr>
                            <th className="px-3 py-2 font-medium text-left">Prio</th>
                            <th className="px-3 py-2 font-medium text-left">PIC</th>
                            <th className="px-3 py-2 font-medium text-left">Tugas</th>
                            <th className="px-3 py-2 font-medium text-left">Deadline</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {result.action_items.map((a, i) => (
                            <tr key={i}>
                              <td className="px-3 py-2.5">
                                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${priorityStyle[a.priority] || priorityStyle.sedang}`}>
                                  {a.priority}
                                </span>
                              </td>
                              <td className="px-3 py-2.5 font-semibold text-brand-600 dark:text-brand-400">{a.person}</td>
                              <td className="px-3 py-2.5">{a.task}</td>
                              <td className="px-3 py-2.5 text-slate-500 text-xs">{a.deadline || "-"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <p className="text-slate-400">Tidak ada action items.</p>
                    )}
                  </div>
                )}

                {/* TAB BARU: Meeting Vibe & Insight (Recharts) */}
                {tab === "stats" && (
                  <div className="space-y-6">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Vibe Rapat (Sentimen)</p>
                        <p className="mt-1 text-xl font-bold text-brand-600 dark:text-brand-400">{result.sentiment || "Netral"}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Estimasi Durasi</p>
                        <p className="mt-1 text-xl font-bold text-slate-700 dark:text-slate-200">{result.estimated_duration || "-"}</p>
                      </div>
                    </div>

                    <div>
                      <h3 className="mb-4 text-sm font-bold text-center">Porsi Keterlibatan Pembicara</h3>
                      {result.speaker_stats && result.speaker_stats.length > 0 ? (
                        <div className="h-64 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={result.speaker_stats}
                                dataKey="percentage"
                                nameKey="name"
                                cx="50%" cy="50%"
                                innerRadius={60} outerRadius={80}
                                label={({ name, percentage }) => `${name} (${percentage.toFixed(0)}%)`}
                              >
                                {result.speaker_stats.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                              </Pie>
                              <RechartsTooltip formatter={(val) => `${val.toFixed(1)}%`} />
                              <Legend />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                      ) : (
                        <p className="text-sm text-slate-400 text-center">Data pembicara tidak tersedia untuk transkrip ini.</p>
                      )}
                    </div>
                  </div>
                )}

                {/* TAB: Chat Q&A dengan Streaming (Gaya chat interaktif) */}
                {tab === "chat" && (
                  <div className="flex flex-col h-[400px]">
                    <div className="flex-1 overflow-y-auto space-y-4 pb-4">
                      {chatHist.length === 0 ? (
                        <div className="flex h-full items-center justify-center text-center">
                          <p className="text-sm text-slate-400">
                            Tanyakan apa saja seputar diskusi di rapat ini.<br/>
                            Contoh: "Berapa target budget yang disepakati?"
                          </p>
                        </div>
                      ) : (
                        chatHist.map((msg, i) => (
                          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                            <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                              msg.role === "user" ? "bg-brand-600 text-white" : msg.isError ? "bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300" : "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100"
                            } whitespace-pre-wrap`}>
                              {msg.text}
                            </div>
                          </div>
                        ))
                      )}
                      {asking && chatHist.length > 0 && chatHist[chatHist.length - 1].isStreaming && chatHist[chatHist.length - 1].text === "" && (
                        <div className="flex justify-start">
                          <div className="rounded-2xl bg-slate-100 px-4 py-2.5 text-sm text-slate-500 dark:bg-slate-800">
                            Mengetik...
                          </div>
                        </div>
                      )}
                    </div>

                    <form onSubmit={ask} className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <input
                        className="input flex-1"
                        placeholder="Tanyakan sesuatu..."
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        disabled={asking}
                      />
                      <button type="submit" className="btn-primary shrink-0" disabled={asking || !question.trim()}>
                        Kirim
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}