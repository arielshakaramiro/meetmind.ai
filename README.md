# MeetMind.AI

Ubah transkrip atau rekaman rapat menjadi ringkasan, keputusan, dan action items yang bisa langsung ditindaklanjuti.

![Hasil analisis rapat](docs/screenshots/analisis.png)

## Fitur

- Ringkasan, topik, keputusan, action items (PIC, deadline, prioritas), dan suasana rapat
- Rekam langsung atau upload audio, ditranskripsi dengan label pembicara
- Porsi bicara dihitung dari teks transkrip, bukan ditebak model
- Tanya jawab atas isi rapat dengan jawaban streaming
- Ekspor action items: Slack, CSV, `.ics`, Google Calendar
- Riwayat per user, role admin, audit log, rate limit

## Arsitektur

```
React + Vite ──/api──> FastAPI ──> SQLite / PostgreSQL
                          └──────> Google Gemini (google-genai)
```

Output model divalidasi dengan schema Pydantic (satu kali retry). Transkrip panjang dipecah per bagian lalu digabung. Bila panggilan AI gagal, user melihat error dan tidak ada data yang disimpan.

## Menjalankan

Butuh Python 3.10+ dan Node.js 22.12+.

```bash
./run_dev.sh
```

Buka <http://localhost:5173>. Login demo lokal: `admin@example.com` / `admin123`.

Tanpa API key AI aplikasi berjalan dalam **mode demo**: hasil analisis adalah contoh statis dan diberi label di UI.

## Konfigurasi (`backend/.env`)

| Variabel | Keterangan |
|---|---|
| `GEMINI_API_KEY` | Dari Google AI Studio |
| `GROQ_API_KEY` | Dari Groq Console |
| `OPENROUTER_API_KEY` | Dari OpenRouter |
| `GEMINI_MODEL` | Default `gemini-3.5-flash` |
| `GEMINI_TIMEOUT_SECONDS` | Default `30`; lewat batas ini pindah ke cadangan bila ada |
| `GROQ_MODEL`, `GROQ_TRANSCRIBE_MODEL` | Default `openai/gpt-oss-120b` dan `whisper-large-v3` |
| `OPENROUTER_MODEL` | Default `openrouter/free` |
| `SECRET_KEY` | Wajib (32+ karakter) bila `APP_ENV=production` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Akun admin pertama. Password demo ditolak di production |
| `DATABASE_URL` | Default SQLite. PostgreSQL: isi connection string `postgresql://...` |

### Penyedia AI dan cadangan

Cukup isi satu API key. Bila lebih dari satu terisi, request yang gagal (misalnya kuota habis) diteruskan ke penyedia berikutnya: Gemini, lalu Groq, lalu OpenRouter.

- Transkrip audio hanya lewat Gemini dan Groq. Whisper di Groq tidak memisahkan pembicara, sehingga statistik porsi bicara kosong.
- Isi rapat bisa terkirim ke setiap penyedia yang key-nya terisi. Kosongkan key yang tidak boleh menerima data.
- Model `openrouter/free` dipilih acak oleh OpenRouter, jadi kualitas hasilnya bisa berbeda-beda.

## Deploy dengan Docker

```bash
export SECRET_KEY=$(python3 -c "import secrets; print(secrets.token_urlsafe(48))")
export ADMIN_PASSWORD='ganti-dengan-password-kuat'
export GEMINI_API_KEY=...
docker compose up --build
```

Buka <http://localhost:8000>. Untuk akses publik, pasang di belakang HTTPS. Rate limit disimpan di memori, jadi berlaku untuk satu proses.

## Deploy ke Vercel

`vercel.json` menjalankan frontend dan API sebagai dua service dalam satu project (Framework Preset: Services).
Isi environment variable berikut di dashboard Vercel:

| Nama | Isi |
| --- | --- |
| `APP_ENV` | `production` |
| `DATABASE_URL` | connection string Postgres mode pooler (Supabase: Transaction pooler, port 6543) |
| `SECRET_KEY` | string acak minimal 32 karakter |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | akun admin pertama |
| `GEMINI_API_KEY`, `GROQ_API_KEY`, `OPENROUTER_API_KEY` | minimal satu; kosongkan semua untuk mode demo |

Batasan di Vercel: upload audio maksimal 4 MB, dan rate limit berlaku per instance.

## Test

```bash
cd backend && pip install -r requirements-dev.txt && pytest
cd frontend && npm test && npm run build
```

## Evaluasi AI

`backend/eval/dataset.jsonl` berisi 24 transkrip pendek **sintetis** berbahasa Indonesia dengan label action items dan keputusan.

```bash
cd backend && python -m eval.run_eval   # butuh minimal satu API key AI
```

Skrip melaporkan precision, recall, dan F1. Pencocokan memakai tumpang-tindih kata, jadi parafrase yang jauh bisa terhitung salah. Angka hasil evaluasi belum dicantumkan karena belum dijalankan.

## Lisensi

MIT
