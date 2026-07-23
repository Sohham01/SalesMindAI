"""Populate demo user's customers with revenue and create tasks."""
import sys, os, random
from datetime import datetime, timedelta, timezone

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from dotenv import load_dotenv
load_dotenv()

from app.database.database import SessionLocal
from app.models.user import User
from app.models.customer import Customer
from app.models.task import Task
from app.security import hash_password

STAGES = ["New", "Lead", "Contacted", "Qualified", "Proposal", "Negotiation", "Won", "Lost"]
PRIORITIES = ["Low", "Medium", "High"]
SOURCES = ["Website", "Trade Show", "Email Campaign", "Referral", "LinkedIn", "Cold Call"]
INDUSTRIES = ["Technology", "Healthcare", "Finance", "Manufacturing", "Retail", "Education", "Energy", "Consulting", "Media", "Real Estate", "Sports", "Logistics"]
CITIES = ["New York", "San Francisco", "Chicago", "Los Angeles", "Boston", "Denver", "Austin", "Houston", "Miami", "Seattle", "Portland", "Dallas", "Mumbai", "Pune", "Bengaluru", "Hyderabad", "Chennai", "Jaipur", "Kolkata", "Delhi", "Ahmedabad", "Lucknow"]

TASK_TITLES = [
    "Follow up on proposal", "Demo call scheduled", "Send pricing sheet",
    "Initial discovery call", "Contract review", "Quarterly business review",
    "Send follow-up email", "Product demo", "Negotiate terms", "Onboarding plan",
    "Schedule check-in", "Review SLA requirements", "Prepare case study",
    "Technical requirements gathering", "Budget approval follow-up",
]

def run():
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.username == "demo").first()
        if not user:
            print("Demo user not found")
            return

        customers = db.query(Customer).filter(Customer.user_id == user.id).all()
        print(f"Found {len(customers)} customers")

        now = datetime.now(timezone.utc)
        updated = 0
        for c in customers:
            if (c.revenue or 0) == 0:
                c.revenue = round(random.uniform(5000, 300000), 2)
                updated += 1
            if not c.industry:
                c.industry = random.choice(INDUSTRIES)
            if not c.source:
                c.source = random.choice(SOURCES)
            if not c.priority:
                c.priority = random.choice(PRIORITIES)
            if not c.lead_status:
                c.lead_status = random.choice(STAGES)
            if not c.city:
                c.city = random.choice(CITIES)
            # Spread created_at over last 6 months
            if c.created_at and (now - c.created_at.replace(tzinfo=timezone.utc) if c.created_at.tzinfo is None else now - c.created_at).days < 3:
                c.created_at = now - timedelta(days=random.randint(10, 180))

        # Create tasks for some customers
        existing_tasks = db.query(Task).filter(Task.user_id == user.id).count()
        if existing_tasks < 5:
            task_customers = random.sample(customers, min(15, len(customers)))
            for i, c in enumerate(task_customers):
                t = Task(
                    title=TASK_TITLES[i % len(TASK_TITLES)],
                    task_type=random.choice(["Email", "Call", "Meeting", "Todo"]),
                    status=random.choice(["Pending", "Pending", "Completed"]),
                    priority=random.choice(PRIORITIES),
                    customer_id=c.id,
                    user_id=user.id,
                    created_at=now - timedelta(days=random.randint(1, 30)),
                    due_date=now + timedelta(days=random.randint(-5, 14)),
                )
                db.add(t)

        db.commit()
        print(f"Updated {updated} customers with revenue")
        print(f"Created tasks (total existing: {existing_tasks})")

    finally:
        db.close()

if __name__ == "__main__":
    run()
