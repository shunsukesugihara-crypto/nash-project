#!/usr/bin/env bash
set -e

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${BLUE}╔═══════════════════════════════════╗${NC}"
echo -e "${BLUE}║   Nash Logistics OS  · Startup    ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════╝${NC}"
echo ""

# ── Prerequisites ─────────────────────────────────────────────────────────────
if ! command -v python3 &>/dev/null; then
  echo -e "${RED}Error: python3 is not installed.${NC}"
  exit 1
fi

if ! command -v node &>/dev/null; then
  echo -e "${RED}Error: Node.js is not installed.${NC}"
  exit 1
fi

# ── Backend setup ──────────────────────────────────────────────────────────────
echo -e "${BLUE}▶ Setting up Python backend...${NC}"
cd backend

if [ ! -f ".env" ]; then
  cp .env.example .env
  echo -e "${YELLOW}  Created backend/.env — add your OPENAI_API_KEY to enable live AI.${NC}"
  echo -e "${YELLOW}  (The demo runs in mock mode without a key.)${NC}"
fi

if [ ! -d "venv" ]; then
  echo "  Creating virtual environment..."
  python3 -m venv venv
fi

# shellcheck disable=SC1091
source venv/bin/activate
echo "  Installing Python dependencies..."
pip install -r requirements.txt -q
deactivate

echo -e "${GREEN}  Starting backend on http://localhost:8000 ...${NC}"
( source venv/bin/activate && uvicorn main:app --reload --port 8000 ) &
BACKEND_PID=$!

cd ..

# ── Frontend setup ─────────────────────────────────────────────────────────────
echo -e "${BLUE}▶ Setting up React frontend...${NC}"
cd frontend

if [ ! -f ".env" ]; then
  cp .env.example .env
fi

if [ ! -d "node_modules" ]; then
  echo "  Installing Node.js dependencies..."
  npm install
fi

echo -e "${GREEN}  Starting frontend on http://localhost:5173 ...${NC}"
npm run dev &
FRONTEND_PID=$!

cd ..

# ── Done ───────────────────────────────────────────────────────────────────────
echo ""
echo -e "${GREEN}✅  Nash Dashboard is running!${NC}"
echo ""
echo -e "   Dashboard  →  ${BLUE}http://localhost:5173${NC}"
echo -e "   API        →  ${BLUE}http://localhost:8000${NC}"
echo -e "   API Docs   →  ${BLUE}http://localhost:8000/docs${NC}"
echo ""
echo -e "Press ${YELLOW}Ctrl+C${NC} to stop all services."
echo ""

cleanup() {
  echo ""
  echo "Stopping services..."
  kill "$BACKEND_PID" "$FRONTEND_PID" 2>/dev/null || true
  exit 0
}
trap cleanup INT TERM

wait
