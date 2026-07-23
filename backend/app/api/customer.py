import json
from fastapi import APIRouter, Depends, HTTPException, status, Response
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.customer import Customer
from app.models.task import Task
from app.models.note import Note
from app.models.user import User
from app.models.activity_log import ActivityLog
from app.dependencies import get_current_user
from app.schemas.customer import (
    CustomerCreate,
    CustomerUpdate,
    CustomerResponse
)
from app.services.automations import compute_lead_score, compute_next_best_action

router = APIRouter(
    prefix="/customers",
    tags=["Customers"]
)


def _refresh_ai_fields(customer, db):
    tasks = db.query(Task).filter(Task.customer_id == customer.id).all()
    notes = db.query(Note).filter(Note.customer_id == customer.id).all()
    score, label, reasons = compute_lead_score(customer, tasks, notes)
    action, _ = compute_next_best_action(customer)
    customer.lead_score = score
    customer.lead_score_reasons = json.dumps(reasons)
    customer.next_best_action = action


@router.post(
    "/",
    response_model=CustomerResponse,
    status_code=status.HTTP_201_CREATED
)
def create_customer(customer: CustomerCreate,
                    db: Session = Depends(get_db),
                    current_user: User = Depends(get_current_user)):
    existing = db.query(Customer).filter(
        Customer.email == customer.email
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Email already exists"
        )
    new_customer = Customer(
        name=customer.name,
        email=customer.email,
        city=customer.city,
        phone=customer.phone,
        company=customer.company,
        industry=customer.industry,
        source=customer.source,
        priority=customer.priority,
        lead_status=customer.lead_status,
        revenue=customer.revenue,
        user_id=current_user.id
    )

    db.add(new_customer)
    db.flush()

    _refresh_ai_fields(new_customer, db)

    log_entry = ActivityLog(
        action="Customer Created",
        details=f"Customer '{new_customer.name}' from {new_customer.company or 'No Company'} was added.",
        user_id=current_user.id
    )
    db.add(log_entry)

    db.commit()
    db.refresh(new_customer)

    return new_customer

@router.get("/", response_model=list[CustomerResponse])
def get_customers(db: Session = Depends(get_db),
                  current_user: User = Depends(get_current_user)):
    return db.query(Customer).filter(Customer.user_id == current_user.id).all()

@router.get("/{customer_id}",
            response_model=CustomerResponse)
def get_customer(customer_id: int,
                 db: Session = Depends(get_db),
                 current_user: User = Depends(get_current_user)):

    customer = db.query(Customer)\
                 .filter(Customer.id == customer_id)\
                 .first()

    if customer is None:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    if customer.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this customer"
        )

    return customer

@router.put("/{customer_id}",
            response_model=CustomerResponse)
def update_customer(customer_id: int,
                    customer: CustomerUpdate,
                    db: Session = Depends(get_db),
                    current_user: User = Depends(get_current_user)):

    db_customer = db.query(Customer)\
                    .filter(Customer.id == customer_id)\
                    .first()

    if db_customer is None:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    if db_customer.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to modify this customer"
        )

    existing = (
        db.query(Customer)
        .filter(
            Customer.email == customer.email,
            Customer.id != customer_id
        )
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Email already exists"
        )

    if db_customer.lead_status != customer.lead_status:
        log_entry = ActivityLog(
            action="Stage Updated",
            details=f"Lead '{db_customer.name}' updated from {db_customer.lead_status or 'None'} to {customer.lead_status}.",
            user_id=current_user.id
        )
        db.add(log_entry)
    else:
        log_entry = ActivityLog(
            action="Customer Updated",
            details=f"Details for customer '{db_customer.name}' were updated.",
            user_id=current_user.id
        )
        db.add(log_entry)

    db_customer.name = customer.name
    db_customer.email = customer.email
    db_customer.city = customer.city
    db_customer.phone = customer.phone
    db_customer.company = customer.company
    db_customer.industry = customer.industry
    db_customer.source = customer.source
    db_customer.priority = customer.priority
    db_customer.lead_status = customer.lead_status
    db_customer.revenue = customer.revenue

    _refresh_ai_fields(db_customer, db)

    db.commit()
    db.refresh(db_customer)

    return db_customer

@router.delete(
    "/{customer_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_customer(customer_id: int,
                    db: Session = Depends(get_db),
                    current_user: User = Depends(get_current_user)):

    customer = db.query(Customer)\
                 .filter(Customer.id == customer_id)\
                 .first()

    if customer is None:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    if customer.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this customer"
        )

    log_entry = ActivityLog(
        action="Customer Deleted",
        details=f"Customer '{customer.name}' from {customer.company or 'No Company'} was deleted.",
        user_id=current_user.id
    )
    db.add(log_entry)

    db.delete(customer)
    db.commit()

    return Response(status_code=status.HTTP_204_NO_CONTENT)
