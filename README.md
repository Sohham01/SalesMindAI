# SalesMindAI

AI-powered CRM with pipeline management, automated lead scoring, and intelligent sales insights.

## Live Demo

- **Frontend:** [sales-mind-ai-lemon.vercel.app](https://sales-mind-ai-lemon.vercel.app)
- **Backend API:** [salesmindai.onrender.com](https://salesmindai.onrender.com)
- **Login:** `demo` / `Demo1234!`

## Screenshots

### Login & Dashboard

| | |
|---|---|
| ![Login](docs/screenshots/01-login.png) | ![Dashboard Overview](docs/screenshots/02-dashboard.png) |
| ![Dashboard Charts](docs/screenshots/03-dashboard-charts.png) | ![Pipeline Funnel](docs/screenshots/23-pipeline-funnel.png) |
| ![Revenue Charts](docs/screenshots/24-revenue-charts.png) | ![Full Overview](docs/screenshots/25-overview.png) |

### Customers & Pipeline

| | |
|---|---|
| ![Customer List](docs/screenshots/04-customers.png) | ![Customer Drawer](docs/screenshots/05-customer-drawer.png) |
| ![Customer AI Panel](docs/screenshots/06-customer-ai.png) | ![Activity Heatmap](docs/screenshots/18-activity-heatmap.png) |

### AI Features

| | |
|---|---|
| ![AI Workspace](docs/screenshots/10-ai-workspace.png) | ![AI Insights](docs/screenshots/11-ai-insights.png) |
| ![Lead Score](docs/screenshots/12-lead-score.png) | ![Email Generator](docs/screenshots/13-email-generator.png) |
| ![Health Analysis](docs/screenshots/14-health-analysis.png) | ![Next Action](docs/screenshots/15-next-action.png) |
| ![Meeting Summary](docs/screenshots/16-meeting-summary.png) | ![Follow-up Suggestions](docs/screenshots/17-followup-suggestions.png) |

### Tasks, Settings & Import/Export

| | |
|---|---|
| ![Tasks](docs/screenshots/07-tasks.png) | ![Settings](docs/screenshots/08-settings.png) |
| ![AI Provider Settings](docs/screenshots/09-ai-settings.png) | ![Import Dialog](docs/screenshots/19-import-dialog.png) |
| ![Export Dialog](docs/screenshots/20-export-dialog.png) | ![Search Modal](docs/screenshots/21-search-modal.png) |
| ![Dark Mode](docs/screenshots/22-dark-mode.png) | |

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
