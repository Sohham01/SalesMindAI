import sys
import os
from datetime import datetime, timedelta, timezone
import random

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from dotenv import load_dotenv
load_dotenv()

from app.database.database import SessionLocal, engine
from app.database.database import Base
from app.models.user import User
from app.models.customer import Customer
from app.models.task import Task
from app.models.note import Note
from app.models.settings import Settings
from app.security import hash_password

DEMO_USERNAME = "demo"
DEMO_EMAIL = "demo@salesmind.ai"
DEMO_PASSWORD = "Demo1234!"

SAMPLE_CUSTOMERS = [
    {"name": "Acme Corp", "email": "contact@acme.com", "city": "New York", "company": "Acme Corp", "industry": "Technology", "source": "Website", "priority": "High", "lead_status": "Qualified", "revenue": 85000, "phone": "+1-555-0101"},
    {"name": "GlobalTech Solutions", "email": "sales@globaltech.com", "city": "San Francisco", "company": "GlobalTech Solutions", "industry": "Technology", "source": "Referral", "priority": "High", "lead_status": "Proposal", "revenue": 120000, "phone": "+1-555-0102"},
    {"name": "Pinnacle Industries", "email": "info@pinnacle.com", "city": "Chicago", "company": "Pinnacle Industries", "industry": "Manufacturing", "source": "LinkedIn", "priority": "Medium", "lead_status": "Contacted", "revenue": 45000, "phone": "+1-555-0103"},
    {"name": "Horizon Media", "email": "hello@horizonmedia.com", "city": "Los Angeles", "company": "Horizon Media", "industry": "Media", "source": "Cold Call", "priority": "Medium", "lead_status": "New", "revenue": 30000, "phone": "+1-555-0104"},
    {"name": "BlueStar Health", "email": "partnerships@bluestar.com", "city": "Boston", "company": "BlueStar Health", "industry": "Healthcare", "source": "Website", "priority": "High", "lead_status": "Negotiation", "revenue": 200000, "phone": "+1-555-0105"},
    {"name": "Nova Financial", "email": "deals@novafinancial.com", "city": "New York", "company": "Nova Financial", "industry": "Finance", "source": "Referral", "priority": "High", "lead_status": "Won", "revenue": 150000, "phone": "+1-555-0106"},
    {"name": "GreenLeaf Energy", "email": "info@greenleaf.com", "city": "Denver", "company": "GreenLeaf Energy", "industry": "Energy", "source": "Trade Show", "priority": "Low", "lead_status": "Contacted", "revenue": 25000, "phone": "+1-555-0107"},
    {"name": "Apex Education", "email": "admin@apexedu.com", "city": "Austin", "company": "Apex Education", "industry": "Education", "source": "Website", "priority": "Medium", "lead_status": "Qualified", "revenue": 55000, "phone": "+1-555-0108"},
    {"name": "Quantum Logistics", "email": "ops@quantumlogistics.com", "city": "Houston", "company": "Quantum Logistics", "industry": "Logistics", "source": "LinkedIn", "priority": "Low", "lead_status": "Won", "revenue": 72000, "phone": "+1-555-0109"},
    {"name": "Silverline Retail", "email": "buy@silverline.com", "city": "Miami", "company": "Silverline Retail", "industry": "Retail", "source": "Cold Call", "priority": "Medium", "lead_status": "Lost", "revenue": 40000, "phone": "+1-555-0110"},
    {"name": "Titan Manufacturing", "email": "orders@titanmfg.com", "city": "Detroit", "company": "Titan Manufacturing", "industry": "Manufacturing", "source": "Referral", "priority": "High", "lead_status": "Proposal", "revenue": 180000, "phone": "+1-555-0111"},
    {"name": "CloudNine SaaS", "email": "sales@cloudninesaas.com", "city": "Seattle", "company": "CloudNine SaaS", "industry": "Technology", "source": "Website", "priority": "Medium", "lead_status": "Contacted", "revenue": 65000, "phone": "+1-555-0112"},
    {"name": "Prime Consulting", "email": "engage@primeconsulting.com", "city": "San Francisco", "company": "Prime Consulting", "industry": "Consulting", "source": "Trade Show", "priority": "Low", "lead_status": "New", "revenue": 20000, "phone": "+1-555-0113"},
    {"name": "Velocity Sports", "email": "partners@velocitysports.com", "city": "Portland", "company": "Velocity Sports", "industry": "Sports", "source": "LinkedIn", "priority": "Medium", "lead_status": "Qualified", "revenue": 35000, "phone": "+1-555-0114"},
    {"name": "Meridian Real Estate", "email": "invest@meridianre.com", "city": "Dallas", "company": "Meridian Real Estate", "industry": "Real Estate", "source": "Referral", "priority": "High", "lead_status": "Won", "revenue": 250000, "phone": "+1-555-0115"},
]

SAMPLE_TASKS = [
    {"title": "Follow up on proposal", "task_type": "Email", "status": "Pending", "priority": "High"},
    {"title": "Demo call with Acme Corp", "task_type": "Meeting", "status": "Completed", "priority": "High"},
    {"title": "Send pricing sheet", "task_type": "Email", "status": "Pending", "priority": "Medium"},
    {"title": "Initial discovery call", "task_type": "Call", "status": "Completed", "priority": "Medium"},
    {"title": "Contract review", "task_type": "Todo", "status": "Pending", "priority": "High"},
    {"title": "Quarterly business review", "task_type": "Meeting", "status": "Pending", "priority": "Medium"},
    {"title": "Send follow-up email", "task_type": "Email", "status": "Pending", "priority": "Low"},
    {"title": "Product demo", "task_type": "Meeting", "status": "Completed", "priority": "High"},
    {"title": "Negotiate terms", "task_type": "Call", "status": "Pending", "priority": "High"},
    {"title": "Onboarding plan", "task_type": "Todo", "status": "Pending", "priority": "Medium"},
]


def seed():
    db = SessionLocal()
    try:
        existing = db.query(User).filter(User.username == DEMO_USERNAME).first()
        if existing:
            print(f"User '{DEMO_USERNAME}' already exists. Skipping seed.")
            return

        user = User(
            username=DEMO_USERNAME,
            email=DEMO_EMAIL,
            hashed_password=hash_password(DEMO_PASSWORD),
        )
        db.add(user)
        db.flush()

        settings = Settings(
            user_id=user.id,
            theme="system",
            default_task_view="list",
            ai_enabled="true",
            currency="USD",
        )
        db.add(settings)

        customers = []
        now = datetime.now(timezone.utc)
        for i, c_data in enumerate(SAMPLE_CUSTOMERS):
            created_offset = timedelta(days=random.randint(5, 90))
            customer = Customer(
                name=c_data["name"],
                email=c_data["email"],
                city=c_data["city"],
                company=c_data["company"],
                industry=c_data["industry"],
                source=c_data["source"],
                priority=c_data["priority"],
                lead_status=c_data["lead_status"],
                revenue=c_data["revenue"],
                phone=c_data["phone"],
                user_id=user.id,
                created_at=now - created_offset,
            )
            db.add(customer)
            customers.append(customer)

        db.flush()

        for i, t_data in enumerate(SAMPLE_TASKS):
            customer = customers[i % len(customers)]
            due_offset = timedelta(days=random.randint(-5, 14))
            task = Task(
                title=t_data["title"],
                task_type=t_data["task_type"],
                status=t_data["status"],
                priority=t_data["priority"],
                customer_id=customer.id,
                user_id=user.id,
                created_at=now - timedelta(days=random.randint(1, 30)),
                due_date=now + due_offset,
            )
            db.add(task)

        db.commit()
        print(f"Seed complete!")
        print(f"  Demo user: {DEMO_USERNAME} / {DEMO_PASSWORD}")
        print(f"  {len(SAMPLE_CUSTOMERS)} customers, {len(SAMPLE_TASKS)} tasks created")

    except Exception as e:
        db.rollback()
        print(f"Seed failed: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    print("Creating tables...")
    Base.metadata.create_all(bind=engine)
    print("Seeding demo data...")
    seed()
