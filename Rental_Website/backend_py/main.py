"""
==============================================================================
MAIN.PY - FastAPI Application Entry Point
==============================================================================

PURPOSE:
    This is the main entry point for the Rental Management API.
    It sets up the FastAPI application, configures CORS, and connects all routers.

ARCHITECTURE OVERVIEW:
    ┌─────────────────────────────────────────────────────────────────────────┐
    │                           main.py (THIS FILE)                           │
    │                    Creates FastAPI app + CORS config                    │
    └─────────────────────────────────────────────────────────────────────────┘
                                       │
              ┌────────────────────────┼────────────────────────┐
              │                        │                        │
              ▼                        ▼                        ▼
    ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
    │ routers/auth.py │    │ routers/rooms.py│    │   ... other     │
    │ (Login/Logout)  │    │ (CRUD for rooms)│    │   routers ...   │
    └─────────────────┘    └─────────────────┘    └─────────────────┘
              │                        │                        │
              └────────────────────────┼────────────────────────┘
                                       │
                                       ▼
                         ┌─────────────────────────┐
                         │      database.py        │
                         │ (SQLAlchemy connection) │
                         └─────────────────────────┘
                                       │
                                       ▼
                         ┌─────────────────────────┐
                         │       models.py         │
                         │ (ORM Table Definitions) │
                         └─────────────────────────┘
                                       │
                                       ▼
                         ┌─────────────────────────┐
                         │     MySQL Database      │
                         └─────────────────────────┘

FLOW:
    1. FastAPI app is created with title and version
    2. CORS middleware is added to allow frontend (React) to call this API
    3. All routers are registered with their URL prefixes (e.g., /api/rooms)
    4. Root and health endpoints are defined for basic checks

HOW TO RUN:
    uvicorn main:app --reload --host 0.0.0.0 --port 8000

ENDPOINTS:
    GET /           → Welcome message
    GET /health     → Health check (for monitoring)
    All other routes are defined in the 'routers/' folder
==============================================================================
"""

# -----------------------------------------------------------------------------
# STEP 1: IMPORT FASTAPI AND MIDDLEWARE
# -----------------------------------------------------------------------------
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# -----------------------------------------------------------------------------
# STEP 2: IMPORT ALL ROUTERS (Each router handles a specific entity)
# -----------------------------------------------------------------------------
# These modules contain the actual API endpoints (GET, POST, PUT, DELETE)
from routers import (
    auth,        # Login/logout endpoints
    tenants,     # Tenant management (add/edit/vacate tenants)
    rooms,       # Room CRUD operations
    payments,    # Rent payment tracking
    properties,  # Property management
    floors,      # Floor management within properties
    bills,       # Utility bill tracking
    stats,       # Dashboard statistics
    people,      # People/members in a room
    complaints,  # Complaint management
    expenses,    # Expense tracking
    approvals    # Approval workflow
)

# -----------------------------------------------------------------------------
# STEP 3: CREATE THE FASTAPI APPLICATION INSTANCE
# -----------------------------------------------------------------------------
# redirect_slashes=False: "/api/rooms" and "/api/rooms/" are treated differently
app = FastAPI(
    title="Rental Management API",
    version="1.0.0",
    redirect_slashes=False
)

# -----------------------------------------------------------------------------
# STEP 4: CONFIGURE CORS (Cross-Origin Resource Sharing)
# -----------------------------------------------------------------------------
# This allows the React frontend (running on a different port) to call the API
# Without CORS, browsers would block the requests for security reasons
origins = [
    "http://localhost:5173",  # Vite React app (default port)
    "http://localhost:3000",  # Alternative React port (CRA)
    "http://127.0.0.1:5173",  # Same as above, different hostname
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,       # Which domains can call this API
    allow_credentials=True,      # Allow cookies/auth headers
    allow_methods=["*"],         # Allow all HTTP methods (GET, POST, etc.)
    allow_headers=["*"],         # Allow all headers
)

# -----------------------------------------------------------------------------
# STEP 5: REGISTER ALL ROUTERS WITH URL PREFIXES
# -----------------------------------------------------------------------------
# Each router handles a specific category of endpoints
# Example: tenants.router handles /api/tenants, /api/tenants/{id}, etc.
app.include_router(auth.router,       prefix="/api/auth",       tags=["Authentication"])
app.include_router(properties.router, prefix="/api/properties", tags=["Properties"])
app.include_router(floors.router,     prefix="/api/floors",     tags=["Floors"])
app.include_router(rooms.router,      prefix="/api/rooms",      tags=["Rooms"])
app.include_router(tenants.router,    prefix="/api/tenants",    tags=["Tenants"])
app.include_router(people.router,     prefix="/api/people",     tags=["People"])
app.include_router(payments.router,   prefix="/api/payments",   tags=["Payments"])
app.include_router(bills.router,      prefix="/api/bills",      tags=["Bills"])
app.include_router(expenses.router,   prefix="/api/expenses",   tags=["Expenses"])
app.include_router(complaints.router, prefix="/api/complaints", tags=["Complaints"])
app.include_router(approvals.router,  prefix="/api/approvals",  tags=["Approvals"])
app.include_router(stats.router,      prefix="/api/stats",      tags=["Statistics"])

# -----------------------------------------------------------------------------
# STEP 6: DEFINE ROOT AND HEALTH CHECK ENDPOINTS
# -----------------------------------------------------------------------------
@app.get("/")
def read_root():
    """Root endpoint - Returns a welcome message with API version."""
    return {"message": "Welcome to Rental Management API (Python)", "version": "1.0.0"}

@app.get("/health")
def health_check():
    """Health check endpoint - Used by monitoring tools to verify the API is running."""
    return {"status": "healthy"}
