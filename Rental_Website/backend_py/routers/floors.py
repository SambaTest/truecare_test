from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, text
from database import get_session
from typing import Optional
from pydantic import BaseModel

router = APIRouter()

class FloorCreate(BaseModel):
    property_id: int
    name: str
    number: Optional[int] = 0

class FloorUpdate(BaseModel):
    name: Optional[str] = None
    number: Optional[int] = None

# Get all floors
@router.get("/")
def get_all_floors(session: Session = Depends(get_session)):
    result = session.exec(text("SELECT * FROM floors ORDER BY property_id, number"))
    rows = result.mappings().all()
    return [dict(row) for row in rows]

# Get floors by property
@router.get("/property/{property_id}")
def get_floors_by_property(property_id: int, session: Session = Depends(get_session)):
    result = session.exec(text(
        "SELECT * FROM floors WHERE property_id = :property_id ORDER BY number"
    ).bindparams(property_id=property_id))
    rows = result.mappings().all()
    return [dict(row) for row in rows]

# Create floor
@router.post("/", status_code=status.HTTP_201_CREATED)
def create_floor(floor: FloorCreate, session: Session = Depends(get_session)):
    session.exec(text("""
        INSERT INTO floors (property_id, name, number) VALUES (:property_id, :name, :number)
    """).bindparams(property_id=floor.property_id, name=floor.name, number=floor.number or 0))
    
    result = session.exec(text("SELECT LAST_INSERT_ID() as id"))
    floor_id = result.mappings().first()["id"]
    session.commit()
    
    return {"id": floor_id, **floor.model_dump()}

# Update floor
@router.put("/{floor_id}")
def update_floor(floor_id: int, floor: FloorUpdate, session: Session = Depends(get_session)):
    session.exec(text("""
        UPDATE floors SET name = :name, number = :number WHERE id = :id
    """).bindparams(name=floor.name, number=floor.number, id=floor_id))
    session.commit()
    return {"id": floor_id, **floor.model_dump()}

# Delete floor (CASCADE)
@router.delete("/{floor_id}")
def delete_floor(floor_id: int, session: Session = Depends(get_session)):
    # Get all rooms under this floor
    result = session.exec(text("SELECT id FROM rooms WHERE floor_id = :id").bindparams(id=floor_id))
    rooms = result.mappings().all()
    
    # Delete related data for each room
    for room in rooms:
        room_id = room["id"]
        session.exec(text("DELETE FROM bills WHERE room_id = :id").bindparams(id=room_id))
        session.exec(text("DELETE FROM payments WHERE room_id = :id").bindparams(id=room_id))
        session.exec(text("DELETE FROM people WHERE room_id = :id").bindparams(id=room_id))
        session.exec(text("DELETE FROM tenants WHERE room_id = :id").bindparams(id=room_id))
        session.exec(text("DELETE FROM complaints WHERE room_id = :id").bindparams(id=room_id))
    
    session.exec(text("DELETE FROM rooms WHERE floor_id = :id").bindparams(id=floor_id))
    session.exec(text("DELETE FROM floors WHERE id = :id").bindparams(id=floor_id))
    session.commit()
    
    return {"message": "Floor and all related data deleted successfully", "deletedRooms": len(rooms)}
