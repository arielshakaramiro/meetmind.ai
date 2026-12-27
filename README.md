<div align="center">

<img src="docs/header.svg" width="100%" alt="MeetMind.AI: from talk to tasks">

<p>
  <a href="https://cdn.jsdelivr.net/gh/arielshakaramiro/meetmind.ai@24906feb69454802f03b170f96eb66e346706bb1/docs/demo/meetmind-demo.mp4"><img src="docs/button-demo.svg" height="48" alt="Watch the demo (1:05)"></a>&nbsp;&nbsp;
  <a href="https://meetmind-ai-ivory.vercel.app"><img src="docs/button-live.svg" height="48" alt="Open the live app"></a>
</p>

[![ci](https://github.com/arielshakaramiro/meetmind.ai/actions/workflows/ci.yml/badge.svg)](https://github.com/arielshakaramiro/meetmind.ai/actions/workflows/ci.yml)
[![FastAPI](https://img.shields.io/badge/FastAPI-0d1a30?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React 18](https://img.shields.io/badge/React_18-0d1a30?logo=react&logoColor=white)](https://react.dev)
[![Python 3.10+](https://img.shields.io/badge/Python_3.10%2B-0d1a30?logo=python&logoColor=white)](https://www.python.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-0d1a30)](LICENSE)

</div>

<br>

https://github.com/user-attachments/assets/2681c1b8-38f0-4b50-b31e-0d5b022e6469

<p align="center"><sub>Press play, then unmute for sound. Recorded in demo mode, so the results shown are sample data.</sub></p>

## What you can do

<table>
<tr>
<td width="50%" valign="top">
<img src="docs/screenshots/card-summary.jpg" alt="Summary tab of a meeting analysis">
<h3>Get the gist</h3>
A short summary, the topics, the decisions and the mood of the meeting.
</td>
<td width="50%" valign="top">
<img src="docs/screenshots/card-actions.jpg" alt="Action items with owner and deadline">
<h3>Know who does what</h3>
Action items with owner, deadline and priority. Export to Slack, CSV, <code>.ics</code> or Google Calendar.
</td>
</tr>
<tr>
<td width="50%" valign="top">
<img src="docs/screenshots/card-speakers.jpg" alt="Talk time per speaker">
<h3>See who spoke</h3>
Talk time per speaker, counted from the transcript text rather than guessed by the model.
</td>
<td width="50%" valign="top">
<img src="docs/screenshots/card-history.jpg" alt="History of past analyses">
<h3>Come back to it</h3>
Every analysis is saved to your account and searchable by title.
</td>
</tr>
</table>

Paste a transcript, record in the browser or upload audio. You can also ask questions about the meeting and get a streamed answer. The interface and the AI output work in English and Bahasa Indonesia. Accounts come with per-user history, an admin role, an audit log and rate limits.

To look around without an account, open [`/demo`](https://meetmind-ai-ivory.vercel.app/demo): a sample meeting with a prepared result, computed in the browser with no AI call.

## How it works

```mermaid
flowchart LR
    UI[React + Vite] -- /api --> API[FastAPI]
    API --> DB[(SQLite / PostgreSQL)]
    API --> G[Gemini]
    G -. error or timeout .-> Q[Groq]
    Q -. error .-> O[OpenRouter]
```

## How results are checked

Model output is validated against Pydantic schemas, with one retry. Long transcripts are split, analyzed in parts, and merged. If every provider fails, the user sees an error and nothing is saved.

Without an AI key the app runs in demo mode: results are fixed samples and the interface says so.

## Built with

FastAPI, Pydantic, SQLite or PostgreSQL, React, Vite and Tailwind CSS, with Gemini, Groq and OpenRouter as AI providers. Hosted on Vercel, or run it with Docker.

## For developers

<details>
<summary><b>Run it</b></summary>

Requirements: Python 3.10+ and Node.js 22.12+.

```bash
git clone https://github.com/arielshakaramiro/meetmind.ai.git
cd meetmind.ai
./run_dev.sh
```

Open <http://localhost:5173> and sign in with `admin@example.com` / `admin123` (local demo only).

> [!NOTE]
> Without an AI API key the app runs in **demo mode**: results are fixed samples and are labelled as such in the interface.

</details>

<details>
<summary><b>Settings</b></summary>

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

</details>

<details>
<summary><b>Deploy</b></summary>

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

</details>

<details>
<summary><b>Tests</b></summary>

```bash
cd backend && pip install -r requirements-dev.txt && pytest
cd frontend && npm ci && npm test && npm run build
```

</details>

<details>
<summary><b>AI evaluation</b></summary>

`backend/eval/dataset.jsonl` holds 24 short **synthetic** Indonesian transcripts labelled with action items and decisions.

```bash
cd backend && python -m eval.run_eval   # needs at least one AI key
```

It reports precision, recall, and F1. Matching is based on word overlap, so a distant paraphrase can count as wrong. No scores are published here because the evaluation has not been run.

</details>

<details>
<summary><b>Project layout</b></summary>

| Folder | Contents |
| --- | --- |
| `backend/app/` | API, AI providers, database models |
| `backend/tests/` | API tests |
| `backend/eval/` | synthetic evaluation set and runner |
| `frontend/src/` | interface |
| `docs/` | README images and the demo video |

</details>

## License

[MIT](LICENSE). Bundled third-party components keep their own licenses in [`glyph`](frontend/src/components/glyph/LICENSE) and [`reactbits`](frontend/src/components/reactbits/LICENSE).

---

<div align="center">Built by <a href="https://github.com/arielshakaramiro">arielshakaramiro</a></div>
