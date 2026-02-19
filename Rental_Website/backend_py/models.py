"""
==============================================================================
MODELS.PY - ORM (Object-Relational Mapping) Table Definitions
==============================================================================

PURPOSE:
    This module defines all database tables as Python classes using SQLModel.
    Each class represents a table, and each class attribute represents a column.
    Relationships between tables are also defined here.

ENTITY RELATIONSHIP DIAGRAM:
    ┌──────────────┐
    │   Property   │ ──────→ Has many Floors and Rooms
    └──────────────┘
           │
           ▼
    ┌──────────────┐
    │    Floor     │ ──────→ Has many Rooms
    └──────────────┘
           │
           ▼
    ┌──────────────┐       ┌──────────────┐       ┌──────────────┐
    │     Room     │──────→│    Tenant    │──────→│   Payment    │
    └──────────────┘       └──────────────┘       └──────────────┘
           │                      │
           │                      ├───────────→ Complaints
           │                      └───────────→ Bills
           │
           └────────────→ People (Members in the room)

HOW SQLMODEL WORKS:
    1. `table=True`: This class maps to a real database table
    2. `Field()`: Defines column properties (primary_key, foreign_key, default values)
    3. `Relationship()`: Defines how tables link to each other (one-to-many, etc.)
    4. `Optional[...]`: Column can be NULL

ENUMS:
    Enums define fixed choices for certain columns (e.g., status can only be
    'active', 'vacated', etc.). This prevents invalid data from being stored.

==============================================================================
"""

from typing import Optional, List
import datetime
from sqlmodel import SQLModel, Field, Relationship
from enum import Enum

# =============================================================================
# ENUMS - Fixed Choices for Status Fields
# =============================================================================
# These ensure data consistency (e.g., status can only be "paid", "pending", etc.)

class Role(str, Enum):
    """User roles in the system: owner (landlord) or tenant (renter)."""
    owner = "owner"
    tenant = "tenant"

class RoomStatus(str, Enum):
    """Whether a room is currently rented out or available."""
    occupied = "occupied"
    vacant = "vacant"

class TenantStatus(str, Enum):
    """Whether a tenant is currently living in the property or has left."""
    active = "active"
    vacated = "vacated"

class PaymentStatus(str, Enum):
    """Payment state: fully paid, partially paid, or not paid."""
    paid = "paid"
    partial = "partial"
    pending = "pending"

class BillStatus(str, Enum):
    """Whether a utility bill has been paid."""
    paid = "paid"
    pending = "pending"

class ComplaintStatus(str, Enum):
    """The lifecycle of a complaint from submission to resolution."""
    pending = "pending"
    in_progress = "in_progress"
    resolved = "resolved"

class Priority(str, Enum):
    """Priority levels for complaints."""
    low = "low"
    medium = "medium"
    high = "high"

class RequestStatus(str, Enum):
    """Status for approval requests (e.g., vacate requests)."""
    pending = "pending"
    approved = "approved"
    rejected = "rejected"

# =============================================================================
# DATABASE MODELS (Tables)
# =============================================================================

class User(SQLModel, table=True):
    __tablename__ = "users"
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(max_length=100)
    email: str = Field(max_length=100, unique=True)
    password: str = Field(max_length=255)
    role: Role = Field(default=Role.tenant)
    tenant_id: Optional[int] = Field(default=None)
    created_at: Optional[datetime.datetime] = Field(default_factory=datetime.datetime.utcnow)

class Property(SQLModel, table=True):
    __tablename__ = "properties"
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(max_length=100)
    address: Optional[str] = Field(default=None, max_length=255)
    type: Optional[str] = Field(default="Residential", max_length=50)
    created_at: Optional[datetime.date] = Field(default_factory=datetime.date.today)
    
    floors: List["Floor"] = Relationship(back_populates="property")
    rooms: List["Room"] = Relationship(back_populates="property")

class Floor(SQLModel, table=True):
    __tablename__ = "floors"
    id: Optional[int] = Field(default=None, primary_key=True)
    property_id: int = Field(foreign_key="properties.id")
    name: str = Field(max_length=50)
    number: int = Field(default=0)
    
    property: Property = Relationship(back_populates="floors")
    rooms: List["Room"] = Relationship(back_populates="floor")

class Room(SQLModel, table=True):
    __tablename__ = "rooms"
    id: Optional[int] = Field(default=None, primary_key=True)
    floor_id: int = Field(foreign_key="floors.id")
    property_id: int = Field(foreign_key="properties.id")
    number: str = Field(max_length=20)
    type: Optional[str] = Field(default="1BHK", max_length=20)
    rent: float = Field(default=0.0)
    advance: float = Field(default=0.0)
    status: RoomStatus = Field(default=RoomStatus.vacant)
    last_vacated: Optional[datetime.datetime] = Field(default=None)

    floor: Floor = Relationship(back_populates="rooms")
    property: Property = Relationship(back_populates="rooms")
    tenants: List["Tenant"] = Relationship(back_populates="room")

class Tenant(SQLModel, table=True):
    __tablename__ = "tenants"
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(max_length=100)
    email: Optional[str] = Field(default=None, max_length=100)
    mobile: Optional[str] = Field(default=None, max_length=15)
    id_type: Optional[str] = Field(default=None, max_length=20)
    id_number: Optional[str] = Field(default=None, max_length=50)
    room_id: Optional[int] = Field(default=None, foreign_key="rooms.id")
    # Still use = None for safety on Optional fields
    move_in_date: Optional[datetime.date] = None 
    lease_end: Optional[datetime.date] = None
    rent: Optional[float] = Field(default=None)
    rent_payment_date: int = Field(default=5)
    advance_paid: float = Field(default=0.0)
    status: TenantStatus = Field(default=TenantStatus.active)
    created_at: Optional[datetime.datetime] = Field(default_factory=datetime.datetime.utcnow)

    room: Optional[Room] = Relationship(back_populates="tenants")
    payments: List["Payment"] = Relationship(back_populates="tenant")

class Payment(SQLModel, table=True):
    __tablename__ = "payments"
    id: Optional[int] = Field(default=None, primary_key=True)
    tenant_id: int = Field(foreign_key="tenants.id")
    room_id: int = Field(foreign_key="rooms.id")
    amount: float
    month: str = Field(max_length=7)
    status: PaymentStatus = Field(default=PaymentStatus.pending)
    mode: Optional[str] = Field(default="Cash", max_length=30)
    date: Optional[datetime.date] = None 
    created_at: Optional[datetime.datetime] = Field(default_factory=datetime.datetime.utcnow)

    tenant: Tenant = Relationship(back_populates="payments")

class Bill(SQLModel, table=True):
    __tablename__ = "bills"
    id: Optional[int] = Field(default=None, primary_key=True)
    room_id: int = Field(foreign_key="rooms.id")
    month: str = Field(max_length=7)
    electricity: float = Field(default=0.0)
    water: float = Field(default=0.0)
    wifi: float = Field(default=0.0)
    dustbin: float = Field(default=0.0)
    other: float = Field(default=0.0)
    total: float = Field(default=0.0)
    status: BillStatus = Field(default=BillStatus.pending)
    paid_date: Optional[datetime.date] = None
    created_at: Optional[datetime.datetime] = Field(default_factory=datetime.datetime.utcnow)

class Expense(SQLModel, table=True):
    __tablename__ = "expenses"
    id: Optional[int] = Field(default=None, primary_key=True)
    type: str = Field(max_length=50)
    amount: float
    date: datetime.date 
    notes: Optional[str] = Field(default=None)
    attachment_url: Optional[str] = Field(default=None, max_length=255)
    created_at: Optional[datetime.datetime] = Field(default_factory=datetime.datetime.utcnow)

class Complaint(SQLModel, table=True):
    __tablename__ = "complaints"
    id: Optional[int] = Field(default=None, primary_key=True)
    tenant_id: int = Field(foreign_key="tenants.id")
    room_id: int = Field(foreign_key="rooms.id")
    category: Optional[str] = Field(default=None, max_length=50)
    description: str
    status: ComplaintStatus = Field(default=ComplaintStatus.pending)
    priority: Priority = Field(default=Priority.medium)
    created_at: Optional[datetime.datetime] = Field(default_factory=datetime.datetime.utcnow)
    resolved_at: Optional[datetime.datetime] = Field(default=None)

class Notice(SQLModel, table=True):
    __tablename__ = "notices"
    id: Optional[int] = Field(default=None, primary_key=True)
    title: str = Field(max_length=100)
    message: str
    type: Optional[str] = Field(default="General", max_length=30)
    date: Optional[datetime.date] = Field(default_factory=datetime.date.today) 
    read_by: Optional[str] = Field(default=None)

class Setting(SQLModel, table=True):
    __tablename__ = "settings"
    id: Optional[int] = Field(default=None, primary_key=True)
    rent_due_date: int = Field(default=5)
    late_fee: float = Field(default=100.0)
    notifications: bool = Field(default=True)
