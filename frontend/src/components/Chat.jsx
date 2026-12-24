import { useEffect, useRef, useState } from "react";
import Icon from "./icons";
import { api } from "../lib/api";
import { readEvents } from "../lib/sse";
import { tr } from "../lib/i18n";

export default function Chat({ transcript }) {
  const [threadId, setThreadId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const log = useRef(null);

  useEffect(() => {
    log.current.scrollTop = log.current.scrollHeight;
  }, [messages]);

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
      <div ref={log} className="flex-1 space-y-3 overflow-y-auto pb-3" aria-live="polite">
        {!messages.length && (
          <p className="pt-24 text-center text-sm text-slate-400">
            {tr("Ask about the meeting, for example “Who owns the backend?”", "Tanyakan isi rapat, misalnya “Siapa yang pegang backend?”")}
          </p>
        )}
        {messages.map((m, i) => (
          <p
            key={i}
            className={`enter w-fit max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2 text-sm ${
              m.role === "user" ? "ml-auto bg-brand-600 text-white" : m.error ? "bg-rose-500/15 text-rose-200" : "bg-white/5 text-slate-100"
            }`}
          >
            {m.text || (
              <span className="flex gap-1 py-1.5 text-slate-400" aria-label={tr("Typing", "Mengetik")}>
                <span className="dot" />
                <span className="dot" style={{ animationDelay: ".15s" }} />
                <span className="dot" style={{ animationDelay: ".3s" }} />
              </span>
            )}
          </p>
        ))}
      </div>
      <form onSubmit={ask} className="flex gap-2 border-t border-white/[.07] pt-3">
        <input className="input flex-1" aria-label={tr("Question", "Pertanyaan")} placeholder={tr("Ask something…", "Tanyakan sesuatu…")} value={question} maxLength={2000} onChange={(e) => setQuestion(e.target.value)} />
        <button className="btn-primary" disabled={asking || !question.trim()}><Icon name="send" />{tr("Send", "Kirim")}</button>
      </form>
    </div>
  );
}
