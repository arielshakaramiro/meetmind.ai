#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────
# AI Enterprise Suite — dev runner
# Menjalankan backend (FastAPI :8000) dan frontend (Vite :5173)
# sekaligus. Tekan Ctrl+C untuk menghentikan keduanya.
# ─────────────────────────────────────────────────────────────
set -e

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND="$ROOT/backend"
FRONTEND="$ROOT/frontend"

# ── Backend setup ──────────────────────────────────────────
if [ ! -d "$BACKEND/.venv" ]; then
  echo "→ Membuat virtualenv backend..."
  python3 -m venv "$BACKEND/.venv"
  "$BACKEND/.venv/bin/pip" install --quiet --upgrade pip
  "$BACKEND/.venv/bin/pip" install --quiet -r "$BACKEND/requirements.txt"
fi
if [ ! -f "$BACKEND/.env" ]; then
  cp "$BACKEND/.env.example" "$BACKEND/.env"
  echo "→ Dibuat backend/.env (isi GEMINI_API_KEY untuk hasil AI nyata)"
fi

# ── Frontend setup ─────────────────────────────────────────
if [ ! -d "$FRONTEND/node_modules" ]; then
  echo "→ Menginstall dependency frontend..."
  (cd "$FRONTEND" && npm install)
fi

# ── Jalankan keduanya ──────────────────────────────────────
echo "→ Backend  : http://localhost:8000  (docs: /docs)"
echo "→ Frontend : http://localhost:5173"
echo ""

cleanup() { kill 0; }
trap cleanup EXIT INT TERM

(cd "$BACKEND" && .venv/bin/uvicorn app.main:app --reload --port 8000) &
(cd "$FRONTEND" && npm run dev) &

wait
