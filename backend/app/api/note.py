from fastapi import APIRouter, Depends, HTTPException, status, Response
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.note import Note
from app.models.customer import Customer
from app.models.user import User
from app.models.activity_log import ActivityLog
from app.dependencies import get_current_user
from app.schemas.note import NoteCreate, NoteResponse

router = APIRouter(
    prefix="/notes",
    tags=["Notes"]
)

@router.post("/", response_model=NoteResponse, status_code=status.HTTP_201_CREATED)
def create_note(note: NoteCreate,
                db: Session = Depends(get_db),
                current_user: User = Depends(get_current_user)):
    
    # Verify customer exists and belongs to current user
    customer = db.query(Customer).filter(Customer.id == note.customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    if customer.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to access this customer")
        
    new_note = Note(
        content=note.content,
        customer_id=note.customer_id,
        user_id=current_user.id
    )
    db.add(new_note)
    
    # Log Activity
    log_entry = ActivityLog(
        action="Note Added",
        details=f"A note was added to customer '{customer.name}'.",
        user_id=current_user.id
    )
    db.add(log_entry)
    
    db.commit()
    db.refresh(new_note)
    return new_note

@router.get("/customer/{customer_id}", response_model=list[NoteResponse])
def get_notes_for_customer(customer_id: int,
                           db: Session = Depends(get_db),
                           current_user: User = Depends(get_current_user)):
    # Verify customer ownership
    customer = db.query(Customer).filter(Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    if customer.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to access this customer")
        
    return db.query(Note).filter(Note.customer_id == customer_id).order_by(Note.created_at.desc()).all()

@router.delete("/{note_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_note(note_id: int,
                db: Session = Depends(get_db),
                current_user: User = Depends(get_current_user)):
    note = db.query(Note).filter(Note.id == note_id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    if note.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this note")
        
    db.delete(note)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
