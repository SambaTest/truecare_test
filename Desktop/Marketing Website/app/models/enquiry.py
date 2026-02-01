"""
Enquiry, FollowUp, and Assignment models
"""
from sqlalchemy import Column, Integer, String, DateTime, Text, ForeignKey, Enum
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import enum
from ..database import Base


class LeadStatus(str, enum.Enum):
    NEW = "new"
    CONTACTED = "contacted"
    INTERESTED = "interested"
    CONVERTED = "converted"
    NOT_INTERESTED = "not_interested"


class ServiceType(str, enum.Enum):
    INVESTMENT = "investment"
    SAVINGS = "savings"
    BORROWING = "borrowing"
    PROPERTY = "property"
    INSURANCE = "insurance"
    LAND_HOUSE = "land_house"


class Enquiry(Base):
    __tablename__ = "enquiries"

    id = Column(Integer, primary_key=True, index=True)
    
    # Personal Details
    full_name = Column(String(200), nullable=False)
    mobile = Column(String(20), nullable=False, index=True)
    email = Column(String(255), nullable=True)
    city = Column(String(100), nullable=True)
    state = Column(String(100), nullable=True)
    
    # Service Details
    service_type = Column(String(50), nullable=False, index=True)
    investment_amount = Column(String(50), nullable=True)
    preferred_time = Column(String(100), nullable=True)
    message = Column(Text, nullable=True)
    
    # Lead Management
    status = Column(String(20), default=LeadStatus.NEW.value, index=True)
    notes = Column(Text, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    follow_ups = relationship("FollowUp", back_populates="enquiry")
    assignments = relationship("Assignment", back_populates="enquiry")


class FollowUp(Base):
    __tablename__ = "follow_ups"

    id = Column(Integer, primary_key=True, index=True)
    enquiry_id = Column(Integer, ForeignKey("enquiries.id"), nullable=False)
    scheduled_date = Column(DateTime(timezone=True), nullable=False)
    notes = Column(Text, nullable=True)
    completed = Column(Integer, default=0)  # 0 = pending, 1 = completed
    completed_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationship
    enquiry = relationship("Enquiry", back_populates="follow_ups")


class Assignment(Base):
    __tablename__ = "assignments"

    id = Column(Integer, primary_key=True, index=True)
    enquiry_id = Column(Integer, ForeignKey("enquiries.id"), nullable=False)
    agent_name = Column(String(200), nullable=False)
    agent_type = Column(String(100), nullable=True)  # chit_fund, insurance, property
    agent_phone = Column(String(20), nullable=True)
    notes = Column(Text, nullable=True)
    assigned_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationship
    enquiry = relationship("Enquiry", back_populates="assignments")
