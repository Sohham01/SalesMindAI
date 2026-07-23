import os
import logging
from contextlib import asynccontextmanager

from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.database.database import SessionLocal

from app.api.customer import router as customer_router
from app.api.auth import router as auth_router
from app.api.task import router as task_router
from app.api.note import router as note_router
from app.api.activity_log import router as activity_router
from app.api.ai import router as ai_router
from app.api.settings import router as settings_router
from app.api.import_export import router as import_export_router
from app.api.analytics import router as analytics_router

from app.models.customer import Customer
from app.models.user import User
from app.models.task import Task
from app.models.note import Note
from app.models.activity_log import ActivityLog
from app.models.settings import Settings

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting SalesMind AI backend...")
    try:
        from alembic.config import Config
        from alembic import command as alembic_cmd
        alembic_cfg = Config("alembic.ini")
        alembic_cfg.set_main_option("script_location", "alembic")
        alembic_cmd.upgrade(alembic_cfg, "head")
        logger.info("Database migrations applied.")
    except Exception as e:
        logger.warning(f"Migration skipped: {e}")
    db = SessionLocal()
    try:
        users = db.query(User).all()
        for user in users:
            if not user.settings_record:
                settings = Settings(
                    user_id=user.id,
                    theme="system",
                    default_task_view="list",
                    ai_enabled="true",
                    currency="USD",
                )
                db.add(settings)
        db.commit()
        logger.info(f"Startup complete. {len(users)} user(s) found.")
    except Exception as e:
        logger.error(f"Startup error: {e}")
        db.rollback()
    finally:
        db.close()
    yield


app = FastAPI(title="SalesMind AI", lifespan=lifespan)

ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174",
    "https://sales-mind-ai-lemon.vercel.app",
]

env_origins = os.getenv("CORS_ORIGINS", "")
if env_origins:
    for origin in env_origins.split(","):
        origin = origin.strip()
        if origin and origin not in ALLOWED_ORIGINS:
            ALLOWED_ORIGINS.append(origin)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error. Please try again later."},
    )


app.include_router(customer_router)
app.include_router(auth_router)
app.include_router(task_router)
app.include_router(note_router)
app.include_router(activity_router)
app.include_router(ai_router)
app.include_router(settings_router)
app.include_router(import_export_router)
app.include_router(analytics_router)


@app.get("/")
def home():
    return {"message": "SalesMind AI Backend Running"}


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/admin/seed-demo-data")
async def seed_demo_data(request: Request):
    from datetime import datetime, timedelta, timezone
    import random
    from app.models.settings import Settings as SettingsModel
    from app.models.customer import Customer as CustomerModel

    auth = request.headers.get("X-Admin-Key", "")
    if auth != os.getenv("ADMIN_SECRET_KEY", ""):
        return JSONResponse(status_code=403, content={"detail": "Forbidden"})

    db = SessionLocal()
    try:
        user = db.query(User).filter(User.username == "demo").first()
        if not user:
            return {"detail": "No demo user"}

        customers = db.query(CustomerModel).filter(CustomerModel.user_id == user.id).all()
        now = datetime.now(timezone.utc)
        updated = 0
        for c in customers:
            if (c.revenue or 0) == 0:
                c.revenue = round(random.uniform(5000, 300000), 2)
                updated += 1
            if not c.industry:
                c.industry = random.choice(["Technology", "Healthcare", "Finance", "Manufacturing", "Retail", "Education"])
            if not c.source:
                c.source = random.choice(["Website", "Trade Show", "Email Campaign", "Referral", "LinkedIn", "Cold Call"])
            if not c.priority:
                c.priority = random.choice(["Low", "Medium", "High"])
            if not c.lead_status:
                c.lead_status = random.choice(["New", "Contacted", "Qualified", "Proposal", "Won", "Lost"])
            if not c.city:
                c.city = random.choice(["New York", "San Francisco", "Chicago", "Mumbai", "London"])
            if c.created_at and (now - c.created_at.replace(tzinfo=timezone.utc) if c.created_at.tzinfo is None else now - c.created_at).days < 3:
                c.created_at = now - timedelta(days=random.randint(10, 180))

        tasks_created = 0
        existing_tasks = db.query(Task).filter(Task.user_id == user.id).count()
        if existing_tasks < 5:
            task_customers = random.sample(customers, min(15, len(customers)))
            titles = ["Follow up on proposal", "Demo call", "Send pricing sheet", "Discovery call", "Contract review", "QBR", "Follow-up email", "Product demo", "Negotiate terms", "Onboarding plan", "Check-in call", "SLA review", "Case study prep", "Tech requirements", "Budget approval"]
            for i, c in enumerate(task_customers):
                t = Task(
                    title=titles[i % len(titles)],
                    task_type=random.choice(["Email", "Call", "Meeting", "Todo"]),
                    status=random.choice(["Pending", "Pending", "Completed"]),
                    priority=random.choice(["Low", "Medium", "High"]),
                    customer_id=c.id,
                    user_id=user.id,
                    created_at=now - timedelta(days=random.randint(1, 30)),
                    due_date=now + timedelta(days=random.randint(-5, 14)),
                )
                db.add(t)
                tasks_created += 1

        from app.models.activity_log import ActivityLog as ActivityLogModel
        existing_activities = db.query(ActivityLogModel).filter(ActivityLogModel.user_id == user.id).count()
        activities_created = 0
        if existing_activities < 50:
            activity_templates = [
                ("Customer Created", "Added {name} to pipeline"),
                ("Stage Updated", "{name} moved to {stage}"),
                ("Email Sent", "Follow-up email sent to {name}"),
                ("Call Completed", "Discovery call with {name}"),
                ("Meeting Scheduled", "Demo meeting with {name}"),
                ("Note Added", "Internal note on {name}"),
                ("Task Completed", "Completed follow-up for {name}"),
                ("Proposal Sent", "Sent proposal to {name}"),
                ("Contract Signed", "{name} signed the agreement"),
                ("Revenue Logged", "Recorded ${rev} revenue from {name}"),
            ]
            stages = ["New", "Contacted", "Qualified", "Proposal", "Negotiation", "Won", "Lost"]
            for _ in range(200):
                c = random.choice(customers)
                template = random.choice(activity_templates)
                action = template[0]
                details = template[1].format(
                    name=c.name,
                    stage=random.choice(stages),
                    rev=f"{random.randint(5000, 200000):,}",
                )
                act = ActivityLogModel(
                    action=action,
                    details=details,
                    user_id=user.id,
                    created_at=now - timedelta(days=random.randint(0, 179), hours=random.randint(0, 23), minutes=random.randint(0, 59)),
                )
                db.add(act)
                activities_created += 1

        db.commit()
        return {"updated_customers": updated, "tasks_created": tasks_created, "activities_created": activities_created, "total_customers": len(customers)}
    except Exception as e:
        logger.error(f"Seed failed: {e}", exc_info=True)
        db.rollback()
        return JSONResponse(status_code=500, content={"detail": "Seed failed. Check server logs for details."})
    finally:
        db.close()
