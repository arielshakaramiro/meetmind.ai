import { BrainIcon } from "../components/Icons";

// Registry semua app AI dalam suite. Sumber tunggal untuk sidebar,
// dashboard, dan routing. Tambah app baru cukup di sini + buat page-nya.
export const APPS = [
  {
    slug: "meetmind",
    name: "MeetMind",
    icon: BrainIcon,
    avatar: "/favicon.svg", // Menggunakan icon SVG bawaan sebagai avatar yang baru
    tagline: "Meeting Transcript AI",
    description:
      "Ubah transkrip rapat jadi ringkasan, keputusan, dan action items terstruktur.",
    status: "live", // live | soon
    accent: "from-indigo-500 to-purple-500",
  }
];

export const getApp = (slug) => APPS.find((a) => a.slug === slug);