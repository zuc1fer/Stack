from pydantic import BaseModel, EmailStr

from app.schemas.business import BusinessCreate, BusinessRead
from app.schemas.user import OwnerCreate, UserRead


class RegisterBusinessRequest(BaseModel):
    business: BusinessCreate
    owner: OwnerCreate


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class SessionResponse(BaseModel):
    user: UserRead
    business: BusinessRead


class AuthResponse(SessionResponse):
    access_token: str
    token_type: str = "bearer"
