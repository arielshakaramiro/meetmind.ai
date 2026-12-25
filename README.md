<div align="center">

<img src="frontend/public/favicon.svg" width="64" alt="">

# MeetMind.AI

**Turn a meeting transcript or recording into a summary, decisions, and action items.**

[![CI](https://github.com/arielshakaramiro/meetmind.ai/actions/workflows/ci.yml/badge.svg)](https://github.com/arielshakaramiro/meetmind.ai/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Python](https://img.shields.io/badge/python-3.10%2B-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)

[**Live demo**](https://meetmind-ai-ivory.vercel.app) · [**Watch the video**](docs/demo/meetmind-demo.mp4) · [Features](#features) · [Quick start](#quick-start) · [Deployment](#deployment)

[![Highlights from the MeetMind.AI demo video](docs/demo/preview.webp)](docs/demo/meetmind-demo.mp4)

<sub>Click the preview for the full 65-second video with sound. Recorded in demo mode, so the results shown are sample data.</sub>

</div>

## Features

- **Structured results**: summary, topics, decisions, meeting mood, and action items with owner, deadline, and priority
- **Audio input**: record in the browser or upload a file, transcribed with speaker labels
- **Talk time per speaker**, counted from the transcript text rather than guessed by the model
- **Ask about the meeting** and get a streamed answer
- **Export** action items to Slack, CSV, `.ics`, or Google Calendar
- **English and Indonesian** interface and AI output, English by default
- **Accounts**: per-user history, admin role, audit log, and rate limits
- **Provider fallback**: Gemini, then Groq, then OpenRouter

## Screenshots

Taken in demo mode, so the results shown are sample data.

![Sign-in screen](docs/screenshots/login.png)

| Action items | Speakers |
| :---: | :---: |
| ![Action items](docs/screenshots/action-items.png) | ![Talk time per speaker](docs/screenshots/speakers.png) |

![Dashboard](docs/screenshots/dashboard.png)

## How it works

```mermaid
flowchart LR
    UI[React + Vite] -- /api --> API[FastAPI]
    API --> DB[(SQLite / PostgreSQL)]
    API --> G[Gemini]
    G -. error or timeout .-> Q[Groq]
    Q -. error .-> O[OpenRouter]
```

Model output is validated against Pydantic schemas, with one retry. Long transcripts are split, analyzed in parts, and merged. If every provider fails, the user sees an error and nothing is saved.

## Quick start

Requirements: Python 3.10+ and Node.js 22.12+.

```bash
git clone https://github.com/arielshakaramiro/meetmind.ai.git
cd meetmind.ai
./run_dev.sh
```

Open <http://localhost:5173> and sign in with `admin@example.com` / `admin123` (local demo only).

> [!NOTE]
> Without an AI API key the app runs in **demo mode**: results are fixed samples and are labelled as such in the interface.

## Configuration

Set these in `backend/.env` (see `backend/.env.example`).

| Variable | Description |
| --- | --- |
| `GEMINI_API_KEY`, `GROQ_API_KEY`, `OPENROUTER_API_KEY` | At least one for real AI results |
| `GEMINI_MODEL` | Default `gemini-3.5-flash` |
| `GEMINI_TIMEOUT_SECONDS` | Default `30`; after this the next provider is used, if one is set |
| `GROQ_MODEL`, `GROQ_TRANSCRIBE_MODEL` | Default `openai/gpt-oss-120b` and `whisper-large-v3` |
| `OPENROUTER_MODEL` | Default `openrouter/free` |
| `SECRET_KEY` | Required (32+ characters) when `APP_ENV=production` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | First admin account. The demo password is rejected in production |
| `DATABASE_URL` | SQLite by default. For PostgreSQL use a `postgresql://...` string |

> [!IMPORTANT]
> Meeting content can be sent to every provider that has a key. Leave a key empty if that provider must not receive your data.

- Audio transcription uses Gemini or Groq only. Groq Whisper does not separate speakers, so talk-time statistics are empty.
- `openrouter/free` picks a model at random, so quality can vary.

## Deployment

### Docker

```bash
export SECRET_KEY=$(python3 -c "import secrets; print(secrets.token_urlsafe(48))")
export ADMIN_PASSWORD='use-a-strong-password'
export GEMINI_API_KEY=...
docker compose up --build
```

Open <http://localhost:8000>. Put it behind HTTPS for public access. Rate limits are kept in memory, so they apply to one process.

### Vercel

`vercel.json` runs the frontend and the API as two services in one project (Framework Preset: **Services**). Set `APP_ENV=production`, `DATABASE_URL` (a pooled Postgres string; on Supabase, the Transaction pooler on port 6543), `SECRET_KEY`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and at least one AI key.

On Vercel, audio uploads are limited to 4 MB and rate limits apply per instance.

## Tests

```bash
cd backend && pip install -r requirements-dev.txt && pytest
cd frontend && npm ci && npm test && npm run build
```

## AI evaluation

`backend/eval/dataset.jsonl` holds 24 short **synthetic** Indonesian transcripts labelled with action items and decisions.

```bash
cd backend && python -m eval.run_eval   # needs at least one AI key
```

It reports precision, recall, and F1. Matching is based on word overlap, so a distant paraphrase can count as wrong. No scores are published here because the evaluation has not been run.

## License

[MIT](LICENSE). Bundled third-party components keep their own licenses in [`glyph`](frontend/src/components/glyph/LICENSE) and [`reactbits`](frontend/src/components/reactbits/LICENSE).

---

<div align="center">Built by <a href="https://github.com/arielshakaramiro">arielshakaramiro</a></div>
