#!/usr/bin/env bash
set -e

echo "🚀 Starting NOVA development environment..."

# Start API
echo "📡 Starting API server..."
cd "$(dirname "$0")/.."
cd apps/api
pip install -r requirements.txt -q
uvicorn src.main:app --reload --port 8000 &
API_PID=$!

# Start web
echo "🌐 Starting web app..."
cd ../web
pnpm dev &
WEB_PID=$!

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  NOVA is running!"
echo "  Web:  http://localhost:3000"
echo "  API:  http://localhost:8000"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

trap "kill $API_PID $WEB_PID 2>/dev/null" EXIT
wait
