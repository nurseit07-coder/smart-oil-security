from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.routers import auth, companies, alerts, users
from app import seed

app = FastAPI(
    title="Smart Oil Security API",
    description="System for monitoring oil companies of Mangystau Region",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup():
    Base.metadata.create_all(bind=engine)
    seed.run()

app.include_router(auth.router, prefix="/auth", tags=["Authentication"])
app.include_router(users.router, prefix="/users", tags=["Users"])
app.include_router(companies.router, prefix="/companies", tags=["Companies"])
app.include_router(alerts.router, prefix="/alerts", tags=["Alerts"])

@app.get("/", tags=["Health"])
def root():
    return {"message": "Smart Oil Security API is running", "status": "ok"}

@app.get("/health", tags=["Health"])
def health():
    return {"status": "ok"}
