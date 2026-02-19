from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, text
from database import get_session
from typing import Optional
from pydantic import BaseModel

router = APIRouter()

class ExpenseCreate(BaseModel):
    type: str
    amount: float
    date: str
    notes: Optional[str] = None
    attachment_url: Optional[str] = None

# Get all expenses
@router.get("/")
def get_all_expenses(session: Session = Depends(get_session)):
    result = session.exec(text("SELECT * FROM expenses ORDER BY date DESC"))
    rows = result.mappings().all()
    return [dict(row) for row in rows]

# Get expenses by month
@router.get("/month/{month}")
def get_expenses_by_month(month: str, session: Session = Depends(get_session)):
    # Month format: YYYY-MM
    result = session.exec(text(
        "SELECT * FROM expenses WHERE DATE_FORMAT(date, '%Y-%m') = :month ORDER BY date DESC"
    ).bindparams(month=month))
    rows = result.mappings().all()
    return [dict(row) for row in rows]

# Create expense
@router.post("/", status_code=status.HTTP_201_CREATED)
def create_expense(expense: ExpenseCreate, session: Session = Depends(get_session)):
    session.exec(text("""
        INSERT INTO expenses (type, amount, date, notes, attachment_url) 
        VALUES (:type, :amount, :date, :notes, :attachment_url)
    """).bindparams(
        type=expense.type,
        amount=expense.amount,
        date=expense.date,
        notes=expense.notes,
        attachment_url=expense.attachment_url
    ))
    
    result = session.exec(text("SELECT LAST_INSERT_ID() as id"))
    expense_id = result.mappings().first()["id"]
    session.commit()
    
    return {"id": expense_id, **expense.model_dump()}

# Delete expense
@router.delete("/{expense_id}")
def delete_expense(expense_id: int, session: Session = Depends(get_session)):
    session.exec(text("DELETE FROM expenses WHERE id = :id").bindparams(id=expense_id))
    session.commit()
    return {"message": "Expense deleted successfully"}
