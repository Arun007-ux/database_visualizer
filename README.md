<div align="center">

# 🔮 DataNova

### Autonomous Database Intelligence Platform

[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-00b96b?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Next.js](https://img.shields.io/badge/Next.js-16.3-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?logo=python&logoColor=white)](https://python.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> **Connect any database. Ask it anything. Understand everything.**

DataNova is a production-grade AI Database Intelligence Agent that autonomously discovers schema, profiles data quality, detects anomalies, and answers natural-language questions with safe, schema-aware SQL — all through a premium, interactive interface.

</div>

---

## ✨ Feature Highlights

| Feature | Description |
|---|---|
| 🔗 **Universal DB Connect** | SQLite · PostgreSQL · MySQL/MariaDB via connection URL or form |
| 🗺️ **Interactive Schema Map** | React Flow ER diagram with live FK relationships |
| 🔬 **AI Discovery Engine** | Automatically surfaces concentration risk, null spikes & orphan references |
| 📊 **Column Profiler** | Null rate, unique rate, min/max/avg, top values, semantic type inference |
| 💬 **Natural-Language SQL** | Ask in plain English → schema-aware SQL + result charts |
| 🛡️ **SQL Safety Guard** | Read-only execution; blocks DROP/DELETE/INSERT/ALTER/TRUNCATE |
| 🧬 **Data DNA** | Health score (0–100) with per-dimension breakdown |
| ⏱️ **Time Machine** | Temporal analytics on any date column |
| 🕵️ **Root Cause Investigation** | Autonomous multi-step reasoning agent |
| 🔭 **Observatory** | Real-time anomaly feed and proactive insight cards |

---

## 🏗️ Architecture

```
datanova/
├── backend/                  # FastAPI Python API
│   ├── app/
│   │   ├── api/              # Route handlers
│   │   │   ├── analytics.py  # /analytics/*
│   │   │   ├── chat.py       # /ai/ask, /discover
│   │   │   ├── database.py   # /database/*, /explore/*
│   │   │   └── investigations.py  # /investigate
│   │   ├── core/
│   │   │   ├── config.py     # Pydantic settings (env vars)
│   │   │   ├── database.py   # Multi-DB connection manager + demo seed
│   │   │   └── security.py   # SQL read-only validator
│   │   ├── services/
│   │   │   ├── analytics_service.py    # Health score, DNA, trends
│   │   │   ├── insight_service.py      # AI discovery engine
│   │   │   ├── investigation_service.py # Root cause agent
│   │   │   ├── profiling_service.py    # Column statistics
│   │   │   ├── schema_service.py       # Schema + React Flow graph
│   │   │   ├── sql_generation_service.py # NL → SQL translation
│   │   │   └── summary_service.py      # Table summary
│   │   └── main.py           # FastAPI app + middleware
│   ├── main.py               # Entry point (python main.py)
│   ├── requirements.txt
│   ├── .env                  # ← create from .env.example (not committed)
│   └── .env.example
│
└── frontend/                 # Next.js 16 + React 19 App
    └── src/
        ├── app/              # App Router pages
        │   ├── page.tsx          # / — Dashboard
        │   ├── connect/          # /connect — DB Connection
        │   ├── explore/          # /explore — Table Browser
        │   ├── observatory/      # /observatory — Anomaly Feed
        │   ├── discover/         # /discover — AI Insights
        │   ├── ask/              # /ask — NL SQL Chat
        │   ├── investigations/   # /investigations — Root Cause
        │   ├── dna/              # /dna — Data DNA Report
        │   ├── time-machine/     # /time-machine — Temporal Analytics
        │   └── settings/         # /settings
        ├── components/
        │   ├── ai/               # AskPanel, InsightCard, InvestigationPanel
        │   ├── dashboard/        # StatCard, MetricBar
        │   ├── database/         # SchemaPanel, TableViewer, TableNode
        │   ├── layout/           # Sidebar, Topbar
        │   └── ui/               # Button, Badge, Card, Modal
        ├── lib/
        │   └── api.ts            # Typed API client (all fetch wrappers)
        └── types/
            └── index.ts          # Shared TypeScript types
```
<img width="1906" height="906" alt="Screenshot 2026-08-12 190010" src="https://github.com/user-attachments/assets/f0f06e45-e3ee-4b91-810a-2b67880866ce" />


---

## 🚀 Quick Start

### Prerequisites

| Tool | Minimum Version |
|---|---|
| Python | 3.11 |
| Node.js | 18.x |
| npm | 9.x |
| Git | 2.x |

---

### 1 — Clone the Repository

```bash
git clone https://github.com/<your-username>/datanova.git
cd datanova
```

---

### 2 — Backend Setup

#### 2a. Create & Activate a Virtual Environment

**Windows (PowerShell)**
```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
```

**macOS / Linux**
```bash
cd backend
python -m venv .venv
source .venv/bin/activate
```

#### 2b. Install Python Dependencies

```bash
pip install -r requirements.txt
```

#### 2c. Configure Environment Variables

```bash
# Copy the example file
cp .env.example .env
```

Open `backend/.env` and fill in your values:

```env
# Default database (leave as-is to use the built-in demo SQLite DB)
DATABASE_URL=sqlite:///./datanova_demo.db

# Optional: LLM API key for advanced natural-language SQL
# Supported providers: openai | gemini | anthropic
LLM_API_KEY=sk-...
LLM_PROVIDER=openai

# CORS origins (comma-separated)
ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

> **Note:** If `DATABASE_URL` is left pointing to the demo SQLite file, DataNova automatically seeds a rich e-commerce dataset (customers, products, orders, order_items, reviews) on first run — no manual setup needed.

#### 2d. Start the Backend Server

```bash
# From the backend/ directory, with the venv activated:
python main.py
```

The API will be live at **http://127.0.0.1:8000**

- Swagger docs: http://127.0.0.1:8000/docs
- Health check: http://127.0.0.1:8000/health

---

### 3 — Frontend Setup

Open a **new terminal**, keeping the backend running.

```bash
cd frontend
npm install
npm run dev
```

The application will be live at **http://localhost:3000**

---

### 4 — Connecting Your Own Database

You can connect to any supported database from the **Connect** page (`/connect`) in the UI:

| Database | Connection Form |
|---|---|
| **SQLite** | Paste the absolute path to your `.db` file |
| **PostgreSQL** | Host · Port · Database · Username · Password |
| **MySQL / MariaDB** | Host · Port · Database · Username · Password |

Or set `DATABASE_URL` in `backend/.env` before starting:

```env
# PostgreSQL example
DATABASE_URL=postgresql://user:password@localhost:5432/mydb

# MySQL example
DATABASE_URL=mysql+pymysql://root:password@localhost:3306/mydb

# SQLite file example
DATABASE_URL=sqlite:///./path/to/your.db
```

---

## 🔌 API Reference

All endpoints are prefixed with `http://127.0.0.1:8000`. Full interactive docs at `/docs`.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Server health check |
| `GET` | `/analytics/overview` | Database-wide summary statistics |
| `GET` | `/analytics/health` | Health score (0–100) with dimension breakdown |
| `GET` | `/analytics/dna` | Data DNA report |
| `GET` | `/analytics/trends` | Time Machine temporal analytics |
| `GET` | `/database/discover` | Schema discovery (tables + React Flow graph) |
| `GET` | `/database/tables/{table}/rows` | Paginated table rows |
| `GET` | `/database/tables/{table}/profile` | Column profiling report |
| `POST` | `/database/connect` | Connect to a new database |
| `POST` | `/ai/ask` | Natural-language → SQL + chart config |
| `GET` | `/discover` | AI-generated proactive insights |
| `POST` | `/investigate` | Autonomous root cause investigation |

---

## 🛡️ Security

- **Read-only enforcement**: All user-supplied or AI-generated SQL is validated before execution. Any statement that is not a `SELECT` or `WITH` is rejected with a `403` error.
- **LIMIT injection**: Queries without an explicit LIMIT are automatically capped at 500 rows.
- **Credential safety**: Database credentials are stored server-side only and never forwarded to any external LLM.
- **CORS**: Configurable via `ALLOWED_ORIGINS` in `backend/.env`.

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Backend API | FastAPI 0.100+, Uvicorn, SQLAlchemy 2 |
| Data Profiling | Pure Python + SQLAlchemy Core |
| AI / SQL Gen | Pattern engine + pluggable LLM client |
| Frontend | Next.js 16.3, React 19, TypeScript 5 |
| Styling | Tailwind CSS v4 |
| Animations | Framer Motion |
| Schema Graph | @xyflow/react (React Flow) |
| Charts | Recharts |
| Icons | Lucide React |

---

## 🧪 Running Tests

```bash
# Backend
cd backend
pytest tests/ -v
```

---

## 📦 Environment Variables Reference

| Variable | Required | Default | Description |
|---|---|---|---|
| `DATABASE_URL` | No | `sqlite:///./datanova_demo.db` | SQLAlchemy connection URL |
| `LLM_API_KEY` | No | *(empty)* | API key for LLM provider |
| `LLM_PROVIDER` | No | `openai` | `openai` · `gemini` · `anthropic` |
| `ALLOWED_ORIGINS` | No | `http://localhost:3000` | Comma-separated CORS origins |

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m 'feat: add my feature'`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request

Please follow [Conventional Commits](https://www.conventionalcommits.org/) for commit messages.

---

## 📝 License

This project is licensed under the **MIT License** — see [LICENSE](LICENSE) for details.

---

<div align="center">
Built with ❤️ for the AI Hackathon · <strong>DataNova v1.0.0</strong>
</div>
