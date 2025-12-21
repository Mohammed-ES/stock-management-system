# Import all models here for Alembic to detect them
from app.models.user import User, UserRole
from app.models.category import Category
from app.models.product import Product
from app.models.movement import StockMovement, MovementType

__all__ = [
    "User",
    "UserRole",
    "Category",
    "Product",
    "StockMovement",
    "MovementType",
]
