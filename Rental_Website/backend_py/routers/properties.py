from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, text
from database import get_session
from typing import Optional
from pydantic import BaseModel

router = APIRouter()

class PropertyCreate(BaseModel):
    name: str
    address: Optional[str] = None
    type: Optional[str] = "Residential"

class PropertyUpdate(BaseModel):
    name: Optional[str] = None
    address: Optional[str] = None
    type: Optional[str] = None

# Get all properties
@router.get("")
def get_all_properties(session: Session = Depends(get_session)):
    result = session.exec(text("SELECT * FROM properties ORDER BY id"))
    rows = result.mappings().all()
    return [dict(row) for row in rows]

# Get single property
@router.get("/{property_id}")
def get_property_by_id(property_id: int, session: Session = Depends(get_session)):
    result = session.exec(text("SELECT * FROM properties WHERE id = :id").bindparams(id=property_id))
    rows = result.mappings().all()
    if len(rows) == 0:
        raise HTTPException(status_code=404, detail="Property not found")
    return dict(rows[0])

# Create property
@router.post("", status_code=status.HTTP_201_CREATED)
def create_property(prop: PropertyCreate, session: Session = Depends(get_session)):
    session.exec(text("""
        INSERT INTO properties (name, address, type) VALUES (:name, :address, :type)
    """).bindparams(name=prop.name, address=prop.address, type=prop.type or "Residential"))
    
    result = session.exec(text("SELECT LAST_INSERT_ID() as id"))
    prop_id = result.mappings().first()["id"]
    session.commit()
    
    return {"id": prop_id, **prop.model_dump()}

# Update property
@router.put("/{property_id}")
def update_property(property_id: int, prop: PropertyUpdate, session: Session = Depends(get_session)):
    session.exec(text("""
        UPDATE properties SET name = :name, address = :address, type = :type WHERE id = :id
    """).bindparams(name=prop.name, address=prop.address, type=prop.type, id=property_id))
    session.commit()
    return {"id": property_id, **prop.model_dump()}

# Delete property (CASCADE)
@router.delete("/{property_id}")
def delete_property(property_id: int, session: Session = Depends(get_session)):
    # Get all rooms under this property
    result = session.exec(text("SELECT id FROM rooms WHERE property_id = :id").bindparams(id=property_id))
    rooms = result.mappings().all()
    
    # Delete related data for each room
    for room in rooms:
        room_id = room["id"]
        session.exec(text("DELETE FROM bills WHERE room_id = :id").bindparams(id=room_id))
        session.exec(text("DELETE FROM payments WHERE room_id = :id").bindparams(id=room_id))
        session.exec(text("DELETE FROM people WHERE room_id = :id").bindparams(id=room_id))
        session.exec(text("DELETE FROM tenants WHERE room_id = :id").bindparams(id=room_id))
        session.exec(text("DELETE FROM complaints WHERE room_id = :id").bindparams(id=room_id))
    
    session.exec(text("DELETE FROM rooms WHERE property_id = :id").bindparams(id=property_id))
    session.exec(text("DELETE FROM floors WHERE property_id = :id").bindparams(id=property_id))
    session.exec(text("DELETE FROM properties WHERE id = :id").bindparams(id=property_id))
    session.commit()
    
    return {"message": "Property and all related data deleted successfully", "deletedRooms": len(rooms)}
