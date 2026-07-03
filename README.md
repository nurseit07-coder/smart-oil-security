# 🛢️ Smart Oil Security

> System for monitoring oil-producing companies of Mangystau Region and detecting signs of illegal activity.

Developed as part of the industrial practice at the **Department of Economic Investigations of Mangystau Region (DER)**, Agency of the Republic of Kazakhstan for Financial Monitoring.

---

## 🏗️ Architecture

```
┌─────────────────┐     ┌──────────────────┐     ┌──────────────────┐
│   React Frontend │────▶│  FastAPI Backend  │────▶│  ML Service      │
│   (Port 3000)   │     │  (Port 8000)      │     │  (Port 8001)     │
└─────────────────┘     └────────┬─────────┘     └──────────────────┘
                                 │
                         ┌───────▼──────┐
                         │  PostgreSQL   │
                         │  (Port 5432)  │
                         └──────────────┘
```

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose installed

### Run
```bash
git clone https://github.com/YOUR_USERNAME/smart-oil-security.git
cd smart-oil-security
docker-compose up --build
```

Then open:
- **Frontend**: http://localhost:3000
- **Backend API docs**: http://localhost:8000/docs
- **ML Service docs**: http://localhost:8001/docs

### Default Credentials
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@der.kz | admin123 |
| Investigator | nurseit@der.kz | pass123 |
| Inspector | inspector@der.kz | pass123 |

---

## 🔍 Features

- **Dashboard** — KPI cards, risk score chart by company
- **Companies** — table of oil companies with material balance discrepancy analysis
- **Alerts** — anomaly alerts with status management (New → In Progress → Closed)
- **ML Analysis** — rule-based anomaly detection using material balance method
- **JWT Authentication** — role-based access control (Admin / Investigator / Inspector)

## 📊 ML Detection Method

The ML service uses the **material balance method**:

```
Balance Discrepancy (%) = (Production Volume - Reported Volume) / Production Volume × 100
```

Risk scoring rules:
- `> 20%` discrepancy → **High Risk (50+ points)**
- `10–20%` discrepancy → **Medium-High Risk (+30 points)**
- `5–10%` discrepancy → **Medium Risk**
- High volume + consistent underreporting → **+20 points**

Risk Score ≥ 60% triggers an automatic alert.

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Recharts |
| Backend | FastAPI, SQLAlchemy, PostgreSQL |
| ML Service | FastAPI (rule-based model) |
| Auth | JWT + bcrypt |
| DevOps | Docker, Docker Compose |

## 📁 Project Structure

```
smart-oil-security/
├── backend/           # FastAPI backend
│   └── app/
│       ├── models/    # SQLAlchemy models
│       ├── routers/   # API endpoints
│       ├── auth.py    # JWT authentication
│       └── seed.py    # Demo data
├── ml-service/        # ML anomaly detection service
├── frontend/          # React frontend
│   └── src/
│       ├── services/  # API calls
│       └── App.js     # Main application
└── docker-compose.yml
```

## 👨‍💻 Developer

**Zhyzbay Nurseit** — Backend Developer  
Astana IT University, Computer Science, IT-2404  
Industrial Practice @ DER Mangystau Region, 2026
