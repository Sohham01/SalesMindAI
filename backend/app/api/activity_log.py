from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timedelta, timezone

from app.database.database import get_db
from app.models.activity_log import ActivityLog
from app.models.customer import Customer
from app.models.user import User
from app.dependencies import get_current_user
from app.schemas.activity_log import ActivityLogResponse

router = APIRouter(
    prefix="/activity-logs",
    tags=["Activity Logs"]
)

@router.get("/", response_model=list[ActivityLogResponse])
def get_activities(limit: int = 20,
                   db: Session = Depends(get_db),
                   current_user: User = Depends(get_current_user)):
    return db.query(ActivityLog).filter(ActivityLog.user_id == current_user.id).order_by(ActivityLog.created_at.desc()).limit(limit).all()


@router.get("/customer/{customer_id}", response_model=list[ActivityLogResponse])
def get_customer_activities(customer_id: int,
                            limit: int = 50,
                            db: Session = Depends(get_db),
                            current_user: User = Depends(get_current_user)):
    customer = db.query(Customer).filter(Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    if customer.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to access this customer")

    # Existing activity records store the customer's name in their details.
    # Filtering this way keeps history available without a database migration.
    return db.query(ActivityLog).filter(
        ActivityLog.user_id == current_user.id,
        ActivityLog.details.ilike(f"%'{customer.name}'%")
    ).order_by(ActivityLog.created_at.desc()).limit(limit).all()


@router.get("/notifications/recent", response_model=list[dict])
def get_recent_notifications(limit: int = 10,
                             db: Session = Depends(get_db),
                             current_user: User = Depends(get_current_user)):
    recent_cutoff = datetime.now(timezone.utc) - timedelta(days=7)
    activities = db.query(ActivityLog).filter(
        ActivityLog.user_id == current_user.id,
        ActivityLog.created_at >= recent_cutoff
    ).order_by(ActivityLog.created_at.desc()).limit(limit).all()

    notifications = []
    for activity in activities:
        notifications.append({
            "id": activity.id,
            "text": f"{activity.action}: {activity.details}" if activity.details else activity.action,
            "time": activity.created_at.isoformat(),
            "read": False,
        })

    return notifications
