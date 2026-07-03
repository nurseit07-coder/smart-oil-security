from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app.models.company import Company
from app.models.alert import Alert
from app.auth import get_current_user
from pydantic import BaseModel
import httpx, os

router = APIRouter()
ML_SERVICE_URL = os.getenv("ML_SERVICE_URL", "http://ml-service:8001")

class CompanyCreate(BaseModel):
    name: str
    bin: str
    field_name: str
    production_volume: float
    reported_volume: float

class CompanyOut(BaseModel):
    id: int
    name: str
    bin: str
    field_name: str
    region: str
    production_volume: float
    reported_volume: float
    risk_score: float
    status: str
    class Config:
        from_attributes = True

@router.get("/", response_model=List[CompanyOut])
def list_companies(skip: int = 0, limit: int = 100, db: Session = Depends(get_db),
                   user=Depends(get_current_user)):
    return db.query(Company).offset(skip).limit(limit).all()

@router.post("/", response_model=CompanyOut)
def create_company(data: CompanyCreate, db: Session = Depends(get_db),
                   user=Depends(get_current_user)):
    company = Company(**data.dict())
    db.add(company)
    db.commit()
    db.refresh(company)
    return company

@router.get("/{company_id}", response_model=CompanyOut)
def get_company(company_id: int, db: Session = Depends(get_db),
                user=Depends(get_current_user)):
    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    return company

@router.post("/{company_id}/analyze")
async def analyze_company(company_id: int, db: Session = Depends(get_db),
                           user=Depends(get_current_user)):
    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")

    try:
        async with httpx.AsyncClient() as client:
            resp = await client.post(f"{ML_SERVICE_URL}/predict", json={
                "production_volume": company.production_volume,
                "reported_volume": company.reported_volume,
                "field_name": company.field_name,
            }, timeout=10)
        result = resp.json()
    except Exception:
        result = {"risk_score": 50.0, "anomaly": False, "reason": "ML service unavailable"}

    company.risk_score = result["risk_score"]
    db.commit()

    if result["risk_score"] >= 60:
        alert = Alert(
            company_id=company.id,
            company_name=company.name,
            alert_type="volume_anomaly",
            description=result.get("reason", "Anomaly detected"),
            risk_score=result["risk_score"],
            status="new"
        )
        db.add(alert)
        db.commit()

    return {"company_id": company_id, "risk_score": result["risk_score"],
            "anomaly": result.get("anomaly", False), "reason": result.get("reason")}

@router.post("/analyze-all")
async def analyze_all(db: Session = Depends(get_db), user=Depends(get_current_user)):
    companies = db.query(Company).all()
    results = []
    for company in companies:
        try:
            async with httpx.AsyncClient() as client:
                resp = await client.post(f"{ML_SERVICE_URL}/predict", json={
                    "production_volume": company.production_volume,
                    "reported_volume": company.reported_volume,
                    "field_name": company.field_name,
                }, timeout=5)
            result = resp.json()
        except Exception:
            result = {"risk_score": round(abs(company.production_volume - company.reported_volume) / max(company.production_volume, 1) * 100, 1), "anomaly": False, "reason": "Calculated locally"}

        company.risk_score = result["risk_score"]
        if result["risk_score"] >= 60:
            existing = db.query(Alert).filter(Alert.company_id == company.id, Alert.status == "new").first()
            if not existing:
                alert = Alert(
                    company_id=company.id,
                    company_name=company.name,
                    alert_type="volume_anomaly",
                    description=result.get("reason", "Anomaly detected by ML model"),
                    risk_score=result["risk_score"],
                    status="new"
                )
                db.add(alert)
        results.append({"company": company.name, "risk_score": result["risk_score"]})
    db.commit()
    return {"analyzed": len(results), "results": results}
