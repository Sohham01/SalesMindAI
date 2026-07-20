from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database.database import Base, engine

from app.api.customer import router as customer_router
from app.api.auth import router as auth_router
from app.api.task import router as task_router
from app.api.note import router as note_router
from app.api.activity_log import router as activity_router
from app.api.ai import router as ai_router

from app.models.customer import Customer
from app.models.user import User
from app.models.task import Task
from app.models.note import Note
from app.models.activity_log import ActivityLog

Base.metadata.create_all(bind=engine)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(customer_router)
app.include_router(auth_router)
app.include_router(task_router)
app.include_router(note_router)
app.include_router(activity_router)
app.include_router(ai_router)

@app.get("/")
def home():
    return {
        "message": "SalesMind AI Backend Running"
    }
