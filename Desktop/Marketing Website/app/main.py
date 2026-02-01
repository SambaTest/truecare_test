"""
Financial Advisory Platform - Main Application
"""
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from contextlib import asynccontextmanager

from .database import init_db
from .routes import public, admin


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events"""
    # Initialize database tables
    await init_db()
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

# Mount static files
app.mount("/static", StaticFiles(directory="app/static"), name="static")

# Include routers
app.include_router(public.router)
app.include_router(admin.router)
