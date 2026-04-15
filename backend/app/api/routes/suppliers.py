from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps.auth import get_current_business
from app.core.database import get_db
from app.models import Business
from app.schemas.supplier import SupplierCreate, SupplierRead
from app.services.inventory import create_supplier, list_suppliers


router = APIRouter(prefix="/suppliers", tags=["suppliers"])


@router.get("", response_model=list[SupplierRead])
def get_suppliers(
    db: Session = Depends(get_db), current_business: Business = Depends(get_current_business)
) -> list[SupplierRead]:
    return list_suppliers(db, current_business.id)


@router.post("", response_model=SupplierRead, status_code=status.HTTP_201_CREATED)
def add_supplier(
    payload: SupplierCreate,
    db: Session = Depends(get_db),
    current_business: Business = Depends(get_current_business),
) -> SupplierRead:
    return create_supplier(db, current_business.id, payload)
