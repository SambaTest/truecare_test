from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, text
from database import get_session
from typing import Optional
from pydantic import BaseModel

router = APIRouter()

class ComplaintCreate(BaseModel):
    tenant_id: int
    room_id: int
    category: Optional[str] = None
    description: str
    priority: Optional[str] = "medium"

class ComplaintUpdate(BaseModel):
    status: Optional[str] = None
    priority: Optional[str] = None

# Get all complaints
@router.get("/")
def get_all_complaints(session: Session = Depends(get_session)):
    result = session.exec(text("""
        SELECT c.*, t.name as tenant_name, r.number as room_number 
        FROM complaints c 
        LEFT JOIN tenants t ON c.tenant_id = t.id 
        LEFT JOIN rooms r ON c.room_id = r.id 
        ORDER BY c.created_at DESC
    """))
    rows = result.mappings().all()
    return [dict(row) for row in rows]

# Get complaints by tenant
@router.get("/tenant/{tenant_id}")
def get_complaints_by_tenant(tenant_id: int, session: Session = Depends(get_session)):
    result = session.exec(text(
        "SELECT * FROM complaints WHERE tenant_id = :tenant_id ORDER BY created_at DESC"
    ).bindparams(tenant_id=tenant_id))
    rows = result.mappings().all()
    return [dict(row) for row in rows]

# Create complaint
@router.post("/", status_code=status.HTTP_201_CREATED)
def create_complaint(complaint: ComplaintCreate, session: Session = Depends(get_session)):
    session.exec(text("""
        INSERT INTO complaints (tenant_id, room_id, category, description, priority, status) 
        VALUES (:tenant_id, :room_id, :category, :description, :priority, 'pending')
    """).bindparams(
        tenant_id=complaint.tenant_id,
        room_id=complaint.room_id,
        category=complaint.category,
        description=complaint.description,
        priority=complaint.priority or "medium"
    ))
    
    result = session.exec(text("SELECT LAST_INSERT_ID() as id"))
    complaint_id = result.mappings().first()["id"]
    session.commit()
    
    return {"id": complaint_id, **complaint.model_dump()}

# Update complaint
@router.put("/{complaint_id}")
def update_complaint(complaint_id: int, complaint: ComplaintUpdate, session: Session = Depends(get_session)):
    updates = []
    params = {"id": complaint_id}
    
    if complaint.status is not None: 
        updates.append("status = :status")
        params["status"] = complaint.status
        if complaint.status == "resolved":
            updates.append("resolved_at = NOW()")
    if complaint.priority is not None: 
        updates.append("priority = :priority")
        params["priority"] = complaint.priority
    
    if updates:
        query = f"UPDATE complaints SET {', '.join(updates)} WHERE id = :id"
        session.exec(text(query).bindparams(**params))
        session.commit()
    
    return {"id": complaint_id, **complaint.model_dump(exclude_unset=True)}
