from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional


class ProductBase(BaseModel):
    """Base product schema."""
    name: str = Field(..., min_length=1, max_length=200)
    category_id: int = Field(..., gt=0)
    quantity: int = Field(default=0, ge=0)
    unit_price: float = Field(..., gt=0)
    supplier: Optional[str] = Field(None, max_length=200)


class ProductCreate(ProductBase):
    """Schema for creating a product."""
    pass


class ProductUpdate(BaseModel):
    """Schema for updating a product."""
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    category_id: Optional[int] = Field(None, gt=0)
    quantity: Optional[int] = Field(None, ge=0)
    unit_price: Optional[float] = Field(None, gt=0)
    supplier: Optional[str] = Field(None, max_length=200)


class ProductResponse(ProductBase):
    """Schema for product response."""
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True


class ProductWithCategory(ProductResponse):
    """Schema for product with category details."""
    category_name: Optional[str] = None
