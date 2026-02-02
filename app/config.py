"""
Configuration settings for the Financial Advisory Platform
"""
import os
from pathlib import Path

# Base directory
BASE_DIR = Path(__file__).resolve().parent

# Check if running on Vercel (serverless environment)
IS_VERCEL = os.getenv("VERCEL", False) or os.getenv("AWS_LAMBDA_FUNCTION_NAME", False)

# Check if running on shared hosting (cPanel/Passenger - WSGI mode)
# Shared hosting doesn't support async properly
IS_SHARED_HOSTING = os.path.exists("/home/mrcuygdh") or os.getenv("PASSENGER_BASE_URI", False)

# Database configuration
# For shared hosting: Disable database (async not supported with WSGI)
# For Vercel: Use external database URL from environment variable
# For local: Use SQLite
if IS_SHARED_HOSTING:
    # Shared hosting - disable async database features
    DATABASE_URL = None
    DATABASE_ENABLED = False
elif os.getenv("DATABASE_URL"):
    # External database (PostgreSQL, etc.)
    DATABASE_URL = os.getenv("DATABASE_URL")
    # Convert postgres:// to postgresql:// for SQLAlchemy compatibility
    if DATABASE_URL.startswith("postgres://"):
        DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql+asyncpg://", 1)
    elif DATABASE_URL.startswith("postgresql://"):
        DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+asyncpg://", 1)
    DATABASE_ENABLED = True
elif IS_VERCEL:
    # On Vercel without external DB - disable database features
    DATABASE_URL = None
    DATABASE_ENABLED = False
else:
    # Local development with SQLite
    DATABASE_URL = "sqlite+aiosqlite:///./financial_advisory.db"
    DATABASE_ENABLED = True

# Security
SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key-change-in-production-2024")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours

# Admin credentials (should be set via environment variables in production)
DEFAULT_ADMIN_USERNAME = os.getenv("ADMIN_USERNAME", "admin")
DEFAULT_ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "admin123")
