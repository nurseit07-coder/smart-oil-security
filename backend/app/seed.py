from app.database import SessionLocal
from app.models.user import User
from app.models.company import Company
from app.auth import hash_password

def run():
    db = SessionLocal()
    try:
        if db.query(User).count() > 0:
            return

        # Default users
        users = [
            User(full_name="Admin User", email="admin@der.kz", hashed_password=hash_password("admin123"), role="admin"),
            User(full_name="Nurseit Zhyzbay", email="nurseit@der.kz", hashed_password=hash_password("pass123"), role="investigator"),
            User(full_name="Inspector Aibek", email="inspector@der.kz", hashed_password=hash_password("pass123"), role="inspector"),
        ]
        db.add_all(users)

        # Sample oil companies of Mangystau
        companies = [
            Company(name="KarazhanbаsMunai LLP", bin="040640005055", field_name="Karazhanbasmunai",
                    production_volume=45000, reported_volume=44200, risk_score=12.0),
            Company(name="Ozenmunaigas JSC", bin="020340002271", field_name="Uzen",
                    production_volume=38000, reported_volume=31500, risk_score=78.5),
            Company(name="Zhetybai Oil LLP", bin="110440007132", field_name="Zhetybai",
                    production_volume=12000, reported_volume=11800, risk_score=8.0),
            Company(name="Mangistaumunaigaz JSC", bin="050540003321", field_name="Buzachi North",
                    production_volume=22000, reported_volume=18000, risk_score=65.2),
            Company(name="Caspian Energy Group", bin="130240009876", field_name="Arman",
                    production_volume=9500, reported_volume=9450, risk_score=5.5),
            Company(name="NorthCaspian Oil LLP", bin="080140004512", field_name="Kenbai",
                    production_volume=15000, reported_volume=11200, risk_score=82.3),
        ]
        db.add_all(companies)
        db.commit()
        print("✅ Seed data created successfully")
    except Exception as e:
        print(f"Seed error: {e}")
        db.rollback()
    finally:
        db.close()
