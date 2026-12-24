import { useState } from "react";
import { api } from "../lib/api";
import { readEvents } from "../lib/sse";

export default function Chat({ transcript }) {
  const [threadId, setThreadId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);

  const updateReply = (change) =>
    setMessages((list) => [...list.slice(0, -1), { ...list.at(-1), ...change(list.at(-1)) }]);

  const ask = async (event) => {
    event.preventDefault();
    const text = question.trim();
    if (!text || asking) return;
    setQuestion("");
    setAsking(true);
    setMessages((list) => [...list, { role: "user", text }, { role: "assistant", text: "" }]);
    try {
      const res = await api.stream("/chat/ask", { thread_id: threadId, transcript, question: text });
      await readEvents(res.body, (e) => {
        if (e.event === "metadata") setThreadId(e.thread_id);
        if (e.event === "token") updateReply((last) => ({ text: last.text + e.text }));
        if (e.event === "error") updateReply(() => ({ text: e.text, error: true }));
      });
    } catch (err) {
      updateReply(() => ({ text: err.message, error: true }));
    } finally {
      setAsking(false);
    }
  };

  return (
    <div className="flex h-96 flex-col">
      <div className="flex-1 space-y-3 overflow-y-auto pb-3" aria-live="polite">
        {!messages.length && (
          <p className="pt-24 text-center text-sm text-slate-400">
            Tanyakan isi rapat, misalnya “Siapa yang pegang backend?”
          </p>
        )}
        {messages.map((m, i) => (
          <p
            key={i}
            className={`w-fit max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2 text-sm ${
              m.role === "user" ? "ml-auto bg-brand-600 text-white" : m.error ? "bg-rose-500/15 text-rose-200" : "bg-white/5 text-slate-100"
            }`}
          >
            {m.text || "Mengetik…"}
          </p>
        ))}
      </div>
      <form onSubmit={ask} className="flex gap-2 border-t border-line pt-3">
        <input className="input flex-1" aria-label="Pertanyaan" placeholder="Tanyakan sesuatu…" value={question} maxLength={2000} onChange={(e) => setQuestion(e.target.value)} />
        <button className="btn-primary" disabled={asking || !question.trim()}>Kirim</button>
      </form>
    </div>
  );
}
