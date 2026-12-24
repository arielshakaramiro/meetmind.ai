import { setLang, tr, useLang } from "../lib/i18n";

const OPTIONS = [["en", "English"], ["id", "Bahasa Indonesia"]];

export default function LanguageToggle() {
  const lang = useLang();
  return (
    <div role="group" aria-label={tr("Language", "Bahasa")} className="flex shrink-0 rounded-lg border border-white/10 bg-white/[.04] p-0.5 text-xs font-semibold">
      {OPTIONS.map(([code, name]) => (
        <button
          key={code}
          type="button"
          lang={code}
          title={name}
          aria-label={name}
          aria-pressed={lang === code}
          onClick={() => setLang(code)}
          className={`rounded-md px-2.5 py-1.5 transition ${lang === code ? "bg-brand-500 text-white" : "text-slate-400 hover:text-white"}`}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
