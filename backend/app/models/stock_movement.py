from decimal import Decimal
from enum import Enum
from uuid import UUID

from sqlalchemy import Enum as SqlEnum
from sqlalchemy import ForeignKey, Integer, Numeric, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin, UUIDPrimaryKeyMixin


class MovementType(str, Enum):
    RESTOCK = "restock"
    SALE = "sale"
    ADJUSTMENT = "adjustment"


class StockMovement(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "stock_movements"

    business_id: Mapped[UUID] = mapped_column(Uuid, ForeignKey("businesses.id"), index=True)
    product_id: Mapped[UUID] = mapped_column(Uuid, ForeignKey("products.id"), index=True)
    movement_type: Mapped[MovementType] = mapped_column(
        SqlEnum(
            MovementType,
            values_callable=lambda enum_cls: [member.value for member in enum_cls],
            name="movementtype",
        ),
        nullable=False,
    )
    quantity: Mapped[int] = mapped_column(Integer, nullable=False)
    unit_cost: Mapped[Decimal | None] = mapped_column(Numeric(12, 2))
    note: Mapped[str | None] = mapped_column(Text)

    business = relationship("Business", back_populates="stock_movements")
    product = relationship("Product", back_populates="stock_movements")
