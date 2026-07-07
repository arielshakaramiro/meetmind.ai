#!/bin/bash

# Script untuk menjalankan backend & frontend MeetMind
# Usage: ./run_app.sh

echo "=========================================="
echo "  🚀 MeetMind App Launcher"
echo "=========================================="
echo ""
echo "Jalankan Backend dan Frontend secara bersamaan"
echo ""

echo "Checking requirements..."

if [ ! -f "backend/.env" ]; then
    echo "⚠️  Warning: backend/.env file not found!"
    if [ -f "backend/.env.example" ]; then
        echo "   Creating from .env.example..."
        cp backend/.env.example backend/.env
    else
        echo "   Create it with: echo 'GEMINI_API_KEY=your_key' > backend/.env"
    fi
fi

# Fungsi cleanup untuk kill process saat script dihentikan
cleanup() {
    echo ""
    echo "Stopping servers..."
    kill $BACKEND_PID
    kill $FRONTEND_PID
    exit
}

# Trap SIGINT (Ctrl+C)
trap cleanup SIGINT

echo "Starting Backend (FastAPI)..."
cd backend
# Mengaktifkan venv jika ada
if [ -d ".venv" ]; then
    source .venv/bin/activate
fi
uvicorn app.main:app --reload --port 8000 &
BACKEND_PID=$!
cd ..

echo "Starting Frontend (Vite)..."
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅ Both servers are running!"
echo "   Frontend: http://localhost:5173"
echo "   Backend:  http://localhost:8000"
echo ""
echo "Press Ctrl+C to stop both servers"
echo "=========================================="

# Tunggu sampai proses selesai
wait $BACKEND_PID
wait $FRONTEND_PID
