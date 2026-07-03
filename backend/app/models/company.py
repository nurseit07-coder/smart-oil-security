from sqlalchemy import Column, Integer, String, Float, DateTime
from sqlalchemy.sql import func
from app.database import Base

class Company(Base):
    __tablename__ = "companies"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    bin = Column(String, unique=True)  # Business ID Number
    field_name = Column(String)        # Oil field name
    region = Column(String, default="Mangystau")
    production_volume = Column(Float, default=0.0)   # tonnes/month
    reported_volume = Column(Float, default=0.0)     # reported to regulator
    risk_score = Column(Float, default=0.0)           # 0-100
    status = Column(String, default="active")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
