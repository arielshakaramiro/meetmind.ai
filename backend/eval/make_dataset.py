"""Bangun dataset.jsonl (transkrip sintetis berlabel). Jalankan ulang setelah mengubah kasus."""
import json
from pathlib import Path

# (baris transkrip, action items [(person, task)], keputusan)
CASES = [
    (["Rina: Budi, tolong kirim laporan penjualan ke klien besok.", "Budi: Siap, besok pagi saya kirim."],
     [("Budi", "kirim laporan penjualan ke klien")], []),
    (["Andi: Kita sepakat pakai PostgreSQL untuk database.", "Sari: Setuju, saya siapkan skema minggu ini."],
     [("Sari", "siapkan skema database")], ["pakai PostgreSQL untuk database"]),
    (["Dewi: Launch kita undur ke 15 Maret, semua setuju?", "Tono: Setuju.", "Dewi: Oke, diputuskan."],
     [], ["launch diundur ke 15 Maret"]),
    (["Fajar: Server staging masih sering mati.", "Gita: Saya cek log server hari ini.",
      "Fajar: Oke, kabari saya kalau sudah ketemu penyebabnya."],
     [("Gita", "cek log server staging")], []),
    (["Hadi: Ada ide ganti warna logo?", "Intan: Mungkin biru, tapi saya belum yakin.",
      "Hadi: Kita bahas lagi nanti saja."], [], []),
    (["Joko: Lina, siapkan proposal anggaran sebelum Jumat.", "Lina: Baik.",
      "Joko: Bayu, hubungi vendor hosting.", "Bayu: Saya hubungi sore ini."],
     [("Lina", "siapkan proposal anggaran"), ("Bayu", "hubungi vendor hosting")], []),
    (["Maya: Budget iklan disetujui 20 juta per bulan.", "Nico: Oke, saya buat rencana kampanyenya."],
     [("Nico", "buat rencana kampanye iklan")], ["budget iklan 20 juta per bulan"]),
    (["Oki: Harus ada yang update dokumentasi API.", "Putri: Iya, itu sudah lama tertunda."],
     [("Unassigned", "update dokumentasi API")], []),
    (["Qori: Rapat mingguan kita pindah ke hari Selasa ya.", "Rudi: Setuju.", "Sinta: Setuju juga."],
     [], ["rapat mingguan pindah ke hari Selasa"]),
    (["Tari: Desain halaman checkout sudah jadi.", "Umar: Bagus. Vina, tolong uji di ponsel.",
      "Vina: Siap, saya uji besok."], [("Vina", "uji halaman checkout di ponsel")], []),
    (["Wawan: Kita tidak jadi pakai vendor lama.", "Yani: Sepakat, saya cari dua vendor pengganti."],
     [("Yani", "cari vendor pengganti")], ["berhenti memakai vendor lama"]),
    (["Zaki: Saya akan presentasikan hasil riset user di rapat depan.", "Ayu: Oke, ditunggu."],
     [("Zaki", "presentasikan hasil riset user")], []),
    (["Bima: Bug login harus beres sebelum rilis.", "Citra: Saya yang pegang, target lusa.",
      "Bima: Rilis tetap hari Senin."], [("Citra", "perbaiki bug login")], ["rilis hari Senin"]),
    (["Dimas: Apakah kita perlu rekrut satu engineer lagi?", "Eka: Menurut saya perlu.",
      "Dimas: Belum bisa diputuskan, tunggu laporan keuangan."], [], []),
    (["Farah: Galih, buatkan dashboard monitoring untuk tim support.", "Galih: Bisa, dua minggu ya.",
      "Farah: Oke, dua minggu."], [("Galih", "buat dashboard monitoring tim support")], []),
    (["Hana: Kita putuskan harga paket pro jadi 99 ribu.", "Irfan: Setuju. Saya ubah halaman harga."],
     [("Irfan", "ubah halaman harga")], ["harga paket pro 99 ribu"]),
    (["Jihan: Minggu lalu saya sudah kirim invoice.", "Kevin: Terima kasih, sudah saya terima."], [], []),
    (["Laras: Miko, jadwalkan demo dengan klien Nusantara.", "Miko: Saya atur untuk Kamis.",
      "Laras: Nanda, siapkan materi demonya.", "Nanda: Siap."],
     [("Miko", "jadwalkan demo dengan klien Nusantara"), ("Nanda", "siapkan materi demo")], []),
    (["Omar: Mulai sekarang semua PR wajib direview satu orang.", "Prita: Setuju, saya aktifkan branch protection."],
     [("Prita", "aktifkan branch protection")], ["semua PR wajib direview"]),
    (["Raka: Cuaca hari ini panas sekali.", "Salsa: Iya, AC kantor juga kurang dingin."], [], []),
    (["Teguh: Data pelanggan harus dibackup tiap malam.", "Ulfa: Saya buat cron job-nya minggu ini."],
     [("Ulfa", "buat cron job backup data pelanggan")], ["data pelanggan dibackup tiap malam"]),
    (["Vito: Wulan, bisa terjemahkan FAQ ke bahasa Inggris?", "Wulan: Maaf, minggu ini saya penuh.",
      "Vito: Kalau begitu saya sendiri yang kerjakan."], [("Vito", "terjemahkan FAQ ke bahasa Inggris")], []),
    (["Xena: Kita lanjut pakai React, tidak pindah framework.", "Yoga: Sepakat."],
     [], ["tetap memakai React"]),
    (["Zahra: Arif, rekap feedback pengguna dan bagikan ke tim.", "Arif: Oke, Jumat saya bagikan."],
     [("Arif", "rekap feedback pengguna")], []),
]


def main() -> None:
    lines = [
        json.dumps({
            "id": f"syn-{i:02d}",
            "transcript": "\n".join(transcript),
            "action_items": [{"person": p, "task": t} for p, t in actions],
            "decisions": decisions,
        }, ensure_ascii=False)
        for i, (transcript, actions, decisions) in enumerate(CASES, 1)
    ]
    Path(__file__).with_name("dataset.jsonl").write_text("\n".join(lines) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
