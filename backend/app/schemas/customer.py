from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional

class CustomerCreate(BaseModel):
    name: str
    email: EmailStr
    city: Optional[str] = None
    phone: Optional[str] = None
    company: Optional[str] = None
    industry: Optional[str] = None
    source: Optional[str] = None
    priority: Optional[str] = None
    lead_status: Optional[str] = None
    revenue: Optional[float] = 0.0

class CustomerUpdate(BaseModel):
    name: str
    email: EmailStr
    city: Optional[str] = None
    phone: Optional[str] = None
    company: Optional[str] = None
    industry: Optional[str] = None
    source: Optional[str] = None
    priority: Optional[str] = None
    lead_status: Optional[str] = None
    revenue: Optional[float] = 0.0

class CustomerResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    city: Optional[str] = None
    phone: Optional[str] = None
    company: Optional[str] = None
    industry: Optional[str] = None
    source: Optional[str] = None
    priority: Optional[str] = None
    lead_status: Optional[str] = None
    revenue: float
    lead_score: int = 0
    lead_score_reasons: Optional[str] = None
    next_best_action: Optional[str] = None
    user_id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True