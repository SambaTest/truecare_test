from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, text
from database import get_session
from typing import Optional
from pydantic import BaseModel

router = APIRouter()

class RoomCreate(BaseModel):
    floor_id: int
    property_id: int
    number: str
    type: Optional[str] = "1BHK"
    rent: float
    advance: Optional[float] = 0
    status: Optional[str] = "vacant"

class RoomUpdate(BaseModel):
    number: Optional[str] = None
    type: Optional[str] = None
    rent: Optional[float] = None
    advance: Optional[float] = None
    status: Optional[str] = None
    last_vacated: Optional[str] = None

# Get all rooms
@router.get("/")
def get_all_rooms(session: Session = Depends(get_session)):
    result = session.exec(text("""
        SELECT r.*, f.name as floor_name, p.name as property_name 
        FROM rooms r 
        LEFT JOIN floors f ON r.floor_id = f.id 
        LEFT JOIN properties p ON r.property_id = p.id 
        ORDER BY r.property_id, r.floor_id, r.number
    """))
    rows = result.mappings().all()
    return [dict(row) for row in rows]

# Get single room with tenant info
@router.get("/{room_id}")
def get_room_by_id(room_id: int, session: Session = Depends(get_session)):
    result = session.exec(text("""
        SELECT r.*, f.name as floor_name, p.name as property_name 
        FROM rooms r 
        LEFT JOIN floors f ON r.floor_id = f.id 
        LEFT JOIN properties p ON r.property_id = p.id 
        WHERE r.id = :id
    """).bindparams(id=room_id))
    rows = result.mappings().all()
    
    if len(rows) == 0:
        raise HTTPException(status_code=404, detail="Room not found")
    
    room = dict(rows[0])
    
    # Get tenant for this room
    tenant_result = session.exec(text(
        "SELECT * FROM tenants WHERE room_id = :room_id AND status = 'active'"
    ).bindparams(room_id=room_id))
    tenants = tenant_result.mappings().all()
    
    # Get people for this room
    people_result = session.exec(text(
        "SELECT * FROM people WHERE room_id = :room_id AND status = 'active'"
    ).bindparams(room_id=room_id))
    people = people_result.mappings().all()
    
    room["tenant"] = dict(tenants[0]) if tenants else None
    room["people"] = [dict(p) for p in people]
    
    return room

# Create room
@router.post("/", status_code=status.HTTP_201_CREATED)
def create_room(room: RoomCreate, session: Session = Depends(get_session)):
    session.exec(text("""
        INSERT INTO rooms (floor_id, property_id, number, type, rent, advance, status) 
        VALUES (:floor_id, :property_id, :number, :type, :rent, :advance, :status)
    """).bindparams(
        floor_id=room.floor_id,
        property_id=room.property_id,
        number=room.number,
        type=room.type or "1BHK",
        rent=room.rent,
        advance=room.advance or 0,
        status=room.status or "vacant"
    ))
    
    result = session.exec(text("SELECT LAST_INSERT_ID() as id"))
    room_id = result.mappings().first()["id"]
    session.commit()
    
    return {"id": room_id, **room.model_dump()}

# Update room
@router.put("/{room_id}")
def update_room(room_id: int, room: RoomUpdate, session: Session = Depends(get_session)):
    updates = []
    params = {"id": room_id}
    
    if room.number is not None: updates.append("number = :number"); params["number"] = room.number
    if room.type is not None: updates.append("type = :type"); params["type"] = room.type
    if room.rent is not None: updates.append("rent = :rent"); params["rent"] = room.rent
    if room.advance is not None: updates.append("advance = :advance"); params["advance"] = room.advance
    if room.status is not None: updates.append("status = :status"); params["status"] = room.status
    if room.last_vacated is not None: updates.append("last_vacated = :last_vacated"); params["last_vacated"] = room.last_vacated
    
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")
    
    query = f"UPDATE rooms SET {', '.join(updates)} WHERE id = :id"
    session.exec(text(query).bindparams(**params))
    
    # If marking as vacant, also update tenants and people
    if room.status == "vacant":
        session.exec(text("UPDATE tenants SET status = 'vacated' WHERE room_id = :room_id").bindparams(room_id=room_id))
        session.exec(text("UPDATE people SET status = 'vacated' WHERE room_id = :room_id").bindparams(room_id=room_id))
    
    session.commit()
    return {"id": room_id, **room.model_dump(exclude_unset=True)}

# Delete room
@router.delete("/{room_id}")
def delete_room(room_id: int, session: Session = Depends(get_session)):
    # Delete all related data
    session.exec(text("DELETE FROM bills WHERE room_id = :id").bindparams(id=room_id))
    session.exec(text("DELETE FROM payments WHERE room_id = :id").bindparams(id=room_id))
    session.exec(text("DELETE FROM people WHERE room_id = :id").bindparams(id=room_id))
    session.exec(text("DELETE FROM tenants WHERE room_id = :id").bindparams(id=room_id))
    session.exec(text("DELETE FROM complaints WHERE room_id = :id").bindparams(id=room_id))
    session.exec(text("DELETE FROM rooms WHERE id = :id").bindparams(id=room_id))
    session.commit()
    
    return {"message": "Room and all related data deleted successfully"}
