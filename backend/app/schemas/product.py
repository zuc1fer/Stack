from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.supplier import SupplierRead


class ProductBase(BaseModel):
    supplier_id: UUID | None = None
    sku: str = Field(min_length=2, max_length=64)
    name: str = Field(min_length=2, max_length=120)
    description: str | None = None
    category: str | None = Field(default=None, max_length=120)
    unit: str = Field(default="pcs", min_length=1, max_length=32)
    cost_price: Decimal = Field(gt=0)
    selling_price: Decimal = Field(gt=0)
    reorder_level: int = Field(default=5, ge=0)


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    supplier_id: UUID | None = None
    sku: str | None = Field(default=None, min_length=2, max_length=64)
    name: str | None = Field(default=None, min_length=2, max_length=120)
    description: str | None = None
    category: str | None = Field(default=None, max_length=120)
    unit: str | None = Field(default=None, min_length=1, max_length=32)
    cost_price: Decimal | None = Field(default=None, gt=0)
    selling_price: Decimal | None = Field(default=None, gt=0)
    reorder_level: int | None = Field(default=None, ge=0)


class ProductRead(ProductBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    business_id: UUID
    quantity_in_stock: int
    created_at: datetime
    updated_at: datetime
    supplier: SupplierRead | None = None
