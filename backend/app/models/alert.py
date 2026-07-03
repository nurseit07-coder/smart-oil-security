from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.sql import func
from app.database import Base

class Alert(Base):
    __tablename__ = "alerts"
    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"))
    company_name = Column(String)
    alert_type = Column(String)   # volume_anomaly, route_anomaly, balance_anomaly
    description = Column(String)
    risk_score = Column(Float)
    status = Column(String, default="new")  # new, in_progress, closed
    created_at = Column(DateTime(timezone=True), server_default=func.now())
