import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { locale, tr } from "../lib/i18n";

export function PageHeader({ title, description, children }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl font-bold text-white">{title}</h1>
        {description && <p className="mt-1 max-w-xl text-sm text-slate-400">{description}</p>}
      </div>
      {children}
    </header>
  );
}

export function Alert({ tone = "error", children }) {
  const tones = {
    error: "border-rose-500/30 bg-rose-500/10 text-rose-200",
    warn: "border-amber-500/30 bg-amber-500/10 text-amber-200",
  };
  return (
    <p role="alert" className={`enter rounded-[10px] border px-3.5 py-2.5 text-sm ${tones[tone]}`}>
      {children}
    </p>
  );
}

// Indikator aktif meluncur mengikuti tab yang dipilih; panah kiri/kanan berpindah tab.
export function Tabs({ tabs, active, onChange, label }) {
  const list = useRef(null);
  const [bar, setBar] = useState({ left: 0, width: 0 });
  const labels = tabs.map(([, text]) => text).join("|");

  useLayoutEffect(() => {
    const measure = () => {
      const el = list.current.querySelector('[aria-selected="true"]');
      if (el) setBar({ left: el.offsetLeft, width: el.offsetWidth });
    };
    measure();
    document.fonts?.ready.then(() => list.current && measure());
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [active, labels]);

  const onKeyDown = (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const index = tabs.findIndex(([key]) => key === active);
    const next = (index + step + tabs.length) % tabs.length;
    onChange(tabs[next][0]);
    list.current.querySelectorAll('[role="tab"]')[next].focus();
  };

  return (
    <div ref={list} role="tablist" aria-label={label} onKeyDown={onKeyDown} className="relative flex overflow-x-auto border-b border-white/[.07]">
      {tabs.map(([key, text]) => (
        <button
          key={key}
          type="button"
          role="tab"
          aria-selected={active === key}
          tabIndex={active === key ? 0 : -1}
          onClick={() => onChange(key)}
          className={`whitespace-nowrap px-4 py-3.5 text-sm font-medium transition ${active === key ? "text-white" : "text-slate-400 hover:text-slate-200"}`}
        >
          {text}
        </button>
      ))}
      <span aria-hidden="true" className="absolute bottom-0 h-0.5 rounded-full bg-brand-400 transition-all duration-300" style={bar} />
    </div>
  );
}

export function CountUp({ value }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(value);
      return undefined;
    }
    let frame;
    let start;
    const tick = (now) => {
      start ??= now;
      const t = Math.min(1, (now - start) / 700);
      setShown(Math.round(value * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return shown.toLocaleString(locale());
}

export function EmptyState({ title, children }) {
  return (
    <div className="enter flex flex-col items-center gap-2 px-6 py-12 text-center">
      <p className="font-semibold text-slate-100">{title}</p>
      <div className="max-w-sm text-sm text-slate-400">{children}</div>
    </div>
  );
}

export function Skeleton({ rows = 3 }) {
  return (
    <div className="space-y-3 p-5" role="status" aria-label={tr("Loading", "Memuat")}>
      {Array.from({ length: rows }, (_, i) => (
        <span key={i} className="skeleton h-4" style={{ width: `${92 - (i % 3) * 18}%` }} />
      ))}
    </div>
  );
}
