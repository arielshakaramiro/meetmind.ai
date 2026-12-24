#!/usr/bin/env bash
# Jalankan backend (:8000) dan frontend (:5173). Ctrl+C menghentikan keduanya.
set -e

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND="$ROOT/backend"
FRONTEND="$ROOT/frontend"

[ -d "$BACKEND/.venv" ] || python3 -m venv "$BACKEND/.venv"
# Selalu dicek agar instalasi yang sempat gagal atau dependency baru ikut terpasang.
"$BACKEND/.venv/bin/pip" install --quiet -r "$BACKEND/requirements.txt"
[ -f "$BACKEND/.env" ] || cp "$BACKEND/.env.example" "$BACKEND/.env"
(cd "$FRONTEND" && npm install --no-audit --no-fund)

trap 'kill 0' EXIT INT TERM
(cd "$BACKEND" && .venv/bin/uvicorn app.main:app --reload --port 8000) &
(cd "$FRONTEND" && npm run dev) &
wait
