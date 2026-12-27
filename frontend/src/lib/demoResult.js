// Contoh untuk tamu: transkrip dan hasil yang disiapkan di browser, tanpa akun, server, atau panggilan AI.
import { tr } from "./i18n.js";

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

export const demoTranscript = () => tr(SAMPLE_EN, SAMPLE_ID);

const iso = (date) => date.toISOString().slice(0, 10);
const after = (date, days) => {
  const d = new Date(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
};

// porsi bicara dihitung dari transkripnya, bukan dikarang
function talkShare(transcript) {
  const counts = new Map();
  for (const line of transcript.split("\n")) {
    const at = line.indexOf(":");
    const name = line.slice(0, at);
    counts.set(name, (counts.get(name) || 0) + line.slice(at + 1).trim().split(/\s+/).length);
  }
  const total = [...counts.values()].reduce((a, b) => a + b, 0);
  return [...counts].map(([name, word_count]) => ({ name, word_count, percentage: Math.round((word_count / total) * 100) }));
}

export function demoResult(today = new Date()) {
  // "sebelum Jumat": Jumat terdekat, hari ini termasuk
  const friday = after(today, (5 - today.getUTCDay() + 7) % 7);
  return {
    used_mock: true,
    summary: [
      tr("The team kicked off project X and is aiming to launch at the end of this month.", "Tim memulai project X dengan target launch akhir bulan ini."),
      tr("Sarah takes the design mockup and David the backend setup.", "Sarah memegang design mockup dan David setup backend."),
      tr("The stack was agreed: React for the frontend, Node.js for the backend.", "Stack disepakati: React untuk frontend, Node.js untuk backend."),
    ],
    topics: [tr("Project kick-off", "Kick-off project"), tr("Timeline", "Timeline"), tr("Tech stack", "Stack teknologi")],
    sentiment: tr("Positive", "Positif"),
    decisions: [
      { text: tr("Use React for the frontend and Node.js for the backend", "Memakai React untuk frontend dan Node.js untuk backend"), context: tr("Stated by Alex, agreed by Sarah", "Disampaikan Alex, disetujui Sarah") },
      { text: tr("Target the launch for the end of this month", "Target launch akhir bulan ini"), context: tr("From Sarah's timeline", "Dari timeline Sarah") },
    ],
    action_items: [
      { person: "Sarah", task: tr("Finish the design mockup", "Selesaikan design mockup"), deadline: tr("before Friday", "sebelum Jumat"), due_date: iso(friday), priority: "tinggi" },
      { person: "David", task: tr("Set up the backend", "Siapkan backend"), deadline: tr("about 3 days", "sekitar 3 hari"), due_date: iso(after(today, 3)), priority: "sedang" },
      { person: "David", task: tr("Confirm the hosting provider", "Konfirmasi hosting provider"), deadline: tr("today", "hari ini"), due_date: iso(today), priority: "sedang" },
    ],
    speaker_stats: talkShare(demoTranscript()),
  };
}
