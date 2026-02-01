"""
Admin dashboard routes
"""
from fastapi import APIRouter, Request, Form, Depends, HTTPException
from fastapi.responses import HTMLResponse, RedirectResponse
from fastapi.templating import Jinja2Templates
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from sqlalchemy.orm import selectinload
from datetime import datetime, timedelta
import hashlib

from ..database import get_db
from ..models.admin import Admin
from ..models.enquiry import Enquiry, FollowUp, Assignment, LeadStatus
from ..models.earnings import Earning
from ..config import DEFAULT_ADMIN_USERNAME, DEFAULT_ADMIN_PASSWORD

router = APIRouter(prefix="/admin")
templates = Jinja2Templates(directory="app/templates")

# Simple session storage (in production, use proper session management)
admin_sessions = {}


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify password using SHA256 hash"""
    return get_password_hash(plain_password) == hashed_password


def get_password_hash(password: str) -> str:
    """Hash password using SHA256"""
    return hashlib.sha256(password.encode()).hexdigest()


async def ensure_admin_exists(db: AsyncSession):
    """Create default admin if none exists"""
    result = await db.execute(select(Admin).limit(1))
    admin = result.scalar_one_or_none()
    if not admin:
        admin = Admin(
            username=DEFAULT_ADMIN_USERNAME,
            hashed_password=get_password_hash(DEFAULT_ADMIN_PASSWORD),
            full_name="Administrator",
            is_superadmin=True
        )
        db.add(admin)
        await db.commit()


@router.get("/login", response_class=HTMLResponse)
async def login_page(request: Request):
    """Admin login page"""
    return templates.TemplateResponse("admin/login.html", {"request": request})


@router.post("/login")
async def login(
    request: Request,
    username: str = Form(...),
    password: str = Form(...),
    db: AsyncSession = Depends(get_db)
):
    """Handle admin login"""
    await ensure_admin_exists(db)
    
    result = await db.execute(select(Admin).where(Admin.username == username))
    admin = result.scalar_one_or_none()
    
    if not admin or not verify_password(password, admin.hashed_password):
        return templates.TemplateResponse("admin/login.html", {
            "request": request,
            "error": "Invalid username or password"
        })
    
    # Simple session (in production, use JWT or proper session)
    response = RedirectResponse(url="/admin/dashboard", status_code=303)
    response.set_cookie(key="admin_session", value=str(admin.id), httponly=True)
    return response


@router.get("/logout")
async def logout():
    """Handle admin logout"""
    response = RedirectResponse(url="/admin/login", status_code=303)
    response.delete_cookie(key="admin_session")
    return response


async def get_current_admin(request: Request, db: AsyncSession) -> Admin:
    """Get current logged in admin"""
    session_id = request.cookies.get("admin_session")
    if not session_id:
        return None
    
    result = await db.execute(select(Admin).where(Admin.id == int(session_id)))
    return result.scalar_one_or_none()


@router.get("/dashboard", response_class=HTMLResponse)
async def dashboard(request: Request, db: AsyncSession = Depends(get_db)):
    """Admin dashboard"""
    admin = await get_current_admin(request, db)
    if not admin:
        return RedirectResponse(url="/admin/login", status_code=303)
    
    # Get statistics
    today = datetime.now().date()
    
    # Total leads
    total_result = await db.execute(select(func.count(Enquiry.id)))
    total_leads = total_result.scalar()
    
    # Today's leads
    today_result = await db.execute(
        select(func.count(Enquiry.id)).where(
            func.date(Enquiry.created_at) == today
        )
    )
    today_leads = today_result.scalar()
    
    # Converted leads
    converted_result = await db.execute(
        select(func.count(Enquiry.id)).where(
            Enquiry.status == LeadStatus.CONVERTED.value
        )
    )
    converted_leads = converted_result.scalar()
    
    # Pending follow-ups
    pending_result = await db.execute(
        select(func.count(FollowUp.id)).where(
            FollowUp.completed == 0
        )
    )
    pending_followups = pending_result.scalar()
    
    # Total earnings
    earnings_result = await db.execute(select(func.sum(Earning.amount)))
    total_earnings = earnings_result.scalar() or 0
    
    # Recent leads
    recent_result = await db.execute(
        select(Enquiry).order_by(desc(Enquiry.created_at)).limit(5)
    )
    recent_leads = recent_result.scalars().all()
    
    return templates.TemplateResponse("admin/dashboard.html", {
        "request": request,
        "admin": admin,
        "stats": {
            "total_leads": total_leads,
            "today_leads": today_leads,
            "converted_leads": converted_leads,
            "pending_followups": pending_followups,
            "total_earnings": total_earnings
        },
        "recent_leads": recent_leads
    })


@router.get("/leads", response_class=HTMLResponse)
async def leads_page(
    request: Request, 
    status: str = None,
    service: str = None,
    db: AsyncSession = Depends(get_db)
):
    """Lead management page"""
    admin = await get_current_admin(request, db)
    if not admin:
        return RedirectResponse(url="/admin/login", status_code=303)
    
    # Build query
    query = select(Enquiry).order_by(desc(Enquiry.created_at))
    
    if status:
        query = query.where(Enquiry.status == status)
    if service:
        query = query.where(Enquiry.service_type == service)
    
    result = await db.execute(query)
    leads = result.scalars().all()
    
    return templates.TemplateResponse("admin/leads.html", {
        "request": request,
        "admin": admin,
        "leads": leads,
        "filter_status": status,
        "filter_service": service,
        "statuses": [s.value for s in LeadStatus],
        "services": ["investment", "savings", "borrowing", "property", "insurance", "land_house"]
    })


@router.get("/leads/{lead_id}", response_class=HTMLResponse)
async def lead_detail(request: Request, lead_id: int, db: AsyncSession = Depends(get_db)):
    """Lead detail page"""
    admin = await get_current_admin(request, db)
    if not admin:
        return RedirectResponse(url="/admin/login", status_code=303)
    
    result = await db.execute(
        select(Enquiry)
        .options(selectinload(Enquiry.follow_ups), selectinload(Enquiry.assignments))
        .where(Enquiry.id == lead_id)
    )
    lead = result.scalar_one_or_none()
    
    if not lead:
        return RedirectResponse(url="/admin/leads", status_code=303)
    
    return templates.TemplateResponse("admin/lead_detail.html", {
        "request": request,
        "admin": admin,
        "lead": lead,
        "statuses": [s.value for s in LeadStatus]
    })


@router.post("/leads/{lead_id}/update-status")
async def update_lead_status(
    request: Request,
    lead_id: int,
    status: str = Form(...),
    notes: str = Form(None),
    db: AsyncSession = Depends(get_db)
):
    """Update lead status"""
    admin = await get_current_admin(request, db)
    if not admin:
        return RedirectResponse(url="/admin/login", status_code=303)
    
    result = await db.execute(select(Enquiry).where(Enquiry.id == lead_id))
    lead = result.scalar_one_or_none()
    
    if lead:
        lead.status = status
        if notes:
            lead.notes = (lead.notes or "") + f"\n[{datetime.now().strftime('%Y-%m-%d %H:%M')}] {notes}"
        await db.commit()
    
    return RedirectResponse(url=f"/admin/leads/{lead_id}", status_code=303)


@router.post("/leads/{lead_id}/add-followup")
async def add_followup(
    request: Request,
    lead_id: int,
    scheduled_date: str = Form(...),
    notes: str = Form(None),
    db: AsyncSession = Depends(get_db)
):
    """Add follow-up for a lead"""
    admin = await get_current_admin(request, db)
    if not admin:
        return RedirectResponse(url="/admin/login", status_code=303)
    
    followup = FollowUp(
        enquiry_id=lead_id,
        scheduled_date=datetime.fromisoformat(scheduled_date),
        notes=notes
    )
    db.add(followup)
    await db.commit()
    
    return RedirectResponse(url=f"/admin/leads/{lead_id}", status_code=303)


@router.post("/leads/{lead_id}/assign")
async def assign_lead(
    request: Request,
    lead_id: int,
    agent_name: str = Form(...),
    agent_type: str = Form(...),
    agent_phone: str = Form(None),
    notes: str = Form(None),
    db: AsyncSession = Depends(get_db)
):
    """Assign lead to an agent"""
    admin = await get_current_admin(request, db)
    if not admin:
        return RedirectResponse(url="/admin/login", status_code=303)
    
    assignment = Assignment(
        enquiry_id=lead_id,
        agent_name=agent_name,
        agent_type=agent_type,
        agent_phone=agent_phone,
        notes=notes
    )
    db.add(assignment)
    await db.commit()
    
    return RedirectResponse(url=f"/admin/leads/{lead_id}", status_code=303)


@router.get("/earnings", response_class=HTMLResponse)
async def earnings_page(request: Request, db: AsyncSession = Depends(get_db)):
    """Earnings tracking page"""
    admin = await get_current_admin(request, db)
    if not admin:
        return RedirectResponse(url="/admin/login", status_code=303)
    
    # Get all earnings
    result = await db.execute(select(Earning).order_by(desc(Earning.earned_date)))
    earnings = result.scalars().all()
    
    # Calculate totals by source
    source_totals = {}
    total = 0
    for e in earnings:
        source_totals[e.source_type] = source_totals.get(e.source_type, 0) + e.amount
        total += e.amount
    
    return templates.TemplateResponse("admin/earnings.html", {
        "request": request,
        "admin": admin,
        "earnings": earnings,
        "source_totals": source_totals,
        "total": total
    })


@router.post("/earnings/add")
async def add_earning(
    request: Request,
    source_type: str = Form(...),
    source_name: str = Form(None),
    lead_name: str = Form(None),
    amount: float = Form(...),
    commission_type: str = Form(None),
    description: str = Form(None),
    db: AsyncSession = Depends(get_db)
):
    """Add new earning entry"""
    admin = await get_current_admin(request, db)
    if not admin:
        return RedirectResponse(url="/admin/login", status_code=303)
    
    earning = Earning(
        source_type=source_type,
        source_name=source_name,
        lead_name=lead_name,
        amount=amount,
        commission_type=commission_type,
        description=description
    )
    db.add(earning)
    await db.commit()
    
    return RedirectResponse(url="/admin/earnings", status_code=303)
