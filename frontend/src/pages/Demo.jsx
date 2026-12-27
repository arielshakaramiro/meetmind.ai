import { useState } from "react";
import { Link } from "react-router-dom";
import Brand from "../components/Brand";
import LanguageToggle from "../components/LanguageToggle";
import ResultView from "../components/ResultView";
import { Alert, EmptyState, PageHeader } from "../components/ui";
import { demoResult, demoTranscript } from "../lib/demoResult";
import { tr, useLang } from "../lib/i18n";
import Credit from "../components/Credit";

/** Halaman untuk tamu. Semua dihitung di browser: tidak ada akun, permintaan ke server, atau panggilan AI. */
export default function Demo() {
  useLang();
  const [shown, setShown] = useState(false);

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-5 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Brand className="text-2xl" />
        <div className="flex items-center gap-3">
          <LanguageToggle />
          <Link to="/register" className="btn-primary">{tr("Sign up", "Daftar")}</Link>
        </div>
      </div>
      <PageHeader title={tr("Try MeetMind", "Coba MeetMind")} description={tr("A guest demo with a sample meeting. Nothing to sign up for.", "Demo tamu dengan rapat contoh. Tanpa perlu daftar.")} />
      <Alert tone="warn">{tr("This demo shows a result prepared in advance for the sample meeting. No AI model is called. Sign up to analyse your own transcript or recording.", "Demo ini menampilkan hasil yang sudah disiapkan untuk rapat contoh. Tidak ada model AI yang dipanggil. Daftar untuk menganalisis transkrip atau rekamanmu sendiri.")}</Alert>
      <div className="grid items-start gap-6 lg:grid-cols-5">
        <section className="card space-y-4 lg:col-span-2">
          <label htmlFor="sample" className="text-sm font-semibold">{tr("Sample transcript", "Transkrip contoh")}</label>
          <textarea id="sample" readOnly className="input h-64 resize-y font-mono text-xs leading-relaxed" value={demoTranscript()} />
          <button type="button" className="btn-primary w-full !py-3" onClick={() => setShown(true)}>{tr("Show the result", "Tampilkan hasilnya")}</button>
        </section>
        <div className="min-w-0 lg:col-span-3" aria-live="polite">
          {shown ? (
            <ResultView result={demoResult()} />
          ) : (
            <div className="card">
              <EmptyState title={tr("The result will appear here", "Hasil akan muncul di sini")}>
                {tr("Press Show the result to see the summary, decisions and action items.", "Tekan Tampilkan hasilnya untuk melihat ringkasan, keputusan, dan action items.")}
              </EmptyState>
            </div>
          )}
        </div>
      </div>
      <Credit className="pt-4" />
    </main>
  );
}
