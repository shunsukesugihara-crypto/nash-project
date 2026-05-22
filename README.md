# Nash Copilot — Agentic Logistics Exception Resolver

A high-fidelity prototype of an **Autonomic Logistics OS** built for Nash (YC S21). It simulates delivery exceptions, uses an AI agent (GPT-4o) to reason through a recovery plan, and surfaces that plan to a human operator in a transparent, trust-building UI for final approval.

![Dashboard preview — dark enterprise layout with driver map, AI feed, and trust interface]

---

## What it does

1. **Live Fleet Dashboard** — displays 3 active drivers and 3 orders on a visual SF map
2. **Exception Simulation** — one click triggers a "Driver A has a flat tire" event
3. **AI Triage Agent** — GPT-4o analyzes available drivers and returns a structured recovery plan with confidence score, reasoning, and alternatives considered
4. **Human-in-the-Loop** — the operator sees the full AI reasoning and must Approve or manually Override before any action is taken

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 · TypeScript · Vite · Tailwind CSS · Lucide Icons |
| Backend | Python · FastAPI · Pydantic |
| AI | OpenAI `gpt-4o` with Structured Outputs |
| State | In-memory (demo) |

---

## Quick Start

### Prerequisites

- Python 3.10+
- Node.js 18+

### One-command launch

```bash
git clone <your-repo-url>
cd nash-project
./start.sh
```

Open **http://localhost:5173** in your browser.

The app works in **mock mode** without an OpenAI key — it returns a pre-built realistic AI response so you can demo the full UI immediately.

---

## Adding your OpenAI key (optional)

To enable live GPT-4o responses:

```bash
# Edit backend/.env
OPENAI_API_KEY=sk-...your-key-here...
```

Then restart the backend.

---

## Manual Setup

If you prefer to run services separately:

**Backend**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # add your key (optional)
uvicorn main:app --reload --port 8000
```

**Frontend**
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

API docs available at **http://localhost:8000/docs**

---

## Project Structure

```
nash-project/
├── start.sh              # one-command launcher
├── backend/
│   ├── main.py           # FastAPI app, endpoints, state
│   ├── agent.py          # OpenAI triage agent (+ mock fallback)
│   ├── mock_data.py      # seed data: 3 drivers, 3 orders
│   ├── models.py         # Pydantic request models
│   └── requirements.txt
└── frontend/
    └── src/
        ├── App.tsx               # root layout + state management
        ├── api/client.ts         # typed API client
        ├── types/index.ts        # shared TypeScript interfaces
        └── components/
            ├── Header.tsx        # top bar
            ├── LeftPanel.tsx     # drivers + orders list
            ├── MapPanel.tsx      # visual SF map
            ├── AgentFeed.tsx     # exception feed + trigger
            └── EventCard.tsx     # trust interface card
```

---

## Demo Flow

1. Open the dashboard — you'll see 3 drivers and 3 orders on the map
2. Click **Simulate Exception** in the right panel
3. Watch the AI "thinking" animation while the triage agent runs
4. Read the AI's recommendation, confidence score, and reasoning
5. Expand **"Why did the AI choose this?"** to see alternatives and risk factors
6. Click **Approve Resolution** or **Manual Override**
7. Watch the map and fleet state update in real time
8. Click **Reset** (top right) to start over

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/state` | Current drivers, orders, events |
| POST | `/api/exception/trigger` | Trigger an exception + run AI triage |
| POST | `/api/exception/{id}/resolve` | Approve or reject AI recommendation |
| POST | `/api/reset` | Reset all state to initial seed data |

---

## License

MIT
