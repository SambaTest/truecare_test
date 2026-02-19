from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from database import get_session
from models import User
from auth_utils import verify_password, create_access_token, get_password_hash
from pydantic import BaseModel

router = APIRouter()

class LoginRequest(BaseModel):
    email: str
    password: str

class Token(BaseModel):
    token: str
    user: dict

@router.post("/login", response_model=Token)
def login(login_data: LoginRequest, session: Session = Depends(get_session)):
    statement = select(User).where(User.email == login_data.email)
    user = session.exec(statement).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Check password - support both plain text and hashed
    password_valid = False
    
    # First try plain text comparison (for legacy data)
    if user.password == login_data.password:
        password_valid = True
    else:
        # Try bcrypt verification only if password looks like a hash
        try:
            if user.password and user.password.startswith('$2'):
                password_valid = verify_password(login_data.password, user.password)
        except Exception:
            # If bcrypt fails, password doesn't match
            password_valid = False
    
    if not password_valid:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Create simple user dict response (excluding password)
    user_data = {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "tenant_id": user.tenant_id
    }
    
    access_token = create_access_token(data={"sub": user.email, "role": user.role})
    return {"token": access_token, "user": user_data}
