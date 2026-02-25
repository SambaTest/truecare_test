"""
Public routes for the Financial Advisory website
"""
from fastapi import APIRouter, Request, Form, Depends
from fastapi.responses import HTMLResponse, RedirectResponse, FileResponse
from fastapi.templating import Jinja2Templates
from sqlalchemy.ext.asyncio import AsyncSession
from ..database import get_db
from ..config import DATABASE_ENABLED
from ..seo_data import get_combined_keywords, get_all_districts

import os as _os

router = APIRouter()
_templates_dir = _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "templates")
templates = Jinja2Templates(directory=_templates_dir)


@router.get("/robots.txt")
async def robots():
    """Serve robots.txt for SEO"""
    return FileResponse("app/static/robots.txt", media_type="text/plain")


@router.get("/sitemap.xml")
async def sitemap():
    """Serve sitemap.xml for SEO"""
    return FileResponse("app/static/sitemap.xml", media_type="application/xml")


@router.get("/", response_class=HTMLResponse)
async def home(request: Request):
    """Home page - 3 Main Options (Savings, Investment, FD)"""
    return templates.TemplateResponse("public/home.html", {"request": request})


@router.get("/services", response_class=HTMLResponse)
async def services(request: Request):
    """Insurance Selection page"""
    return templates.TemplateResponse("public/insurance_selection.html", {"request": request})


@router.get("/insurance-selection", response_class=HTMLResponse)
async def insurance_selection(request: Request):
    """Insurance Selection page"""
    return templates.TemplateResponse("public/insurance_selection.html", {"request": request})


@router.get("/savings-selection", response_class=HTMLResponse)
async def savings_selection(request: Request):
    """Savings Selection - Monthly vs Yearly"""
    return templates.TemplateResponse("public/savings_selection.html", {"request": request})


@router.get("/investment-selection", response_class=HTMLResponse)
async def investment_selection(request: Request):
    """Investment Selection - Rentals vs One-time"""
    return templates.TemplateResponse("public/investment_selection.html", {"request": request})


@router.get("/fd-selection", response_class=HTMLResponse)
async def fd_selection(request: Request):
    """Fixed Deposit Selection - Chits, Prop, FD"""
    return templates.TemplateResponse("public/fd_selection.html", {"request": request})


@router.get("/investment", response_class=HTMLResponse)
async def investment(request: Request):
    """Investment services page"""
    return templates.TemplateResponse("public/investment.html", {"request": request})


@router.get("/savings", response_class=HTMLResponse)
async def savings(request: Request):
    """Savings services page"""
    return templates.TemplateResponse("public/savings.html", {"request": request})


@router.get("/borrowing", response_class=HTMLResponse)
async def borrowing(request: Request):
    """Borrowing services page"""
    return templates.TemplateResponse("public/borrowing.html", {"request": request})


@router.get("/property", response_class=HTMLResponse)
async def property_page(request: Request):
    """Property services page"""
    return templates.TemplateResponse("public/property.html", {"request": request})


@router.get("/insurance", response_class=HTMLResponse)
async def insurance(request: Request):
    """Insurance services page"""
    return templates.TemplateResponse("public/insurance.html", {"request": request})


@router.get("/land", response_class=HTMLResponse)
async def land(request: Request):
    """Land/House requirements page"""
    return templates.TemplateResponse("public/land.html", {"request": request})


@router.get("/contact", response_class=HTMLResponse)
async def contact(request: Request):
    """Contact page"""
    return templates.TemplateResponse("public/contact.html", {"request": request})


@router.get("/marketing", response_class=HTMLResponse)
async def marketing(request: Request):
    """Digital Marketing services page"""
    return templates.TemplateResponse("public/marketing.html", {"request": request})


@router.get("/chits", response_class=HTMLResponse)
async def chits(request: Request):
    """Chits page"""
    return templates.TemplateResponse("public/chits.html", {"request": request})



@router.post("/submit-enquiry")
async def submit_enquiry(
    request: Request,
    full_name: str = Form(...),
    mobile: str = Form(...),
    email: str = Form(None),
    city: str = Form(None),
    state: str = Form(None),
    service_type: str = Form(...),
    investment_amount: str = Form(None),
    preferred_time: str = Form(None),
    message: str = Form(None),
    db: AsyncSession = Depends(get_db)
):
    """Handle enquiry form submission"""
    
    # If database is enabled, save to database
    if DATABASE_ENABLED and db is not None:
        from ..models.enquiry import Enquiry
        enquiry = Enquiry(
            full_name=full_name,
            mobile=mobile,
            email=email,
            city=city,
            state=state,
            service_type=service_type,
            investment_amount=investment_amount,
            preferred_time=preferred_time,
            message=message
        )
        db.add(enquiry)
        await db.commit()
    else:
        # In serverless mode without DB, just log the enquiry
        # In production, you could send this to an external service (email, webhook, etc.)
        print(f"📧 New Enquiry (serverless mode): {full_name} - {mobile} - {service_type}")
    
    # Return success page
    return templates.TemplateResponse("public/thank_you.html", {
        "request": request,
        "name": full_name
    })


@router.post("/submit-chit-enquiry")
async def submit_chit_enquiry(
    request: Request,
    full_name: str = Form(...),
    mobile: str = Form(...),
    chit_value: str = Form(None),
    goal: str = Form(None),
    min_budget: str = Form(None),
    max_budget: str = Form(None),
    description: str = Form(None),
    db: AsyncSession = Depends(get_db)
):
    """Handle chit fund enquiry form submission with budget details"""
    
    # Format the service type with all chit details
    goal_labels = {
        'all': 'General Interest',
        'save': 'Save Money',
        'advance': 'Get Advance',
        'grow': 'Grow Wealth'
    }
    goal_text = goal_labels.get(goal, goal) if goal else 'Not specified'
    
    # Format budget range
    budget_range = ""
    if min_budget:
        budget_range += f"Min: ₹{int(min_budget):,}/month"
    if max_budget:
        budget_range += f" | Max: ₹{int(max_budget):,}/month" if budget_range else f"Max: ₹{int(max_budget):,}/month"
    
    service_type = f"Chit Fund - {chit_value}" if chit_value else "Chit Fund Enquiry"
    
    # Compile message with all details
    full_message = f"""
Goal: {goal_text}
Budget: {budget_range if budget_range else 'Not specified'}
Interested In: {chit_value if chit_value else 'General'}
---
{description if description else 'No additional comments'}
    """.strip()
    
    # If database is enabled, save to database
    if DATABASE_ENABLED and db is not None:
        from ..models.enquiry import Enquiry
        enquiry = Enquiry(
            full_name=full_name,
            mobile=mobile,
            service_type=service_type,
            investment_amount=budget_range if budget_range else None,
            message=full_message
        )
        db.add(enquiry)
        await db.commit()
    else:
        # In serverless mode without DB, just log the enquiry
        print(f"📧 New Chit Enquiry: {full_name} - {mobile} - {chit_value}")
        print(f"   Goal: {goal_text} | Budget: {budget_range}")
        print(f"   Description: {description}")
    
    # Return success page
    return templates.TemplateResponse("public/thank_you.html", {
        "request": request,
        "name": full_name
    })
