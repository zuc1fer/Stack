from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel

from app.models.stock_movement import MovementType


class LowStockItem(BaseModel):
    id: UUID
    name: str
    sku: str
    quantity_in_stock: int
    reorder_level: int


class StockSnapshotItem(BaseModel):
    id: UUID
    name: str
    quantity_in_stock: int
    reorder_level: int


class RecentMovementItem(BaseModel):
    id: UUID
    product_name: str
    movement_type: MovementType
    quantity: int
    created_at: datetime


class DashboardOverview(BaseModel):
    business_name: str
    total_products: int
    total_suppliers: int
    total_stock_units: int
    inventory_value: Decimal
    low_stock_count: int
    low_stock_items: list[LowStockItem]
    stock_snapshot: list[StockSnapshotItem]
    recent_movements: list[RecentMovementItem]
