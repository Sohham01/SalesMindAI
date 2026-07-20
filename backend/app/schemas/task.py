from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = None
    due_date: Optional[datetime] = None
    task_type: Optional[str] = "Todo"
    customer_id: int

class TaskUpdate(BaseModel):
    title: str
    description: Optional[str] = None
    due_date: Optional[datetime] = None
    status: str
    task_type: str

class TaskResponse(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    due_date: Optional[datetime] = None
    status: str
    task_type: str
    customer_id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True
