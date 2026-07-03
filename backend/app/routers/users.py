from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.auth import get_current_user, require_admin

router = APIRouter()

@router.get("/")
def list_users(db: Session = Depends(get_db), user=Depends(require_admin)):
    users = db.query(User).all()
    return [{"id": u.id, "full_name": u.full_name, "email": u.email, "role": u.role} for u in users]
