from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps.auth import get_current_business
from app.core.database import get_db
from app.models import Business
from app.schemas.stock_movement import StockMovementCreate, StockMovementRead
from app.services.inventory import create_stock_movement, list_stock_movements


router = APIRouter(prefix="/stock-movements", tags=["stock"])


@router.get("", response_model=list[StockMovementRead])
def get_stock_movements(
    db: Session = Depends(get_db), current_business: Business = Depends(get_current_business)
) -> list[StockMovementRead]:
    movements = list_stock_movements(db, current_business.id)
    return [
        StockMovementRead(
            id=movement.id,
            business_id=movement.business_id,
            product_id=movement.product_id,
            product_name=movement.product.name,
            movement_type=movement.movement_type,
            quantity=movement.quantity,
            unit_cost=movement.unit_cost,
            note=movement.note,
            created_at=movement.created_at,
            updated_at=movement.updated_at,
        )
        for movement in movements
    ]


@router.post("", response_model=StockMovementRead, status_code=status.HTTP_201_CREATED)
def add_stock_movement(
    payload: StockMovementCreate,
    db: Session = Depends(get_db),
    current_business: Business = Depends(get_current_business),
) -> StockMovementRead:
    try:
        movement = create_stock_movement(db, current_business.id, payload)
    except ValueError as exc:
        status_code = status.HTTP_404_NOT_FOUND if "not found" in str(exc).lower() else 400
        raise HTTPException(status_code=status_code, detail=str(exc))

    return StockMovementRead(
        id=movement.id,
        business_id=movement.business_id,
        product_id=movement.product_id,
        product_name=movement.product.name,
        movement_type=movement.movement_type,
        quantity=movement.quantity,
        unit_cost=movement.unit_cost,
        note=movement.note,
        created_at=movement.created_at,
        updated_at=movement.updated_at,
    )
