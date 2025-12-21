from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Enum
from sqlalchemy.orm import relationship
from datetime import datetime
import enum

from app.database import Base


class MovementType(str, enum.Enum):
    """Stock movement type enumeration."""
    IN = "IN"
    OUT = "OUT"


class StockMovement(Base):
    """Stock movement model for tracking inventory changes."""
    
    __tablename__ = "stock_movements"
    
    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    quantity = Column(Integer, nullable=False)
    type = Column(Enum(MovementType), nullable=False)
    date = Column(DateTime, default=datetime.utcnow, nullable=False)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    # Relationships
    product = relationship("Product", backref="movements")
    user = relationship("User", backref="movements")
    
    def __repr__(self):
        return f"<StockMovement(id={self.id}, product_id={self.product_id}, type={self.type}, quantity={self.quantity})>"
