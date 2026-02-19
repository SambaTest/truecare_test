from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, text
from database import get_session
from typing import Optional
from pydantic import BaseModel
import datetime

router = APIRouter()

class BillCreate(BaseModel):
    room_id: int
    month: str
    electricity: Optional[float] = 0
    water: Optional[float] = 0
    wifi: Optional[float] = 0
    dustbin: Optional[float] = 0
    other: Optional[float] = 0

class BillUpdate(BaseModel):
    electricity: Optional[float] = None
    water: Optional[float] = None
    wifi: Optional[float] = None
    dustbin: Optional[float] = None
    other: Optional[float] = None
    status: Optional[str] = None
    paid_date: Optional[str] = None

# Get all bills
@router.get("/")
def get_all_bills(session: Session = Depends(get_session)):
    result = session.exec(text("""
        SELECT b.*, r.number as room_number 
        FROM bills b 
        LEFT JOIN rooms r ON b.room_id = r.id 
        ORDER BY b.month DESC, b.room_id
    """))
    rows = result.mappings().all()
    return [dict(row) for row in rows]

# Get bills by month
@router.get("/month/{month}")
def get_bills_by_month(month: str, session: Session = Depends(get_session)):
    result = session.exec(text("""
        SELECT b.*, r.number as room_number 
        FROM bills b 
        LEFT JOIN rooms r ON b.room_id = r.id 
        WHERE b.month = :month
        ORDER BY b.room_id
    """).bindparams(month=month))
    rows = result.mappings().all()
    return [dict(row) for row in rows]

# Get bills by room
@router.get("/room/{room_id}")
def get_bills_by_room(room_id: int, session: Session = Depends(get_session)):
    result = session.exec(text(
        "SELECT * FROM bills WHERE room_id = :room_id ORDER BY month DESC"
    ).bindparams(room_id=room_id))
    rows = result.mappings().all()
    return [dict(row) for row in rows]

# Create bill
@router.post("/", status_code=status.HTTP_201_CREATED)
def create_bill(bill: BillCreate, session: Session = Depends(get_session)):
    total = (bill.electricity or 0) + (bill.water or 0) + (bill.wifi or 0) + (bill.dustbin or 0) + (bill.other or 0)
    
    session.exec(text("""
        INSERT INTO bills (room_id, month, electricity, water, wifi, dustbin, other, total, status) 
        VALUES (:room_id, :month, :electricity, :water, :wifi, :dustbin, :other, :total, 'pending')
    """).bindparams(
        room_id=bill.room_id,
        month=bill.month,
        electricity=bill.electricity or 0,
        water=bill.water or 0,
        wifi=bill.wifi or 0,
        dustbin=bill.dustbin or 0,
        other=bill.other or 0,
        total=total
    ))
    
    result = session.exec(text("SELECT LAST_INSERT_ID() as id"))
    bill_id = result.mappings().first()["id"]
    session.commit()
    
    return {
        "id": bill_id,
        "room_id": bill.room_id,
        "month": bill.month,
        "electricity": bill.electricity or 0,
        "water": bill.water or 0,
        "wifi": bill.wifi or 0,
        "dustbin": bill.dustbin or 0,
        "other": bill.other or 0,
        "total": total,
        "status": "pending"
    }

# Update bill
@router.put("/{bill_id}")
def update_bill(bill_id: int, bill: BillUpdate, session: Session = Depends(get_session)):
    updates = []
    params = {"id": bill_id}
    
    if bill.electricity is not None: updates.append("electricity = :electricity"); params["electricity"] = bill.electricity
    if bill.water is not None: updates.append("water = :water"); params["water"] = bill.water
    if bill.wifi is not None: updates.append("wifi = :wifi"); params["wifi"] = bill.wifi
    if bill.dustbin is not None: updates.append("dustbin = :dustbin"); params["dustbin"] = bill.dustbin
    if bill.other is not None: updates.append("other = :other"); params["other"] = bill.other
    if bill.status is not None: updates.append("status = :status"); params["status"] = bill.status
    if bill.paid_date is not None: updates.append("paid_date = :paid_date"); params["paid_date"] = bill.paid_date
    
    # Recalculate total if any amount changed
    if any([bill.electricity, bill.water, bill.wifi, bill.dustbin, bill.other]):
        result = session.exec(text("SELECT * FROM bills WHERE id = :id").bindparams(id=bill_id))
        current = result.mappings().first()
        if current:
            total = (bill.electricity if bill.electricity is not None else current["electricity"]) + \
                    (bill.water if bill.water is not None else current["water"]) + \
                    (bill.wifi if bill.wifi is not None else current["wifi"]) + \
                    (bill.dustbin if bill.dustbin is not None else current["dustbin"]) + \
                    (bill.other if bill.other is not None else current["other"])
            updates.append("total = :total")
            params["total"] = total
    
    if updates:
        query = f"UPDATE bills SET {', '.join(updates)} WHERE id = :id"
        session.exec(text(query).bindparams(**params))
        session.commit()
    
    return {"id": bill_id, **bill.model_dump(exclude_unset=True)}

# Mark bill as paid
@router.put("/{bill_id}/pay")
def mark_bill_as_paid(bill_id: int, session: Session = Depends(get_session)):
    result = session.exec(text("SELECT * FROM bills WHERE id = :id").bindparams(id=bill_id))
    bill = result.mappings().first()
    
    if not bill:
        raise HTTPException(status_code=404, detail="Bill not found")
    
    paid_date = datetime.date.today().isoformat()
    
    session.exec(text(
        "UPDATE bills SET status = 'paid', paid_date = :paid_date WHERE id = :id"
    ).bindparams(paid_date=paid_date, id=bill_id))
    
    # Create payment record for this bill
    session.exec(text("""
        INSERT INTO payments (tenant_id, room_id, amount, month, status, mode, date) 
        VALUES ((SELECT id FROM tenants WHERE room_id = :room_id AND status = 'active' LIMIT 1), :room_id, :amount, :month, 'paid', 'Cash', :date)
    """).bindparams(
        room_id=bill["room_id"],
        amount=bill["total"],
        month=bill["month"],
        date=paid_date
    ))
    
    session.commit()
    return {"message": "Bill marked as paid", "id": bill_id, "status": "paid", "paid_date": paid_date}

# Delete bill
@router.delete("/{bill_id}")
def delete_bill(bill_id: int, session: Session = Depends(get_session)):
    result = session.exec(text("SELECT * FROM bills WHERE id = :id").bindparams(id=bill_id))
    if not result.mappings().first():
        raise HTTPException(status_code=404, detail="Bill not found")
    
    session.exec(text("DELETE FROM bills WHERE id = :id").bindparams(id=bill_id))
    session.commit()
    return {"message": "Bill deleted successfully", "id": bill_id}
