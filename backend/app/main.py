from fastapi import FastAPI

from app.database.database import Base, engine
from app.models.customer import Customer
from app.api.customer import router as customer_router

Base.metadata.create_all(bind=engine)

app = FastAPI()

app.include_router(customer_router)

@app.get("/")
def home():
    return {
        "message": "SalesMind AI Backend Running"
    }