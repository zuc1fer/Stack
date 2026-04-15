from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.models.stock_movement import MovementType


class StockMovementCreate(BaseModel):
    product_id: UUID
    movement_type: MovementType
    quantity: int = Field(description="Positive for restock and sale. Can be negative for adjustment.")
    unit_cost: Decimal | None = Field(default=None, gt=0)
    note: str | None = None

    @model_validator(mode="after")
    def validate_quantity(self) -> "StockMovementCreate":
        if self.movement_type in {MovementType.RESTOCK, MovementType.SALE} and self.quantity <= 0:
            raise ValueError("Restock and sale quantities must be positive.")

        if self.movement_type is MovementType.ADJUSTMENT and self.quantity == 0:
            raise ValueError("Adjustment quantity cannot be zero.")

        return self


class StockMovementRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    business_id: UUID
    product_id: UUID
    product_name: str
    movement_type: MovementType
    quantity: int
    unit_cost: Decimal | None = None
    note: str | None = None
    created_at: datetime
    updated_at: datetime
