import { tr } from "../lib/i18n";

export default function Credit({ className = "" }) {
  return (
    <footer className={`text-center text-xs text-slate-400 ${className}`}>
      {tr("Built by", "Dibuat oleh")}{" "}
      <a href="https://github.com/arielshakaramiro" target="_blank" rel="noreferrer" className="font-semibold text-slate-200 underline-offset-4 hover:text-white hover:underline">
        arielshakaramiro
      </a>
    </footer>
  );
}
