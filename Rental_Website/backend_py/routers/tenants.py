"""
==============================================================================
ROUTERS/TENANTS.PY - Tenant Management API Endpoints
==============================================================================

PURPOSE:
    This router handles all tenant-related API operations:
    - List all tenants
    - Get a specific tenant
    - Create a new tenant (and auto-create person record + update room status)
    - Update tenant details
    - Vacate a tenant (change status + free up room)
    - Delete a vacated tenant

API ENDPOINTS:
    ┌───────────────────────────────────────────────────────────────────────┐
    │  METHOD  │  PATH                    │  DESCRIPTION                    │
    ├──────────┼──────────────────────────┼─────────────────────────────────┤
    │  GET     │  /api/tenants            │  Get all tenants (with room #)  │
    │  GET     │  /api/tenants/active     │  Get only active tenants        │
    │  GET     │  /api/tenants/{id}       │  Get a specific tenant          │
    │  POST    │  /api/tenants            │  Create a new tenant            │
    │  PUT     │  /api/tenants/{id}       │  Update tenant details          │
    │  PUT     │  /api/tenants/{id}/vacate│  Vacate a tenant                │
    │  DELETE  │  /api/tenants/{id}       │  Delete a vacated tenant        │
    └───────────────────────────────────────────────────────────────────────┘

REQUEST/RESPONSE FLOW:
    1. Frontend calls POST /api/tenants with tenant data (JSON body)
    2. FastAPI validates the request body using TenantCreate Pydantic model
    3. Session is injected via Depends(get_session) from database.py
    4. Raw SQL is executed using SQLModel's text() function
    5. Room status is updated to 'occupied'
    6. A person record is auto-created in the 'people' table
    7. Response is returned as JSON

PYDANTIC MODELS:
    - TenantCreate: Defines what fields are required/optional when creating
    - TenantUpdate: Defines what fields can be updated (all optional)
==============================================================================
"""

# -----------------------------------------------------------------------------
# IMPORTS
# -----------------------------------------------------------------------------
from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select, text  # SQLModel's query utilities
from database import get_session             # Database session dependency
from typing import Optional, List
from pydantic import BaseModel               # For request/response validation
import datetime

# -----------------------------------------------------------------------------
# CREATE THE ROUTER INSTANCE
# -----------------------------------------------------------------------------
# This router will be registered in main.py with prefix "/api/tenants"
router = APIRouter()

# =============================================================================
# PYDANTIC MODELS - Request/Response Validation
# =============================================================================
# These define the expected shape of incoming request bodies.
# Pydantic automatically validates and converts types.

class TenantCreate(BaseModel):
    """
    Schema for creating a new tenant.
    All fields except 'name' are optional.
    """
    name: str                                    # Required: Tenant name
    email: Optional[str] = None                  # Email address
    mobile: Optional[str] = None                 # Phone number
    id_type: Optional[str] = None                # 'Aadhaar', 'PAN', etc.
    id_number: Optional[str] = None              # ID document number
    room_id: Optional[int] = None                # Which room they're assigned to
    move_in_date: Optional[str] = None           # Date moved in (YYYY-MM-DD)
    lease_end: Optional[str] = None              # Lease end date
    rent: Optional[float] = 0                    # Monthly rent amount
    rent_payment_date: Optional[int] = 5         # Day of month rent is due
    advance_paid: Optional[float] = 0            # Advance/deposit paid
    occupation: Optional[str] = None             # Job/profession
    number_of_people: Optional[int] = 1          # Total people in room
    electricity_bill: Optional[float] = 0        # Monthly electricity
    water_bill: Optional[float] = 0              # Monthly water
    dustbin_bill: Optional[float] = 0            # Monthly dustbin
    wifi_bill: Optional[float] = 0               # Monthly WiFi
    additional_bill: Optional[float] = 0         # Any extra charges
    additional_bill_note: Optional[str] = ""     # Note for extra charges

class TenantUpdate(BaseModel):
    """
    Schema for updating an existing tenant.
    All fields are optional - only provided fields will be updated.
    """
    name: Optional[str] = None
    email: Optional[str] = None
    mobile: Optional[str] = None
    id_type: Optional[str] = None
    id_number: Optional[str] = None
    lease_end: Optional[str] = None
    rent: Optional[float] = None
    rent_payment_date: Optional[int] = None
    status: Optional[str] = None
    occupation: Optional[str] = None
    number_of_people: Optional[int] = None
    electricity_bill: Optional[float] = None
    water_bill: Optional[float] = None
    dustbin_bill: Optional[float] = None
    wifi_bill: Optional[float] = None
    additional_bill: Optional[float] = None
    additional_bill_note: Optional[str] = None

# =============================================================================
# API ENDPOINTS
# =============================================================================

# -----------------------------------------------------------------------------
# GET /api/tenants - Get all tenants
# -----------------------------------------------------------------------------
@router.get("/")
def get_all_tenants(session: Session = Depends(get_session)):
    """
    Returns all tenants (active and vacated) with their room numbers.
    Uses a LEFT JOIN to include tenants even if room_id is NULL.
    """
    result = session.exec(text("""
        SELECT t.*, r.number as room_number 
        FROM tenants t 
        LEFT JOIN rooms r ON t.room_id = r.id 
        ORDER BY t.name
    """))
    rows = result.mappings().all()  # Get results as dictionaries
    return [dict(row) for row in rows]  # Convert to list of dicts

# Get active tenants
@router.get("/active")
def get_active_tenants(session: Session = Depends(get_session)):
    result = session.exec(text("""
        SELECT t.*, r.number as room_number 
        FROM tenants t 
        LEFT JOIN rooms r ON t.room_id = r.id 
        WHERE t.status = 'active'
        ORDER BY t.name
    """))
    rows = result.mappings().all()
    return [dict(row) for row in rows]

# Get tenant by id
@router.get("/{tenant_id}")
def get_tenant_by_id(tenant_id: int, session: Session = Depends(get_session)):
    result = session.exec(text("""
        SELECT t.*, r.number as room_number, r.type as room_type, r.rent as room_rent
        FROM tenants t 
        LEFT JOIN rooms r ON t.room_id = r.id 
        WHERE t.id = :id
    """).bindparams(id=tenant_id))
    rows = result.mappings().all()
    if len(rows) == 0:
        raise HTTPException(status_code=404, detail="Tenant not found")
    return dict(rows[0])

# Create tenant
@router.post("/", status_code=status.HTTP_201_CREATED)
def create_tenant(tenant: TenantCreate, session: Session = Depends(get_session)):
    # Convert empty strings to None for date fields
    move_in = tenant.move_in_date if tenant.move_in_date else None
    lease_end = tenant.lease_end if tenant.lease_end else None
    
    # Insert tenant
    session.exec(text("""
        INSERT INTO tenants (name, email, mobile, id_type, id_number, room_id, move_in_date, lease_end, rent, rent_payment_date, advance_paid, status) 
        VALUES (:name, :email, :mobile, :id_type, :id_number, :room_id, :move_in_date, :lease_end, :rent, :rent_payment_date, :advance_paid, 'active')
    """).bindparams(
        name=tenant.name,
        email=tenant.email,
        mobile=tenant.mobile,
        id_type=tenant.id_type,
        id_number=tenant.id_number,
        room_id=tenant.room_id,
        move_in_date=move_in,
        lease_end=lease_end,
        rent=tenant.rent or 0,
        rent_payment_date=tenant.rent_payment_date or 5,
        advance_paid=tenant.advance_paid or 0
    ))
    
    # Get inserted ID
    result = session.exec(text("SELECT LAST_INSERT_ID() as id"))
    tenant_id = result.mappings().first()["id"]
    
    # Update room status to occupied
    if tenant.room_id:
        session.exec(text("UPDATE rooms SET status = 'occupied', rent = :rent WHERE id = :room_id").bindparams(
            rent=tenant.rent, room_id=tenant.room_id
        ))
        
        # Add primary tenant to people table
        session.exec(text("""
            INSERT INTO people (room_id, name, mobile, id_type, id_number, relation, is_primary, move_in_date, status)
            VALUES (:room_id, :name, :mobile, :id_type, :id_number, 'Self', TRUE, :move_in_date, 'active')
        """).bindparams(
            room_id=tenant.room_id,
            name=tenant.name,
            mobile=tenant.mobile,
            id_type=tenant.id_type or 'Aadhaar',
            id_number=tenant.id_number,
            move_in_date=move_in
        ))
    
    session.commit()
    return {"id": tenant_id, "status": "active", **tenant.model_dump()}

# Update tenant
@router.put("/{tenant_id}")
def update_tenant(tenant_id: int, tenant: TenantUpdate, session: Session = Depends(get_session)):
    # Build dynamic update query
    updates = []
    params = {"id": tenant_id}
    
    if tenant.name is not None: updates.append("name = :name"); params["name"] = tenant.name
    if tenant.email is not None: updates.append("email = :email"); params["email"] = tenant.email
    if tenant.mobile is not None: updates.append("mobile = :mobile"); params["mobile"] = tenant.mobile
    if tenant.id_type is not None: updates.append("id_type = :id_type"); params["id_type"] = tenant.id_type
    if tenant.id_number is not None: updates.append("id_number = :id_number"); params["id_number"] = tenant.id_number
    if tenant.lease_end is not None: updates.append("lease_end = :lease_end"); params["lease_end"] = tenant.lease_end
    if tenant.rent is not None: updates.append("rent = :rent"); params["rent"] = tenant.rent
    if tenant.rent_payment_date is not None: updates.append("rent_payment_date = :rent_payment_date"); params["rent_payment_date"] = tenant.rent_payment_date
    if tenant.status is not None: updates.append("status = :status"); params["status"] = tenant.status
    
    if updates:
        query = f"UPDATE tenants SET {', '.join(updates)} WHERE id = :id"
        session.exec(text(query).bindparams(**params))
        
        # If rent is updated, update the room's rent too
        if tenant.rent is not None and tenant.status != 'vacated':
            result = session.exec(text("SELECT room_id FROM tenants WHERE id = :id").bindparams(id=tenant_id))
            row = result.mappings().first()
            if row and row["room_id"]:
                session.exec(text("UPDATE rooms SET rent = :rent WHERE id = :room_id").bindparams(
                    rent=tenant.rent, room_id=row["room_id"]
                ))
        
        session.commit()
    
    return {"id": tenant_id, **tenant.model_dump(exclude_unset=True)}

# Vacate tenant
@router.put("/{tenant_id}/vacate")
def vacate_tenant(tenant_id: int, session: Session = Depends(get_session)):
    result = session.exec(text("SELECT room_id FROM tenants WHERE id = :id").bindparams(id=tenant_id))
    row = result.mappings().first()
    
    if row:
        room_id = row["room_id"]
        session.exec(text("UPDATE tenants SET status = 'vacated' WHERE id = :id").bindparams(id=tenant_id))
        session.exec(text("UPDATE rooms SET status = 'vacant', last_vacated = NOW() WHERE id = :room_id").bindparams(room_id=room_id))
        session.exec(text("UPDATE people SET status = 'vacated' WHERE room_id = :room_id").bindparams(room_id=room_id))
        session.commit()
    
    return {"message": "Tenant vacated successfully"}

# Delete tenant
@router.delete("/{tenant_id}")
def delete_tenant(tenant_id: int, session: Session = Depends(get_session)):
    result = session.exec(text("SELECT status FROM tenants WHERE id = :id").bindparams(id=tenant_id))
    row = result.mappings().first()
    
    if not row:
        raise HTTPException(status_code=404, detail="Tenant not found")
    
    if row["status"] != "vacated":
        raise HTTPException(status_code=400, detail="Only vacated tenants can be deleted. Please vacate the tenant first.")
    
    session.exec(text("DELETE FROM tenants WHERE id = :id").bindparams(id=tenant_id))
    session.commit()
    return {"message": "Tenant deleted successfully"}
