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
from app.models.activity_log import ActivityLog
from app.models.settings import Settings
from app.security import hash_password

DEMO_USERNAME = "demo"
DEMO_EMAIL = "demo@salesmind.ai"
DEMO_PASSWORD = "Demo1234!"

SAMPLE_CUSTOMERS = [
    # name, email, city, company, industry, source, priority, lead_status, revenue, phone
    ("Acme Corp", "contact@acme.com", "New York", "Acme Corp", "Technology", "Website", "High", "Negotiation", 95000, "+1-555-0101"),
    ("Meridian Retail", "buy@meridianretail.com", "London", "Meridian Retail Group", "Retail", "Referral", "Medium", "Proposal", 42000, "+44-20-7946-0102"),
    ("BlueStar Health", "partnerships@bluestar.com", "Boston", "BlueStar Health Systems", "Healthcare", "Trade Show", "High", "Qualified", 180000, "+1-555-0103"),
    ("Nova Financial", "deals@novafinancial.com", "New York", "Nova Financial Partners", "Finance", "Website", "High", "Won", 150000, "+1-555-0104"),
    ("GreenLeaf Energy", "info@greenleafenergy.com", "Denver", "GreenLeaf Energy", "Energy", "Cold Call", "Low", "Contacted", 26000, "+1-555-0105"),
    ("Quantum Logistics", "ops@quantumlogistics.com", "Houston", "Quantum Logistics", "Logistics", "LinkedIn", "Medium", "Won", 72000, "+1-555-0106"),
    ("Silverline Retail", "hello@silverlineretail.com", "Miami", "Silverline Retail", "Retail", "Cold Call", "Low", "Lost", 30000, "+1-555-0107"),
    ("Titan Manufacturing", "orders@titanmfg.com", "Detroit", "Titan Manufacturing", "Manufacturing", "Referral", "High", "Negotiation", 210000, "+1-555-0108"),
    ("CloudNine SaaS", "sales@cloudninesaas.com", "Seattle", "CloudNine SaaS", "Technology", "Website", "Medium", "Contacted", 65000, "+1-555-0109"),
    ("Velocity Sports", "partners@velocitysports.com", "Portland", "Velocity Sports", "Sports", "LinkedIn", "Medium", "Qualified", 35000, "+1-555-0110"),
    ("Horizon Media", "hello@horizonmedia.com", "Los Angeles", "Horizon Media", "Media", "Email Campaign", "Low", "New", 40000, "+1-555-0111"),
    ("Apex Education", "admin@apexedu.com", "Austin", "Apex Education Group", "Education", "Trade Show", "Medium", "Proposal", 55000, "+1-555-0112"),
    ("Prime Consulting", "engage@primeconsulting.com", "San Francisco", "Prime Consulting", "Consulting", "Referral", "Low", "New", 20000, "+1-555-0113"),
    ("Pinnacle Industries", "info@pinnacleindustries.com", "Chicago", "Pinnacle Industries", "Manufacturing", "LinkedIn", "Medium", "Lead", 48000, "+1-555-0114"),
    ("BluePeak Tech", "hello@bluepeaktech.com", "Bengaluru", "BluePeak Technologies", "Technology", "Website", "High", "Qualified", 120000, "+91-80-4123-0115"),
    ("UrbanNest Realty", "invest@urbannest.com", "Mumbai", "UrbanNest Realty", "Real Estate", "Referral", "High", "Won", 250000, "+91-22-6120-0116"),
    ("Sunrise Textiles", "export@sunrisetextiles.com", "Ahmedabad", "Sunrise Textiles Ltd", "Manufacturing", "Email Campaign", "Medium", "Contacted", 58000, "+91-79-4890-0117"),
    ("Ganga Agro", "sales@gangaagro.com", "Patna", "Ganga Agro", "Agriculture", "Trade Show", "Low", "Lead", 15000, "+91-612-2200-0118"),
    ("Orbit Pharma", "procurement@orbitpharma.com", "Hyderabad", "Orbit Pharma", "Healthcare", "LinkedIn", "High", "Negotiation", 175000, "+91-40-6655-0119"),
    ("SwiftPay Fintech", "biz@swiftpay.in", "Pune", "SwiftPay Fintech", "Finance", "Website", "High", "Proposal", 140000, "+91-20-6600-0120"),
    ("Riya Fashion", "buy@riyafashion.com", "Jaipur", "Riya Fashion House", "Retail", "Referral", "Medium", "Contacted", 34000, "+91-141-4000-0121"),
    ("Zephyr Media", "ads@zephyrmedia.in", "Delhi", "Zephyr Media Group", "Media", "Email Campaign", "Medium", "Lead", 30000, "+91-11-4300-0122"),
    ("Kisan Agro", "procure@kisanagro.com", "Ludhiana", "Kisan Agro Industries", "Agriculture", "Cold Call", "Low", "Lost", 22000, "+91-161-5000-0123"),
    ("TerraX Energy", "deals@terraxenergy.com", "Kolkata", "TerraX Energy", "Energy", "Trade Show", "Medium", "Won", 85000, "+91-33-6600-0124"),
    ("ClearView Analytics", "engage@clearview.ai", "Gurgaon", "ClearView Analytics", "Technology", "Website", "High", "Qualified", 95000, "+91-124-4100-0125"),
]

SAMPLE_TASKS = [
    # title, task_type, status, priority
    ("Follow up on revised proposal", "Email", "Pending", "High"),
    ("Contract negotiation call", "Call", "Pending", "High"),
    ("Send pricing breakdown", "Email", "Pending", "Medium"),
    ("Initial discovery call", "Call", "Completed", "Medium"),
    ("Product demo for technical team", "Meeting", "Completed", "High"),
    ("Quarterly business review", "Meeting", "Pending", "Medium"),
    ("Prepare case study for prospect", "Todo", "Pending", "Low"),
    ("Demo call with BluePeak Tech", "Meeting", "Completed", "High"),
    ("Review SLA requirements", "Todo", "Pending", "Medium"),
    ("Follow-up email after trade show", "Email", "Pending", "Medium"),
    ("Budget approval follow-up", "Call", "Pending", "High"),
    ("Onboarding plan walkthrough", "Meeting", "Completed", "Medium"),
    ("Send contract for e-signature", "Email", "Pending", "High"),
    ("Technical requirements gathering", "Call", "Completed", "Medium"),
    ("Renewal check-in call", "Call", "Pending", "Low"),
    ("Schedule legal review", "Todo", "Pending", "Medium"),
    ("Negotiate annual pricing terms", "Call", "Pending", "High"),
    ("Send onboarding welcome kit", "Email", "Completed", "Low"),
]

SAMPLE_NOTES = [
    "Met the CTO at the trade show — very interested in the analytics module.",
    "Budget sign-off expected by end of the month. Decision maker is the VP Sales.",
    "Asked for references from existing customers in the same vertical.",
    "Concerned about integration effort. Provided the REST API docs.",
    "Competitor quote was lower but they liked our roadmap.",
    "Wants a pilot for 2 departments before the full rollout.",
]

SAMPLE_ACTIVITIES = [
    ("Email Sent", "Follow-up email sent to {name}"),
    ("Call Completed", "Discovery call with {name}"),
    ("Meeting Scheduled", "Demo meeting with {name}"),
    ("Proposal Sent", "Sent proposal to {name}"),
    ("Note Added", "Internal note on {name}"),
    ("Stage Updated", "{name} moved to {stage}"),
    ("Contract Signed", "{name} signed the agreement"),
    ("Revenue Logged", "Recorded ${rev} revenue from {name}"),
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

        now = datetime.now(timezone.utc)

        customers = []
        for i, (name, email, city, company, industry, source, priority, lead_status, revenue, phone) in enumerate(SAMPLE_CUSTOMERS):
            # Spread creation over the last 6 months so time-based charts have data
            created_offset = timedelta(days=random.randint(5, 180))
            customer = Customer(
                name=name,
                email=email,
                city=city,
                company=company,
                industry=industry,
                source=source,
                priority=priority,
                lead_status=lead_status,
                revenue=revenue,
                phone=phone,
                user_id=user.id,
                created_at=now - created_offset,
                updated_at=now - timedelta(days=random.randint(0, 20)),
            )
            db.add(customer)
            customers.append(customer)

        db.flush()

        for i, (title, task_type, status, priority) in enumerate(SAMPLE_TASKS):
            customer = customers[i % len(customers)]
            due_offset = timedelta(days=random.randint(-10, 21))
            task = Task(
                title=title,
                task_type=task_type,
                status=status,
                priority=priority,
                customer_id=customer.id,
                user_id=user.id,
                created_at=now - timedelta(days=random.randint(1, 45)),
                due_date=now + due_offset,
            )
            db.add(task)

        for i, note_content in enumerate(SAMPLE_NOTES):
            customer = customers[(i * 3) % len(customers)]
            note = Note(
                content=note_content,
                customer_id=customer.id,
                user_id=user.id,
                created_at=now - timedelta(days=random.randint(1, 30)),
            )
            db.add(note)

        for action, template in SAMPLE_ACTIVITIES:
            c = random.choice(customers)
            act = ActivityLog(
                action=action,
                details=template.format(name=c.name, stage=c.lead_status, rev=f"{int(c.revenue or 0):,}"),
                user_id=user.id,
                created_at=now - timedelta(days=random.randint(0, 45), hours=random.randint(0, 23)),
            )
            db.add(act)

        db.commit()
        print(f"Seed complete!")
        print(f"  Demo user: {DEMO_USERNAME} / {DEMO_PASSWORD}")
        print(f"  {len(SAMPLE_CUSTOMERS)} customers, {len(SAMPLE_TASKS)} tasks, {len(SAMPLE_NOTES)} notes, {len(SAMPLE_ACTIVITIES)} activities created")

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
