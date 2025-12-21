from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.user import Token, UserLogin
from app.services.auth_service import AuthService

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/login", response_model=Token)
async def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    """
    Authenticate user and return JWT token.
    
    Args:
        form_data: OAuth2 form with username (email) and password
        db: Database session
        
    Returns:
        JWT access token
    """
    # Convert form_data to UserLogin (username is email in OAuth2)
    login_data = UserLogin(email=form_data.username, password=form_data.password)
    
    # Authenticate user
    user = AuthService.authenticate_user(db, login_data)
    
    # Create token
    token = AuthService.create_token(user)
    
    return token
