"""
Public routes for the Financial Advisory website
"""
from fastapi import APIRouter, Request, Form, Depends
from fastapi.responses import HTMLResponse, RedirectResponse
from fastapi.templating import Jinja2Templates
from sqlalchemy.ext.asyncio import AsyncSession
from ..database import get_db
from ..config import DATABASE_ENABLED

router = APIRouter()
templates = Jinja2Templates(directory="app/templates")


@router.get("/", response_class=HTMLResponse)
async def home(request: Request):
    """Home page"""
    return templates.TemplateResponse("public/home.html", {"request": request})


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
    """Chit Fund services page"""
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
