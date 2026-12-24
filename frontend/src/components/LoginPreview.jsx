const LINES = [
  ["Sarah", "Desain halaman utama saya selesaikan sebelum Jumat."],
  ["David", "Backend saya siapkan dalam tiga hari."],
];
const TASKS = [
  ["Desain halaman utama", "Sarah, sampai Jumat"],
  ["Siapkan backend", "David, dalam tiga hari"],
];

// Contoh singkat apa yang dikerjakan aplikasi: ucapan rapat menjadi tugas.
export default function LoginPreview() {
  return (
    <div className="hidden flex-1 lg:block">
      <h2 className="font-display text-4xl font-bold leading-tight text-white">Rapat selesai, tugasnya sudah terbagi.</h2>
      <p className="mt-3 max-w-md text-slate-400">Ringkasan, keputusan, dan action items dari transkrip atau rekaman.</p>
      <div className="stagger mt-8 max-w-md space-y-2">
        {LINES.map(([name, text]) => (
          <p key={name} className="rounded-xl bg-white/[.04] px-4 py-3 text-sm text-slate-300">
            <span className="font-semibold text-white">{name}:</span> {text}
          </p>
        ))}
        {TASKS.map(([task, owner]) => (
          <div key={task} className="card ml-8 flex items-center justify-between gap-3 !px-4 !py-3 text-sm">
            <span className="font-semibold text-white">{task}</span>
            <span className="text-brand-300">{owner}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
