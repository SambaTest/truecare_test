from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, text
from database import get_session
from typing import Optional
from pydantic import BaseModel

router = APIRouter()

class ApprovalCreate(BaseModel):
    type: str
    room_id: int
    requested_by: int
    requested_by_name: Optional[str] = None
    data: Optional[str] = None  # JSON string

class ApprovalUpdate(BaseModel):
    status: str

# Get all approvals
@router.get("/")
def get_all_approvals(session: Session = Depends(get_session)):
    result = session.exec(text("""
        SELECT ar.*, r.number as room_number 
        FROM approval_requests ar 
        LEFT JOIN rooms r ON ar.room_id = r.id 
        ORDER BY ar.created_at DESC
    """))
    rows = result.mappings().all()
    return [dict(row) for row in rows]

# Get pending approvals
@router.get("/pending")
def get_pending_approvals(session: Session = Depends(get_session)):
    result = session.exec(text("""
        SELECT ar.*, r.number as room_number 
        FROM approval_requests ar 
        LEFT JOIN rooms r ON ar.room_id = r.id 
        WHERE ar.status = 'pending'
        ORDER BY ar.created_at DESC
    """))
    rows = result.mappings().all()
    return [dict(row) for row in rows]

# Create approval request
@router.post("/", status_code=status.HTTP_201_CREATED)
def create_approval(approval: ApprovalCreate, session: Session = Depends(get_session)):
    session.exec(text("""
        INSERT INTO approval_requests (type, room_id, requested_by, requested_by_name, data, status) 
        VALUES (:type, :room_id, :requested_by, :requested_by_name, :data, 'pending')
    """).bindparams(
        type=approval.type,
        room_id=approval.room_id,
        requested_by=approval.requested_by,
        requested_by_name=approval.requested_by_name,
        data=approval.data
    ))
    
    result = session.exec(text("SELECT LAST_INSERT_ID() as id"))
    approval_id = result.mappings().first()["id"]
    session.commit()
    
    return {"id": approval_id, **approval.model_dump()}

# Update approval status
@router.put("/{approval_id}")
def update_approval(approval_id: int, approval: ApprovalUpdate, session: Session = Depends(get_session)):
    session.exec(text(
        "UPDATE approval_requests SET status = :status WHERE id = :id"
    ).bindparams(status=approval.status, id=approval_id))
    session.commit()
    return {"id": approval_id, "status": approval.status}
