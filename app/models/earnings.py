"""
Earnings model for commission tracking
"""
from sqlalchemy import Column, Integer, String, DateTime, Text, Float
from sqlalchemy.sql import func
from ..database import Base


class Earning(Base):
    __tablename__ = "earnings"

    id = Column(Integer, primary_key=True, index=True)
    
    # Source Details
    source_type = Column(String(50), nullable=False)  # investment, insurance, property, etc.
    source_name = Column(String(200), nullable=True)  # Company/Agent name
    lead_name = Column(String(200), nullable=True)  # Customer name
    
    # Amount
    amount = Column(Float, nullable=False)
    commission_type = Column(String(50), nullable=True)  # one_time, recurring
    
    # Details
    description = Column(Text, nullable=True)
    reference_id = Column(String(100), nullable=True)  # External reference
    
    # Timestamps
    earned_date = Column(DateTime(timezone=True), server_default=func.now())
    created_at = Column(DateTime(timezone=True), server_default=func.now())
