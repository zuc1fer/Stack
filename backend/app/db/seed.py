from decimal import Decimal

from sqlalchemy import select

from app.core.database import SessionLocal
from app.models import Business, Product, StockMovement, Supplier
from app.models.stock_movement import MovementType
from app.schemas.auth import RegisterBusinessRequest
from app.schemas.business import BusinessCreate
from app.schemas.product import ProductCreate
from app.schemas.stock_movement import StockMovementCreate
from app.schemas.supplier import SupplierCreate
from app.schemas.user import OwnerCreate
from app.services.auth import create_business_with_owner
from app.services.inventory import create_product, create_stock_movement, create_supplier


def ensure_supplier(db, business_id, payload: SupplierCreate) -> Supplier:
    existing_supplier = db.scalar(
        select(Supplier).where(Supplier.business_id == business_id, Supplier.name == payload.name)
    )
    if existing_supplier:
        return existing_supplier

    return create_supplier(db, business_id, payload)


def ensure_product(db, business_id, payload: ProductCreate) -> Product:
    existing_product = db.scalar(
        select(Product).where(Product.business_id == business_id, Product.sku == payload.sku)
    )
    if existing_product:
        return existing_product

    return create_product(db, business_id, payload)


def ensure_stock_movement(db, business_id, payload: StockMovementCreate) -> StockMovement:
    existing_movement = db.scalar(
        select(StockMovement).where(
            StockMovement.business_id == business_id,
            StockMovement.product_id == payload.product_id,
            StockMovement.movement_type == payload.movement_type,
            StockMovement.quantity == payload.quantity,
            StockMovement.note == payload.note,
        )
    )
    if existing_movement:
        return existing_movement

    return create_stock_movement(db, business_id, payload)


def seed() -> None:
    db = SessionLocal()
    try:
        business = db.scalar(select(Business).where(Business.slug == "demo-retail"))
        if not business:
            business, _ = create_business_with_owner(
                db,
                RegisterBusinessRequest(
                    business=BusinessCreate(
                        name="Demo Retail",
                        slug="demo-retail",
                        industry="Retail",
                        email="hello@demoretail.dev",
                        phone="+1 555 0100",
                        currency="USD",
                    ),
                    owner=OwnerCreate(
                        full_name="Demo Owner",
                        email="owner@demoretail.dev",
                        password="password123",
                    ),
                ),
            )

        northwind = ensure_supplier(
            db,
            business.id,
            SupplierCreate(
                name="Northwind Supply Co.",
                contact_name="Maya Chen",
                email="maya@northwindsupply.dev",
                phone="+1 555 0111",
                address="14 Warehouse Lane, Austin, TX",
                notes="Primary supplier for core products.",
            ),
        )
        sunrise = ensure_supplier(
            db,
            business.id,
            SupplierCreate(
                name="Sunrise Packaging",
                contact_name="Daniel Brooks",
                email="daniel@sunrisepackaging.dev",
                phone="+1 555 0112",
                address="88 Industrial Park, Dallas, TX",
                notes="Packaging and restock supplies.",
            ),
        )

        notebook = ensure_product(
            db,
            business.id,
            ProductCreate(
                supplier_id=northwind.id,
                sku="NB-001",
                name="A5 Notebook",
                description="Hard-cover notebook with 200 ruled pages.",
                category="Stationery",
                unit="pcs",
                cost_price=Decimal("3.20"),
                selling_price=Decimal("7.50"),
                reorder_level=20,
            ),
        )
        pen = ensure_product(
            db,
            business.id,
            ProductCreate(
                supplier_id=northwind.id,
                sku="PEN-002",
                name="Gel Pen Pack",
                description="Pack of 5 blue gel pens.",
                category="Stationery",
                unit="pack",
                cost_price=Decimal("2.10"),
                selling_price=Decimal("5.00"),
                reorder_level=15,
            ),
        )
        box = ensure_product(
            db,
            business.id,
            ProductCreate(
                supplier_id=sunrise.id,
                sku="PKG-014",
                name="Shipping Box",
                description="Medium cardboard shipping box.",
                category="Packaging",
                unit="pcs",
                cost_price=Decimal("0.85"),
                selling_price=Decimal("1.75"),
                reorder_level=40,
            ),
        )

        ensure_stock_movement(
            db,
            business.id,
            StockMovementCreate(
                product_id=notebook.id,
                movement_type=MovementType.RESTOCK,
                quantity=60,
                unit_cost=Decimal("3.20"),
                note="Opening inventory batch.",
            ),
        )
        ensure_stock_movement(
            db,
            business.id,
            StockMovementCreate(
                product_id=pen.id,
                movement_type=MovementType.RESTOCK,
                quantity=35,
                unit_cost=Decimal("2.10"),
                note="Opening inventory batch.",
            ),
        )
        ensure_stock_movement(
            db,
            business.id,
            StockMovementCreate(
                product_id=box.id,
                movement_type=MovementType.RESTOCK,
                quantity=90,
                unit_cost=Decimal("0.85"),
                note="Opening inventory batch.",
            ),
        )
        ensure_stock_movement(
            db,
            business.id,
            StockMovementCreate(
                product_id=pen.id,
                movement_type=MovementType.SALE,
                quantity=8,
                note="Demo customer order.",
            ),
        )
        ensure_stock_movement(
            db,
            business.id,
            StockMovementCreate(
                product_id=box.id,
                movement_type=MovementType.ADJUSTMENT,
                quantity=-3,
                note="Damaged during transport.",
            ),
        )

        print("Seed complete. Login with owner@demoretail.dev / password123")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
