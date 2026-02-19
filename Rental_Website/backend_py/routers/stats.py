from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, text
from database import get_session
from typing import Optional
from pydantic import BaseModel
import datetime

router = APIRouter()

class AuditLogCreate(BaseModel):
    action: str
    entity: str
    entity_id: Optional[int] = None
    user_name: Optional[str] = None
    details: Optional[str] = None

class SettingsUpdate(BaseModel):
    rent_due_date: Optional[int] = None
    late_fee: Optional[float] = None
    notifications: Optional[bool] = None

# Get dashboard stats
@router.get("/")
def get_stats(session: Session = Depends(get_session)):
    current_month = datetime.date.today().strftime("%Y-%m")
    
    # Room stats
    room_result = session.exec(text("""
        SELECT 
            COUNT(*) as totalRooms,
            SUM(CASE WHEN status = 'occupied' THEN 1 ELSE 0 END) as occupiedRooms,
            SUM(CASE WHEN status = 'vacant' THEN 1 ELSE 0 END) as vacantRooms
        FROM rooms
    """))
    room_stats = room_result.mappings().first()
    
    # Payment stats for current month
    payment_result = session.exec(text("""
        SELECT 
            SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) as collectedRent,
            SUM(CASE WHEN status = 'partial' THEN amount ELSE 0 END) as partialRent
        FROM payments 
        WHERE month = :month
    """).bindparams(month=current_month))
    payment_stats = payment_result.mappings().first()
    
    # Total expected rent
    rent_result = session.exec(text("""
        SELECT SUM(rent) as totalExpected 
        FROM tenants 
        WHERE status = 'active'
    """))
    rent_expected = rent_result.mappings().first()
    
    collected = float(payment_stats["collectedRent"] or 0) + float(payment_stats["partialRent"] or 0)
    pending = float(rent_expected["totalExpected"] or 0) - collected
    
    return {
        "totalRooms": room_stats["totalRooms"] or 0,
        "occupiedRooms": room_stats["occupiedRooms"] or 0,
        "vacantRooms": room_stats["vacantRooms"] or 0,
        "collectedRent": collected,
        "pendingRent": pending if pending > 0 else 0
    }

# Get audit logs
@router.get("/audit-logs")
def get_audit_logs(session: Session = Depends(get_session)):
    result = session.exec(text("SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 100"))
    rows = result.mappings().all()
    return [dict(row) for row in rows]

# Add audit log
@router.post("/audit-logs", status_code=status.HTTP_201_CREATED)
def add_audit_log(log: AuditLogCreate, session: Session = Depends(get_session)):
    session.exec(text("""
        INSERT INTO audit_logs (action, entity, entity_id, user_name, details) 
        VALUES (:action, :entity, :entity_id, :user_name, :details)
    """).bindparams(
        action=log.action,
        entity=log.entity,
        entity_id=log.entity_id,
        user_name=log.user_name,
        details=log.details
    ))
    
    result = session.exec(text("SELECT LAST_INSERT_ID() as id"))
    log_id = result.mappings().first()["id"]
    session.commit()
    
    return {"id": log_id}

# Get notices
@router.get("/notices")
def get_notices(session: Session = Depends(get_session)):
    result = session.exec(text("SELECT * FROM notices ORDER BY date DESC"))
    rows = result.mappings().all()
    return [dict(row) for row in rows]

# Get settings
@router.get("/settings")
def get_settings(session: Session = Depends(get_session)):
    result = session.exec(text("SELECT * FROM settings LIMIT 1"))
    row = result.mappings().first()
    if row:
        return dict(row)
    return {"rent_due_date": 5, "late_fee": 100, "notifications": True}

# Update settings
@router.put("/settings")
def update_settings(settings: SettingsUpdate, session: Session = Depends(get_session)):
    session.exec(text("""
        UPDATE settings SET rent_due_date = :rent_due_date, late_fee = :late_fee, notifications = :notifications WHERE id = 1
    """).bindparams(
        rent_due_date=settings.rent_due_date,
        late_fee=settings.late_fee,
        notifications=settings.notifications
    ))
    session.commit()
    return settings.model_dump()
