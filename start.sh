#!/usr/bin/env bash
# MediSense AI — Quick Start Script
# Usage: bash start.sh

set -e
echo ""
echo "╔══════════════════════════════════════════╗"
echo "║       MediSense AI — Quick Start         ║"
echo "╚══════════════════════════════════════════╝"
echo ""

# ── Backend ──────────────────────────────────
echo "📦 Setting up Python backend..."
cd backend

if ! python3 -c "import flask" 2>/dev/null; then
  echo "Installing Python dependencies..."
  pip install flask flask-cors scikit-learn numpy
fi

if [ ! -f "models/heart_model.pkl" ]; then
  echo "🧠 Training ML models (first run only)..."
  python3 train_models.py
else
  echo "✅ Models already trained"
fi

echo "🚀 Starting Flask API on port 5000..."
python3 app.py &
BACKEND_PID=$!
cd ..

# ── Frontend ─────────────────────────────────
echo ""
echo "📦 Setting up React frontend..."
cd frontend

if [ ! -d "node_modules" ]; then
  echo "Installing Node dependencies..."
  npm install
fi

echo "🌐 Starting React app on port 3000..."
npm start &
FRONTEND_PID=$!

echo ""
echo "✅ MediSense AI is running!"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:5000"
echo ""
echo "Press Ctrl+C to stop both servers"

# Wait for interrupt
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Servers stopped.'" EXIT
wait
