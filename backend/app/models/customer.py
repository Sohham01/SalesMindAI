from sqlalchemy import Column, Integer, String, Float, Text, ForeignKey, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database.database import Base


class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False)
    city = Column(String)
    phone = Column(String)
    company = Column(String)
    industry = Column(String)
    source = Column(String)
    priority = Column(String)  # Low, Medium, High
    lead_status = Column(String)  # New, Contacted, Qualified, Proposal, Won, Lost
    revenue = Column(Float, default=0.0)
    lead_score = Column(Integer, default=0)
    lead_score_reasons = Column(Text, nullable=True)
    next_best_action = Column(String, nullable=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())

    owner = relationship("User", back_populates="customers")
    tasks = relationship("Task", back_populates="customer", cascade="all, delete-orphan")
    notes = relationship("Note", back_populates="customer", cascade="all, delete-orphan")
