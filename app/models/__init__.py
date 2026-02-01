"""
Database models for the Financial Advisory Platform
"""
from .admin import Admin
from .enquiry import Enquiry, FollowUp, Assignment
from .earnings import Earning

__all__ = ["Admin", "Enquiry", "FollowUp", "Assignment", "Earning"]
