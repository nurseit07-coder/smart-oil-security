from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.alert import Alert
from app.auth import get_current_user
from pydantic import BaseModel

router = APIRouter()

class AlertOut(BaseModel):
    id: int
    company_id: int
    company_name: str
    alert_type: str
    description: str
    risk_score: float
    status: str
    class Config:
        from_attributes = True

@router.get("/", response_model=List[AlertOut])
def list_alerts(status: str = None, db: Session = Depends(get_db), user=Depends(get_current_user)):
    q = db.query(Alert)
    if status:
        q = q.filter(Alert.status == status)
    return q.order_by(Alert.id.desc()).all()

@router.patch("/{alert_id}/status")
def update_status(alert_id: int, status: str, db: Session = Depends(get_db), user=Depends(get_current_user)):
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert.status = status
    db.commit()
    return {"id": alert_id, "status": status}

@router.get("/stats")
def alert_stats(db: Session = Depends(get_db), user=Depends(get_current_user)):
    total = db.query(Alert).count()
    new = db.query(Alert).filter(Alert.status == "new").count()
    in_progress = db.query(Alert).filter(Alert.status == "in_progress").count()
    closed = db.query(Alert).filter(Alert.status == "closed").count()
    return {"total": total, "new": new, "in_progress": in_progress, "closed": closed}
