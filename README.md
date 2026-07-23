# SalesMindAI

AI-powered CRM with pipeline management, automated lead scoring, and intelligent sales insights.

## Tech Stack

- **Frontend:** React 19, Vite 8, MUI 9, Recharts
- **Backend:** FastAPI, SQLAlchemy, Alembic
- **Database:** PostgreSQL (Neon)
- **Deployment:** Vercel (frontend), Render (backend)

## Features

- Customer management with full CRUD
- Kanban & list task views with calendar
- Interactive analytics dashboard (15+ charts)
- AI lead scoring and follow-up suggestions
- CSV import/export
- AI email generator and meeting summaries (Gemini)
- JWT authentication with refresh tokens
- Dark/light theme support
- Global currency settings

## Quick Start

### Prerequisites

- Python 3.12+
- Node.js 18+
- PostgreSQL

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
pip install -r requirements.txt
cp .env.example .env          # Configure your .env
alembic upgrade head
python seed.py                # Optional: seed demo data
uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env          # Set VITE_API_URL
npm run dev
```

Default demo login: `demo` / `Demo1234!`

## Deployment

### 1. Neon PostgreSQL

1. Create a free database at [neon.tech](https://neon.tech)
2. Copy the connection string (with `?sslmode=require`)

### 2. Render (Backend)

1. Connect your GitHub repo at [render.com](https://render.com)
2. Create a new **Web Service**
3. Set environment variables:
   - `DATABASE_URL` — Neon connection string
   - `SECRET_KEY` — Run `python -c "import secrets; print(secrets.token_urlsafe(64))"`
   - `CORS_ORIGINS` — Your Vercel frontend URL
   - `GEMINI_API_KEY` — (optional)
4. Build command: `pip install -r requirements.txt`
5. Start command: `alembic upgrade head && gunicorn app.main:app --workers 4 --worker-class uvicorn.workers.UvicornWorker --bind 0.0.0.0:$PORT`

### 3. Vercel (Frontend)

1. Import repo at [vercel.com](https://vercel.com)
2. Set environment variable:
   - `VITE_API_URL` — Your Render backend URL (e.g., `https://your-app.onrender.com`)
3. Deploy

## Environment Variables

| Variable | Where | Description |
|----------|-------|-------------|
| `DATABASE_URL` | Render | Neon PostgreSQL connection string |
| `SECRET_KEY` | Render | JWT signing secret (64-char random string) |
| `CORS_ORIGINS` | Render | Comma-separated allowed origins |
| `GEMINI_API_KEY` | Render | Google Gemini API key (optional) |
| `VITE_API_URL` | Vercel | Backend API base URL |

## Project Structure

```
SalesMindAI/
├── backend/
│   ├── app/
│   │   ├── api/          # Route handlers
│   │   ├── models/       # SQLAlchemy models
│   │   ├── schemas/      # Pydantic schemas
│   │   ├── services/     # AI automations, Gemini
│   │   └── database/     # DB engine & session
│   ├── alembic/          # DB migrations
│   ├── seed.py           # Demo data seeder
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── pages/        # Route pages
│   │   ├── contexts/     # React contexts
│   │   ├── hooks/        # Custom hooks
│   │   ├── services/     # API clients
│   │   └── config/       # Theme, chart config
│   └── vercel.json
├── render.yaml
└── README.md
```

## License

MIT
