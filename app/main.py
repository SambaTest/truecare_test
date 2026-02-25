"""
Financial Advisory Platform - Main Application
"""
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from contextlib import asynccontextmanager

from .database import init_db
from .config import DATABASE_ENABLED


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events"""
    # Initialize database tables (skips if on Vercel without DB)
    try:
        await init_db()
    except Exception as e:
        print(f"⚠️  Database initialization skipped: {e}")
    yield


# Create FastAPI app
app = FastAPI(
    title="CrawlUpTrueCare Financial Advisor",
    description="Lead generation website for financial services",
    version="1.0.0",
    lifespan=lifespan
)

from fastapi.middleware.trustedhost import TrustedHostMiddleware
app.add_middleware(
    TrustedHostMiddleware, 
    allowed_hosts=["*"]
)

import os as _os
# Mount static files - use __file__-relative path for cPanel compatibility
_static_dir = _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "static")
app.mount("/static", StaticFiles(directory=_static_dir), name="static")

# Include routers
from .routes import public
app.include_router(public.router)

# Only include admin routes if database is enabled
if DATABASE_ENABLED:
    from .routes import admin
    app.include_router(admin.router)
