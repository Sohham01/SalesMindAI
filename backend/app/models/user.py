from sqlalchemy import Column, Integer, String
from sqlalchemy.orm import relationship
from app.database.database import Base

class User(Base):

    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    username = Column(String, unique=True)

    email = Column(String, unique=True)

    hashed_password = Column(String)

    settings_record = relationship("Settings", back_populates="owner", uselist=False)

    customers = relationship("Customer", back_populates="owner", cascade="all, delete-orphan")