from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps.auth import get_current_business, get_current_user
from app.core.database import get_db
from app.core.security import create_access_token
from app.models import Business, User
from app.schemas.auth import AuthResponse, LoginRequest, RegisterBusinessRequest, SessionResponse
from app.services.auth import authenticate_user, create_business_with_owner


router = APIRouter(prefix="/auth", tags=["auth"])


def build_auth_response(user: User, business: Business) -> AuthResponse:
    return AuthResponse(
        access_token=create_access_token(str(user.id)),
        user=user,
        business=business,
    )


@router.post(
    "/register-business",
    response_model=AuthResponse,
    status_code=status.HTTP_201_CREATED,
)
def register_business(
    payload: RegisterBusinessRequest, db: Session = Depends(get_db)
) -> AuthResponse:
    try:
        business, user = create_business_with_owner(db, payload)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))

    return build_auth_response(user=user, business=business)


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)) -> AuthResponse:
    user = authenticate_user(db, payload.email, payload.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password."
        )

    return build_auth_response(user=user, business=user.business)


@router.get("/me", response_model=SessionResponse)
def me(
    current_user: User = Depends(get_current_user),
    current_business: Business = Depends(get_current_business),
) -> SessionResponse:
    return SessionResponse(user=current_user, business=current_business)
