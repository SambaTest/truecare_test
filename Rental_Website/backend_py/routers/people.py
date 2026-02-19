from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, text
from database import get_session
from typing import Optional
from pydantic import BaseModel

router = APIRouter()

class PersonCreate(BaseModel):
    room_id: int
    name: str
    mobile: Optional[str] = None
    id_type: Optional[str] = None
    id_number: Optional[str] = None
    relation: Optional[str] = None
    is_primary: Optional[bool] = False
    emergency_contact: Optional[str] = None
    move_in_date: Optional[str] = None

class PersonUpdate(BaseModel):
    name: Optional[str] = None
    mobile: Optional[str] = None
    id_type: Optional[str] = None
    id_number: Optional[str] = None
    relation: Optional[str] = None
    emergency_contact: Optional[str] = None
    status: Optional[str] = None

# Get all people
@router.get("/")
def get_all_people(session: Session = Depends(get_session)):
    result = session.exec(text("SELECT * FROM people ORDER BY room_id, name"))
    rows = result.mappings().all()
    return [dict(row) for row in rows]

# Get people by room
@router.get("/room/{room_id}")
def get_people_by_room(room_id: int, session: Session = Depends(get_session)):
    result = session.exec(text(
        "SELECT * FROM people WHERE room_id = :room_id AND status = 'active' ORDER BY is_primary DESC, name"
    ).bindparams(room_id=room_id))
    rows = result.mappings().all()
    return [dict(row) for row in rows]

# Create person
@router.post("/", status_code=status.HTTP_201_CREATED)
def create_person(person: PersonCreate, session: Session = Depends(get_session)):
    session.exec(text("""
        INSERT INTO people (room_id, name, mobile, id_type, id_number, relation, is_primary, emergency_contact, move_in_date, status) 
        VALUES (:room_id, :name, :mobile, :id_type, :id_number, :relation, :is_primary, :emergency_contact, :move_in_date, 'active')
    """).bindparams(
        room_id=person.room_id,
        name=person.name,
        mobile=person.mobile,
        id_type=person.id_type,
        id_number=person.id_number,
        relation=person.relation,
        is_primary=person.is_primary or False,
        emergency_contact=person.emergency_contact,
        move_in_date=person.move_in_date
    ))
    
    result = session.exec(text("SELECT LAST_INSERT_ID() as id"))
    person_id = result.mappings().first()["id"]
    session.commit()
    
    return {"id": person_id, **person.model_dump()}

# Update person
@router.put("/{person_id}")
def update_person(person_id: int, person: PersonUpdate, session: Session = Depends(get_session)):
    updates = []
    params = {"id": person_id}
    
    if person.name is not None: updates.append("name = :name"); params["name"] = person.name
    if person.mobile is not None: updates.append("mobile = :mobile"); params["mobile"] = person.mobile
    if person.id_type is not None: updates.append("id_type = :id_type"); params["id_type"] = person.id_type
    if person.id_number is not None: updates.append("id_number = :id_number"); params["id_number"] = person.id_number
    if person.relation is not None: updates.append("relation = :relation"); params["relation"] = person.relation
    if person.emergency_contact is not None: updates.append("emergency_contact = :emergency_contact"); params["emergency_contact"] = person.emergency_contact
    if person.status is not None: updates.append("status = :status"); params["status"] = person.status
    
    if updates:
        query = f"UPDATE people SET {', '.join(updates)} WHERE id = :id"
        session.exec(text(query).bindparams(**params))
        session.commit()
    
    return {"id": person_id, **person.model_dump(exclude_unset=True)}

# Delete person
@router.delete("/{person_id}")
def delete_person(person_id: int, session: Session = Depends(get_session)):
    session.exec(text("DELETE FROM people WHERE id = :id").bindparams(id=person_id))
    session.commit()
    return {"message": "Person removed successfully"}
