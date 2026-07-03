from fastapi import FastAPI
from pydantic import BaseModel
import random

app = FastAPI(title="Smart Oil Security - ML Service", version="1.0.0")

class PredictRequest(BaseModel):
    production_volume: float
    reported_volume: float
    field_name: str = ""

class PredictResponse(BaseModel):
    risk_score: float
    anomaly: bool
    reason: str
    balance_diff_pct: float

@app.get("/health")
def health():
    return {"status": "ok", "service": "ml-service"}

@app.post("/predict", response_model=PredictResponse)
def predict(req: PredictRequest):
    """
    Simple rule-based anomaly detection model.
    In production this would be a trained ML model (Isolation Forest, etc.)
    """
    if req.production_volume <= 0:
        return PredictResponse(risk_score=0.0, anomaly=False, reason="No production data", balance_diff_pct=0.0)

    # Calculate material balance discrepancy
    diff = req.production_volume - req.reported_volume
    diff_pct = (diff / req.production_volume) * 100

    risk_score = 0.0
    reasons = []

    # Rule 1: Large volume discrepancy
    if diff_pct > 20:
        risk_score += 50
        reasons.append(f"Critical volume discrepancy: {diff_pct:.1f}% ({diff:.0f} tonnes unreported)")
    elif diff_pct > 10:
        risk_score += 30
        reasons.append(f"Significant volume discrepancy: {diff_pct:.1f}% ({diff:.0f} tonnes)")
    elif diff_pct > 5:
        risk_pct = diff_pct * 2
        risk_score += risk_pct
        reasons.append(f"Minor volume discrepancy: {diff_pct:.1f}%")
    elif diff_pct < -2:
        risk_score += 15
        reasons.append(f"Reported volume exceeds production: possible data manipulation")

    # Rule 2: Historical pattern simulation (in real system - time series)
    if req.production_volume > 30000 and diff_pct > 8:
        risk_score += 20
        reasons.append("High-volume field with consistent underreporting pattern")

    # Rule 3: Add slight randomness to simulate model variance
    noise = random.uniform(-3, 3)
    risk_score = max(0.0, min(100.0, risk_score + noise))

    anomaly = risk_score >= 60
    reason = "; ".join(reasons) if reasons else "No significant anomalies detected"

    return PredictResponse(
        risk_score=round(risk_score, 1),
        anomaly=anomaly,
        reason=reason,
        balance_diff_pct=round(diff_pct, 2)
    )

@app.get("/")
def root():
    return {"message": "ML Service is running"}
