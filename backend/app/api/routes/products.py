from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps.auth import get_current_business
from app.core.database import get_db
from app.models import Business
from app.schemas.product import ProductCreate, ProductRead, ProductUpdate
from app.services.inventory import create_product, list_products, update_product


router = APIRouter(prefix="/products", tags=["products"])


@router.get("", response_model=list[ProductRead])
def get_products(
    db: Session = Depends(get_db), current_business: Business = Depends(get_current_business)
) -> list[ProductRead]:
    return list_products(db, current_business.id)


@router.post("", response_model=ProductRead, status_code=status.HTTP_201_CREATED)
def add_product(
    payload: ProductCreate,
    db: Session = Depends(get_db),
    current_business: Business = Depends(get_current_business),
) -> ProductRead:
    try:
        return create_product(db, current_business.id, payload)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))


@router.put("/{product_id}", response_model=ProductRead)
def edit_product(
    product_id: UUID,
    payload: ProductUpdate,
    db: Session = Depends(get_db),
    current_business: Business = Depends(get_current_business),
) -> ProductRead:
    try:
        return update_product(db, current_business.id, product_id, payload)
    except ValueError as exc:
        status_code = status.HTTP_404_NOT_FOUND if "not found" in str(exc).lower() else 400
        raise HTTPException(status_code=status_code, detail=str(exc))
