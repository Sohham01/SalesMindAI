from sqlalchemy import Column, Integer, String, Text, ForeignKey
from sqlalchemy.orm import relationship
from app.database.database import Base

class Settings(Base):
    __tablename__ = "settings"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    theme = Column(String, default="system")
    default_task_view = Column(String, default="list")
    ai_enabled = Column(String, default="true")
    currency = Column(String, default="USD")
    visible_kpis = Column(Text, nullable=True)
    visible_charts = Column(Text, nullable=True)
    ai_provider = Column(String, default="auto")

    owner = relationship("User", back_populates="settings_record")
