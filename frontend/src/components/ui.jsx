export function PageHeader({ title, description }) {
  return (
    <header>
      <h1 className="font-display text-2xl font-bold uppercase tracking-wide text-white">{title}</h1>
      {description && <p className="mt-1 text-sm text-slate-400">{description}</p>}
    </header>
  );
}

export function Alert({ tone = "error", children }) {
  const tones = {
    error: "border-rose-500/30 bg-rose-500/10 text-rose-200",
    warn: "border-amber-500/30 bg-amber-500/10 text-amber-200",
  };
  return (
    <p role="alert" className={`rounded-lg border px-3 py-2 text-sm ${tones[tone]}`}>
      {children}
    </p>
  );
}

export function Tabs({ tabs, active, onChange, label }) {
  return (
    <div role="tablist" aria-label={label} className="flex overflow-x-auto border-b border-line">
      {tabs.map(([key, text]) => (
        <button
          key={key}
          type="button"
          role="tab"
          aria-selected={active === key}
          onClick={() => onChange(key)}
          className={`-mb-px whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium ${
            active === key ? "border-brand-400 text-white" : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}
