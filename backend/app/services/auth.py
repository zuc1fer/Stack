import re

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import get_password_hash, verify_password
from app.models import Business, User
from app.schemas.auth import RegisterBusinessRequest


def normalize_slug(value: str) -> str:
    slug = re.sub(r"[^a-z0-9-]+", "-", value.lower()).strip("-")
    slug = re.sub(r"-{2,}", "-", slug)
    return slug


def create_business_with_owner(
    db: Session, payload: RegisterBusinessRequest
) -> tuple[Business, User]:
    slug = normalize_slug(payload.business.slug)
    existing_business = db.scalar(select(Business).where(Business.slug == slug))
    if existing_business:
        raise ValueError("A business with that slug already exists.")

    existing_user = db.scalar(select(User).where(User.email == payload.owner.email))
    if existing_user:
        raise ValueError("That email address is already in use.")

    business = Business(**payload.business.model_dump(exclude={"slug"}), slug=slug)
    user = User(
        business=business,
        email=payload.owner.email,
        full_name=payload.owner.full_name,
        password_hash=get_password_hash(payload.owner.password),
        is_owner=True,
    )

    db.add(business)
    db.add(user)
    db.commit()
    db.refresh(business)
    db.refresh(user)
    return business, user


def authenticate_user(db: Session, email: str, password: str) -> User | None:
    user = db.scalar(select(User).where(User.email == email))
    if not user or not verify_password(password, user.password_hash):
        return None

    if not user.is_active:
        return None

    return user
