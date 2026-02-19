from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, text
from database import get_session
from typing import Optional
from pydantic import BaseModel
import datetime

router = APIRouter()

class PaymentCreate(BaseModel):
    tenant_id: int
    room_id: int
    amount: float
    month: str
    status: Optional[str] = "paid"
    mode: Optional[str] = "Cash"
    date: Optional[str] = None

class PaymentUpdate(BaseModel):
    amount: Optional[float] = None
    status: Optional[str] = None
    mode: Optional[str] = None
    date: Optional[str] = None

# Get all payments
@router.get("/")
def get_all_payments(session: Session = Depends(get_session)):
    result = session.exec(text("""
        SELECT p.*, t.name as tenant_name, r.number as room_number 
        FROM payments p 
        LEFT JOIN tenants t ON p.tenant_id = t.id 
        LEFT JOIN rooms r ON p.room_id = r.id 
        ORDER BY p.date DESC
    """))
    rows = result.mappings().all()
    return [dict(row) for row in rows]

# Get payments by month
@router.get("/month/{month}")
def get_payments_by_month(month: str, session: Session = Depends(get_session)):
    result = session.exec(text("""
        SELECT p.*, t.name as tenant_name, r.number as room_number 
        FROM payments p 
        LEFT JOIN tenants t ON p.tenant_id = t.id 
        LEFT JOIN rooms r ON p.room_id = r.id 
        WHERE p.month = :month
        ORDER BY p.date DESC
    """).bindparams(month=month))
    rows = result.mappings().all()
    return [dict(row) for row in rows]

# Get payments by tenant
@router.get("/tenant/{tenant_id}")
def get_payments_by_tenant(tenant_id: int, session: Session = Depends(get_session)):
    result = session.exec(text(
        "SELECT * FROM payments WHERE tenant_id = :tenant_id ORDER BY month DESC"
    ).bindparams(tenant_id=tenant_id))
    rows = result.mappings().all()
    return [dict(row) for row in rows]

# Create payment
@router.post("/", status_code=status.HTTP_201_CREATED)
def create_payment(payment: PaymentCreate, session: Session = Depends(get_session)):
    # Validate rent limit
    result = session.exec(text("SELECT rent FROM tenants WHERE id = :id").bindparams(id=payment.tenant_id))
    tenant_row = result.mappings().first()
    
    if tenant_row:
        tenant_rent = float(tenant_row["rent"] or 0)
        if payment.amount > tenant_rent:
            raise HTTPException(status_code=400, detail=f"Payment amount ({payment.amount}) exceeds total rent ({tenant_rent})")
    
    payment_date = payment.date or datetime.date.today().isoformat()
    
    session.exec(text("""
        INSERT INTO payments (tenant_id, room_id, amount, month, status, mode, date) 
        VALUES (:tenant_id, :room_id, :amount, :month, :status, :mode, :date)
    """).bindparams(
        tenant_id=payment.tenant_id,
        room_id=payment.room_id,
        amount=payment.amount,
        month=payment.month,
        status=payment.status or "paid",
        mode=payment.mode or "Cash",
        date=payment_date
    ))
    
    result = session.exec(text("SELECT LAST_INSERT_ID() as id"))
    payment_id = result.mappings().first()["id"]
    session.commit()
    
    return {"id": payment_id, **payment.model_dump()}

# Update payment
@router.put("/{payment_id}")
def update_payment(payment_id: int, payment: PaymentUpdate, session: Session = Depends(get_session)):
    # Validate rent limit if amount is being updated
    if payment.amount is not None:
        result = session.exec(text("SELECT tenant_id FROM payments WHERE id = :id").bindparams(id=payment_id))
        payment_row = result.mappings().first()
        if payment_row:
            tenant_result = session.exec(text("SELECT rent FROM tenants WHERE id = :id").bindparams(id=payment_row["tenant_id"]))
            tenant_row = tenant_result.mappings().first()
            if tenant_row:
                tenant_rent = float(tenant_row["rent"] or 0)
                if payment.amount > tenant_rent:
                    raise HTTPException(status_code=400, detail=f"Payment amount ({payment.amount}) exceeds total rent ({tenant_rent})")
    
    updates = []
    params = {"id": payment_id}
    
    if payment.amount is not None: updates.append("amount = :amount"); params["amount"] = payment.amount
    if payment.status is not None: updates.append("status = :status"); params["status"] = payment.status
    if payment.mode is not None: updates.append("mode = :mode"); params["mode"] = payment.mode
    if payment.date is not None: updates.append("date = :date"); params["date"] = payment.date
    
    if updates:
        query = f"UPDATE payments SET {', '.join(updates)} WHERE id = :id"
        session.exec(text(query).bindparams(**params))
        session.commit()
    
    return {"id": payment_id, **payment.model_dump(exclude_unset=True)}

# Generate monthly rent entries
@router.post("/generate/{month}")
def generate_monthly_payments(month: str, session: Session = Depends(get_session)):
    # Get active tenants
    result = session.exec(text("SELECT * FROM tenants WHERE status = 'active'"))
    tenants = result.mappings().all()
    
    created = 0
    for tenant in tenants:
        # Check if payment already exists
        existing = session.exec(text(
            "SELECT id FROM payments WHERE tenant_id = :tenant_id AND month = :month"
        ).bindparams(tenant_id=tenant["id"], month=month))
        if not existing.mappings().first():
            session.exec(text("""
                INSERT INTO payments (tenant_id, room_id, amount, month, status, mode) 
                VALUES (:tenant_id, :room_id, :amount, :month, 'pending', 'Cash')
            """).bindparams(
                tenant_id=tenant["id"],
                room_id=tenant["room_id"],
                amount=tenant["rent"] or 0,
                month=month
            ))
            created += 1
    
    session.commit()
    return {"message": f"Generated {created} rent entries for {month}"}

# Delete payment
@router.delete("/{payment_id}")
def delete_payment(payment_id: int, session: Session = Depends(get_session)):
    result = session.exec(text("SELECT * FROM payments WHERE id = :id").bindparams(id=payment_id))
    if not result.mappings().first():
        raise HTTPException(status_code=404, detail="Payment not found")
    
    session.exec(text("DELETE FROM payments WHERE id = :id").bindparams(id=payment_id))
    session.commit()
    return {"message": "Payment deleted successfully", "id": payment_id}
