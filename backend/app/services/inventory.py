from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models import MovementType, Product, StockMovement, Supplier
from app.schemas.product import ProductCreate, ProductUpdate
from app.schemas.stock_movement import StockMovementCreate
from app.schemas.supplier import SupplierCreate


def list_suppliers(db: Session, business_id: UUID) -> list[Supplier]:
    statement = (
        select(Supplier)
        .where(Supplier.business_id == business_id)
        .order_by(Supplier.name.asc())
    )
    return list(db.scalars(statement))


def create_supplier(db: Session, business_id: UUID, payload: SupplierCreate) -> Supplier:
    supplier = Supplier(business_id=business_id, **payload.model_dump())
    db.add(supplier)
    db.commit()
    db.refresh(supplier)
    return supplier


def list_products(db: Session, business_id: UUID) -> list[Product]:
    statement = (
        select(Product)
        .options(selectinload(Product.supplier))
        .where(Product.business_id == business_id)
        .order_by(Product.created_at.desc())
    )
    return list(db.scalars(statement))


def create_product(db: Session, business_id: UUID, payload: ProductCreate) -> Product:
    existing = db.scalar(
        select(Product).where(Product.business_id == business_id, Product.sku == payload.sku)
    )
    if existing:
        raise ValueError("A product with that SKU already exists for this business.")

    if payload.supplier_id:
        supplier = db.scalar(
            select(Supplier).where(
                Supplier.id == payload.supplier_id, Supplier.business_id == business_id
            )
        )
        if not supplier:
            raise ValueError("Supplier not found.")

    product = Product(business_id=business_id, **payload.model_dump())
    db.add(product)
    db.commit()
    db.refresh(product)
    return db.scalar(
        select(Product).options(selectinload(Product.supplier)).where(Product.id == product.id)
    ) or product


def get_product(db: Session, business_id: UUID, product_id: UUID) -> Product:
    product = db.scalar(
        select(Product)
        .options(selectinload(Product.supplier))
        .where(Product.id == product_id, Product.business_id == business_id)
    )
    if not product:
        raise ValueError("Product not found.")
    return product


def update_product(
    db: Session, business_id: UUID, product_id: UUID, payload: ProductUpdate
) -> Product:
    product = get_product(db, business_id, product_id)
    update_data = payload.model_dump(exclude_unset=True)

    if "sku" in update_data:
        existing = db.scalar(
            select(Product).where(
                Product.business_id == business_id,
                Product.sku == update_data["sku"],
                Product.id != product_id,
            )
        )
        if existing:
            raise ValueError("Another product already uses that SKU.")

    supplier_id = update_data.get("supplier_id")
    if supplier_id:
        supplier = db.scalar(
            select(Supplier).where(Supplier.id == supplier_id, Supplier.business_id == business_id)
        )
        if not supplier:
            raise ValueError("Supplier not found.")

    for field, value in update_data.items():
        setattr(product, field, value)

    db.add(product)
    db.commit()
    db.refresh(product)
    return db.scalar(
        select(Product).options(selectinload(Product.supplier)).where(Product.id == product.id)
    ) or product


def list_stock_movements(db: Session, business_id: UUID) -> list[StockMovement]:
    statement = (
        select(StockMovement)
        .options(selectinload(StockMovement.product))
        .where(StockMovement.business_id == business_id)
        .order_by(StockMovement.created_at.desc())
    )
    return list(db.scalars(statement))


def create_stock_movement(
    db: Session, business_id: UUID, payload: StockMovementCreate
) -> StockMovement:
    product = db.scalar(
        select(Product).where(Product.id == payload.product_id, Product.business_id == business_id)
    )
    if not product:
        raise ValueError("Product not found.")

    delta = payload.quantity
    if payload.movement_type == MovementType.SALE:
        delta = -payload.quantity

    next_quantity = product.quantity_in_stock + delta
    if next_quantity < 0:
        raise ValueError("This movement would make stock negative.")

    product.quantity_in_stock = next_quantity
    if payload.movement_type == MovementType.RESTOCK and payload.unit_cost is not None:
        product.cost_price = payload.unit_cost

    movement = StockMovement(business_id=business_id, **payload.model_dump())
    db.add(product)
    db.add(movement)
    db.commit()
    db.refresh(movement)
    return db.scalar(
        select(StockMovement)
        .options(selectinload(StockMovement.product))
        .where(StockMovement.id == movement.id)
    ) or movement
