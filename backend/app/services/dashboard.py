from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Business, Product, StockMovement, Supplier
from app.schemas.dashboard import (
    DashboardOverview,
    LowStockItem,
    RecentMovementItem,
    StockSnapshotItem,
)


def build_dashboard_overview(db: Session, business_id: UUID) -> DashboardOverview:
    business = db.scalar(select(Business).where(Business.id == business_id))
    if not business:
        raise ValueError("Business not found.")

    total_products = db.scalar(
        select(func.count(Product.id)).where(Product.business_id == business_id)
    ) or 0
    total_suppliers = db.scalar(
        select(func.count(Supplier.id)).where(Supplier.business_id == business_id)
    ) or 0
    total_stock_units = db.scalar(
        select(func.coalesce(func.sum(Product.quantity_in_stock), 0)).where(
            Product.business_id == business_id
        )
    ) or 0
    inventory_value = db.scalar(
        select(
            func.coalesce(func.sum(Product.quantity_in_stock * Product.cost_price), 0)
        ).where(Product.business_id == business_id)
    ) or 0
    low_stock_count = db.scalar(
        select(func.count(Product.id)).where(
            Product.business_id == business_id,
            Product.reorder_level > 0,
            Product.quantity_in_stock <= Product.reorder_level,
        )
    ) or 0

    low_stock_items = list(
        db.scalars(
            select(Product)
            .where(
                Product.business_id == business_id,
                Product.reorder_level > 0,
                Product.quantity_in_stock <= Product.reorder_level,
            )
            .order_by(Product.quantity_in_stock.asc(), Product.name.asc())
            .limit(5)
        )
    )
    stock_snapshot = list(
        db.scalars(
            select(Product)
            .where(Product.business_id == business_id)
            .order_by(Product.quantity_in_stock.desc(), Product.name.asc())
            .limit(8)
        )
    )
    recent_movements = list(
        db.scalars(
            select(StockMovement)
            .where(StockMovement.business_id == business_id)
            .order_by(StockMovement.created_at.desc())
            .limit(6)
        )
    )

    product_lookup = {
        product.id: product.name
        for product in db.scalars(
            select(Product).where(
                Product.id.in_([movement.product_id for movement in recent_movements])
            )
        )
    }

    return DashboardOverview(
        business_name=business.name,
        total_products=total_products,
        total_suppliers=total_suppliers,
        total_stock_units=total_stock_units,
        inventory_value=inventory_value,
        low_stock_count=low_stock_count,
        low_stock_items=[
            LowStockItem(
                id=product.id,
                name=product.name,
                sku=product.sku,
                quantity_in_stock=product.quantity_in_stock,
                reorder_level=product.reorder_level,
            )
            for product in low_stock_items
        ],
        stock_snapshot=[
            StockSnapshotItem(
                id=product.id,
                name=product.name,
                quantity_in_stock=product.quantity_in_stock,
                reorder_level=product.reorder_level,
            )
            for product in stock_snapshot
        ],
        recent_movements=[
            RecentMovementItem(
                id=movement.id,
                product_name=product_lookup.get(movement.product_id, "Unknown"),
                movement_type=movement.movement_type,
                quantity=movement.quantity,
                created_at=movement.created_at,
            )
            for movement in recent_movements
        ],
    )
