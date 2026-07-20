from pydantic import BaseModel
from datetime import datetime

class NoteCreate(BaseModel):
    content: str
    customer_id: int

class NoteResponse(BaseModel):
    id: int
    content: str
    customer_id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True
