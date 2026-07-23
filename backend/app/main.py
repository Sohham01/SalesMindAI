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
