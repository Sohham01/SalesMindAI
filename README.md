<div align="center">

# SalesMindAI

### AI-powered CRM with pipeline management, automated lead scoring, and intelligent sales insights.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-sales--mind--ai--lemon.vercel.app-blue?style=for-the-badge&logo=vercel)](https://sales-mind-ai-lemon.vercel.app)
[![Backend API](https://img.shields.io/badge/Backend%20API-salesmindai.onrender.com-green?style=for-the-badge&logo=render)](https://salesmindai.onrender.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)

![Dashboard Hero](docs/screenshots/Dashboard-1.png)

</div>

---

## Why SalesMind AI?

Most CRM tools force you to choose between simplicity and intelligence. SalesMind AI gives you both.

| Problem | How SalesMind AI Solves It |
|---------|---------------------------|
| **Scattered customer data** | Unified pipeline with search, filter, and stage-based views — everything in one place |
| **Guessing which leads to prioritize** | Deterministic lead scoring auto-computed on every update, plus AI-scored deep analysis on demand |
| **Missing follow-ups** | Auto-detection of inactive leads with urgency-ranked suggestions and one-click task creation |
| **Time wasted on repetitive emails** | AI generates professional follow-up emails tailored to each customer's stage and context |
| **No visibility into pipeline health** | 19 interactive charts, 40+ KPIs, revenue forecasts, and conversion funnels updated in real time |
| **AI vendor lock-in** | Multi-provider fallback chain (Groq, OpenRouter, Cerebras, Gemini) — works with whatever keys you have |
| **Complex setup** | One-command deploy to Vercel + Render, auto-migrations on startup, demo data seeded instantly |

SalesMind AI is built for small sales teams and solo founders who want the power of an enterprise CRM without the enterprise price tag or complexity.

---

## Project Statistics

| Metric | Value |
|--------|-------|
| Lines of Code | **10,400+** |
| Backend (Python) | **2,600+** lines across 9 API modules |
| Frontend (React) | **7,800+** lines across 35 components |
| API Endpoints | **25+** REST endpoints |
| Dashboard Charts | **19** interactive visualizations |
| KPI Cards | **40+** configurable metrics |
| AI Features | **9** distinct AI-powered tools |
| Database Models | **6** SQLAlchemy models |
| Migrations | Auto-applied on startup via Alembic |
| AI Providers | **4** with automatic fallback |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Frontend (Vercel)                        │
│                  React 19 · Vite 8 · MUI 9 · Recharts          │
│                                                                 │
│   ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐         │
│   │Dashboard │ │Customers │ │  Tasks   │ │ Settings │         │
│   │19 charts │ │  CRUD +  │ │  Kanban  │ │ AI, KPI, │         │
│   │ 40+ KPIs │ │  Drawer  │ │ Calendar │ │  Theme   │         │
│   └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘         │
│        └────────────┴────────────┴────────────┘                │
│                          │ Axios + JWT refresh                 │
└──────────────────────────┼─────────────────────────────────────┘
                           │ HTTPS
┌──────────────────────────┼─────────────────────────────────────┐
│                    Backend (Render)                             │
│              FastAPI · SQLAlchemy · Alembic · Pydantic          │
│                                                                 │
│   ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐         │
│   │   Auth   │ │Customer  │ │Analytics │ │ Settings │         │
│   │JWT + IP  │ │  CRUD +  │ │ 19 chart │ │ AI, KPI, │         │
│   │rate limit│ │  scoring │ │  engines │ │  theme   │         │
│   └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘         │
│        └────────────┴────────────┴────────────┘                │
│                          │                                      │
│              ┌───────────┴───────────┐                         │
│              │   AI Provider Chain   │                         │
│              │ Groq → OpenRouter →   │                         │
│              │ Cerebras → Gemini     │                         │
│              └───────────┬───────────┘                         │
│                          │                                      │
└──────────────────────────┼─────────────────────────────────────┘
                           │
┌──────────────────────────┼─────────────────────────────────────┐
│               PostgreSQL (Neon)                                 │
│         customers · tasks · notes · activity_logs · users · settings │
│                     Alembic migrations                          │
└─────────────────────────────────────────────────────────────────┘
```

### Request Flow

1. **User action** → React component calls `api.get/post`
2. **Axios interceptor** attaches JWT access token from localStorage
3. **FastAPI middleware** validates CORS, routes to endpoint
4. **`get_current_user`** decodes JWT, checks token type is `"access"`, fetches user
5. **Business logic** runs (auto-scoring, smart priority, analytics computation)
6. **AI calls** (if triggered) hit the provider chain: Groq → OpenRouter → Cerebras → Gemini
7. **Response** returned → frontend updates state → UI re-renders

---

## Live Demo

- **Frontend:** [sales-mind-ai-lemon.vercel.app](https://sales-mind-ai-lemon.vercel.app)
- **Backend API:** [salesmindai.onrender.com](https://salesmindai.onrender.com)
- **Login:** `demo` / `Demo1234!`

## Screenshots

### Login

![Login](docs/screenshots/Login.png)

### Dashboard

| | |
|---|---|
| ![Dashboard 1](docs/screenshots/Dashboard-1.png) | ![Dashboard 2](docs/screenshots/Dashboard-2.png) |
| ![Dashboard 3](docs/screenshots/Dashboard-3.png) | ![Dashboard 4](docs/screenshots/Dashboard-4.png) |
| ![Dashboard 5](docs/screenshots/Dashboard-5.png) | ![Dashboard 6](docs/screenshots/Dashboard-6.png) |
| ![Dashboard 7](docs/screenshots/Dashboard-7.png) | ![Dashboard 8](docs/screenshots/Dashboard-8.png) |

### Customers

| | |
|---|---|
| ![Customer List](docs/screenshots/Customers.png) | ![Customer Drawer](docs/screenshots/Customer-Drawer.png) |
| ![Customer Notes](docs/screenshots/Customer-Notes.png) | ![Customer Tasks](docs/screenshots/Customer-Tasks.png) |
| ![Add Customer](docs/screenshots/Add-Customer.png) | ![Edit Customer](docs/screenshots/Edit-Customer.png) |

### Tasks

| | |
|---|---|
| ![Tasks View 1](docs/screenshots/Tasks-Format-1.png) | ![Tasks View 2](docs/screenshots/Tasks-Format-2.png) |
| ![Create Task](docs/screenshots/Create-Task.png) | |

### AI Features

| | |
|---|---|
| ![AI Features](docs/screenshots/AI-Features.png) | ![AI Insights 1](docs/screenshots/AI-Insights-1.png) |
| ![AI Insights 2](docs/screenshots/AI-Insights-2.png) | |

### Settings

| | |
|---|---|
| ![Settings 1](docs/screenshots/Settings-1.png) | ![Settings 2](docs/screenshots/Settings-2.png) |
| ![Settings 3](docs/screenshots/Settings-3.png) | |

### Import & Export

| | |
|---|---|
| ![Importer](docs/screenshots/Uploader.png) | ![Exporter](docs/screenshots/Exporter.png) |

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite 8, MUI 9, Recharts, Axios |
| Backend | FastAPI, SQLAlchemy 2.0, Pydantic v2, Alembic |
| Database | PostgreSQL (Neon) |
| Auth | JWT access/refresh tokens, bcrypt |
| AI | Groq, OpenRouter, Cerebras, Gemini (auto-fallback) |
| Deployment | Vercel (frontend), Render (backend) |

## Features

### CRM Core
- Full customer CRUD with search, filter, and stage-based pipeline
- Task management with smart priority auto-assignment
- Notes and activity logging on all operations
- CSV/XLSX import and export with validation preview
- Global search modal across customers, tasks, and notes

### Dashboard & Analytics
- 40+ configurable KPI cards with drag-to-reorder
- 19 interactive charts: revenue trends, pipeline funnel, conversion funnel, customer growth, won/lost trends, revenue forecasts, stage conversion, activity heatmap, and more
- Click-to-filter on any chart — filters cascade across KPIs and other charts
- Configurable via Settings: toggle individual KPIs and charts, set date ranges

### AI-Powered Insights (Multi-Provider)
- **Lead scoring** — deterministic + AI-scored, auto-computed on customer create/update
- **Follow-up email generator** — professional emails with copy-to-clipboard
- **Customer health analysis** — risk factors, positive signals, health score
- **Next best action** — stage-aware recommendations
- **Meeting summary** — summarise notes into action items, auto-create tasks
- **CRM assistant** — ask questions about your data in natural language
- **Sales insights** — AI-generated priority insights from pipeline data
- **Task suggestions** — stage-aware task recommendations
- **Follow-up suggestions** — auto-detect inactive leads needing attention

### Multi-Provider AI Fallback
When `AI_PROVIDER=auto`, the system tries providers in order:

```
Groq (fastest) → OpenRouter (free tier) → Cerebras → Gemini
```

Each provider is tried in sequence. If one fails or has no API key, the next is used automatically. Select a specific provider in Settings to override.

| Provider | Model | Notes |
|----------|-------|-------|
| Groq | `llama-3.3-70b-versatile` | Primary, fastest |
| OpenRouter | `openrouter/free` | Free tier auto-router |
| Cerebras | `gpt-oss-120b` | Requires paid plan |
| Gemini | `gemini-2.0-flash` | Google AI fallback |

### Security
- JWT access tokens (1 hour) with refresh token rotation (7 days)
- Refresh tokens rejected on protected endpoints
- IP-based rate limiting on login (5 attempts / 5 minutes)
- File upload size limit (5 MB)
- Per-user data isolation — customers, tasks, and activities scoped to authenticated user
- CORS restricted to configured origins
- Auto-migration on startup — no manual steps required

## Quick Start

### Prerequisites

- Python 3.12+
- Node.js 18+
- PostgreSQL (local or Neon)

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
# source .venv/bin/activate   # macOS/Linux
pip install -r requirements.txt
cp .env.example .env          # Configure at least DATABASE_URL, SECRET_KEY, and one AI key
alembic upgrade head
python seed.py                # Optional: creates demo user + 15 customers
uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
# Create .env with VITE_API_URL=http://127.0.0.1:8000
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) and log in with `demo` / `Demo1234!`.

## Environment Variables

### Backend (Render)

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | Neon PostgreSQL connection string (`?sslmode=require`) |
| `SECRET_KEY` | Yes | JWT signing secret — generate with `python -c "import secrets; print(secrets.token_urlsafe(64))"` |
| `CORS_ORIGINS` | Yes | Comma-separated allowed origins (include your Vercel URL) |
| `AI_PROVIDER` | No | `auto` (default), `groq`, `openrouter`, `cerebras`, or `gemini` |
| `GROQ_API_KEY` | No* | Groq API key |
| `OPENROUTER_API_KEY` | No* | OpenRouter API key |
| `CEREBRAS_API_KEY` | No* | Cerebras API key |
| `GEMINI_API_KEY` | No* | Google Gemini API key |
| `ADMIN_SECRET_KEY` | No | Key for admin seed endpoint |

\* At least one AI key is needed for AI features.

### Frontend (Vercel)

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_API_URL` | Yes | Backend API URL (e.g., `https://your-app.onrender.com`) |

## Deployment

### 1. Neon PostgreSQL

1. Create a free database at [neon.tech](https://neon.tech)
2. Copy the connection string with `?sslmode=require`

### 2. Render (Backend)

1. Connect your GitHub repo at [render.com](https://render.com)
2. Create a new **Web Service**
3. Set the environment variables from the table above
4. Build command: `pip install -r requirements.txt`
5. Start command: `alembic upgrade head && gunicorn app.main:app --workers 4 --worker-class uvicorn.workers.UvicornWorker --bind 0.0.0.0:$PORT`

Migrations run automatically on every startup.

### 3. Vercel (Frontend)

1. Import repo at [vercel.com](https://vercel.com)
2. Set `VITE_API_URL` to your Render backend URL
3. Deploy

## Project Structure

```
SalesMindAI/
├── backend/
│   ├── app/
│   │   ├── api/              # Route handlers
│   │   │   ├── auth.py       # Register, login, refresh
│   │   │   ├── customer.py   # Customer CRUD + AI scoring
│   │   │   ├── task.py       # Task CRUD + smart priority
│   │   │   ├── note.py       # Notes CRUD
│   │   │   ├── ai.py         # AI endpoints (score, email, health, etc.)
│   │   │   ├── analytics.py  # Dashboard analytics & KPIs
│   │   │   ├── settings.py   # User settings
│   │   │   ├── activity_log.py  # Activity logs
│   │   │   └── import_export.py  # CSV/XLSX import & export
│   │   ├── models/           # SQLAlchemy models
│   │   ├── schemas/          # Pydantic schemas
│   │   ├── services/
│   │   │   ├── ai_provider.py    # Multi-provider AI fallback chain
│   │   │   └── automations.py    # Deterministic lead scoring & suggestions
│   │   └── database/         # DB engine & session
│   ├── alembic/              # Database migrations
│   ├── seed.py               # Demo data seeder
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── pages/            # Dashboard, Customers, Tasks, Settings, Login
│   │   ├── components/       # 35 components (charts, forms, drawers, AI panels)
│   │   ├── contexts/         # Auth, Toast, Settings, Sidebar contexts
│   │   ├── hooks/            # useDebounce, useCurrencyFormatter
│   │   ├── services/         # Axios API client with token refresh
│   │   └── config/           # Chart theme, KPI definitions
│   └── package.json
├── render.yaml               # Render deployment config
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | Login (rate-limited) |
| POST | `/auth/refresh` | Refresh access token |
| GET/POST | `/customers/` | List / create customers |
| GET/PUT/DELETE | `/customers/{id}` | Customer CRUD |
| GET/POST | `/tasks/` | List / create tasks |
| PUT/DELETE | `/tasks/{id}` | Update / delete task |
| GET | `/notes/customer/{id}` | Customer notes |
| GET | `/activity-logs/` | Activity logs |
| GET | `/analytics/` | Dashboard analytics |
| GET/PUT | `/settings/` | User settings |
| POST | `/customers/import` | Preview CSV/XLSX import |
| POST | `/customers/import/confirm` | Confirm import |
| GET | `/customers/export/csv` | Export CSV |
| GET | `/customers/export/xlsx` | Export XLSX |
| POST | `/ai/customers/{id}/lead-score` | AI lead scoring |
| POST | `/ai/customers/{id}/follow-up-email` | AI email generator |
| POST | `/ai/customers/{id}/health` | AI health analysis |
| POST | `/ai/customers/{id}/next-action` | AI next action |
| POST | `/ai/customers/{id}/meeting-summary` | AI meeting summary |
| POST | `/ai/customers/{id}/assistant` | Per-customer AI assistant |
| POST | `/ai/assistant` | Global CRM assistant |
| POST | `/ai/insights` | AI sales insights |
| POST | `/ai/task-suggestion` | AI task suggestion |
| GET | `/ai/follow-up-suggestions` | Follow-up suggestions |

## License

MIT
