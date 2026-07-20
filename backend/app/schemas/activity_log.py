from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class ActivityLogResponse(BaseModel):
    id: int
    action: str
    details: Optional[str] = None
    created_at: datetime
    user_id: int

    class Config:
        from_attributes = True
