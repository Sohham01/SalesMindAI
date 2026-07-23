from fastapi import APIRouter, Depends, HTTPException, status, Response
from sqlalchemy.orm import Session
from typing import Optional

from app.database.database import get_db
from app.models.task import Task
from app.models.customer import Customer
from app.models.user import User
from app.models.activity_log import ActivityLog
from app.dependencies import get_current_user
from app.schemas.task import TaskCreate, TaskUpdate, TaskResponse
from app.services.automations import compute_smart_priority

router = APIRouter(
    prefix="/tasks",
    tags=["Tasks"]
)

@router.post("/", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
def create_task(task: TaskCreate,
                db: Session = Depends(get_db),
                current_user: User = Depends(get_current_user)):

    customer = db.query(Customer).filter(Customer.id == task.customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    if customer.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to access this customer")

    priority = task.priority
    if priority == "Medium":
        smart_priority, reasons = compute_smart_priority(customer, task.due_date)
        priority = smart_priority

    new_task = Task(
        title=task.title,
        description=task.description,
        due_date=task.due_date,
        task_type=task.task_type,
        priority=priority,
        customer_id=task.customer_id,
        user_id=current_user.id
    )
    db.add(new_task)

    log_entry = ActivityLog(
        action="Task Created",
        details=f"Task '{new_task.title}' ({new_task.task_type}, {priority} priority) was created for customer '{customer.name}'.",
        user_id=current_user.id
    )
    db.add(log_entry)

    db.commit()
    db.refresh(new_task)
    return new_task

@router.get("/", response_model=list[TaskResponse])
def get_tasks(customer_id: Optional[int] = None,
              db: Session = Depends(get_db),
              current_user: User = Depends(get_current_user)):
    query = db.query(Task).filter(Task.user_id == current_user.id)
    if customer_id is not None:
        query = query.filter(Task.customer_id == customer_id)
    return query.all()

@router.put("/{task_id}", response_model=TaskResponse)
def update_task(task_id: int,
                task_data: TaskUpdate,
                db: Session = Depends(get_db),
                current_user: User = Depends(get_current_user)):
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    if task.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to modify this task")

    if task.status != task_data.status and task_data.status == "Completed":
        customer = db.query(Customer).filter(Customer.id == task.customer_id).first()
        log_entry = ActivityLog(
            action="Task Completed",
            details=f"Task '{task.title}' was marked as completed for customer '{customer.name}'.",
            user_id=current_user.id
        )
        db.add(log_entry)

    task.title = task_data.title
    task.description = task_data.description
    task.due_date = task_data.due_date
    task.status = task_data.status
    task.task_type = task_data.task_type
    task.priority = task_data.priority

    db.commit()
    db.refresh(task)
    return task

@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(task_id: int,
                db: Session = Depends(get_db),
                current_user: User = Depends(get_current_user)):
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    if task.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this task")

    log_entry = ActivityLog(
        action="Task Deleted",
        details=f"Task '{task.title}' was deleted.",
        user_id=current_user.id
    )
    db.add(log_entry)

    db.delete(task)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
