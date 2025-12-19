from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional

from app.models.movement import MovementType


class MovementBase(BaseModel):
    """Base movement schema."""
    product_id: int = Field(..., gt=0)
    quantity: int = Field(..., gt=0)
    type: MovementType


class MovementCreate(MovementBase):
    """Schema for creating a stock movement."""
    pass


class MovementResponse(MovementBase):
    """Schema for movement response."""
    id: int
    date: datetime
    created_by: int
    
    class Config:
        from_attributes = True


class MovementWithDetails(MovementResponse):
    """Schema for movement with product and user details."""
    product_name: Optional[str] = None
    user_name: Optional[str] = None
