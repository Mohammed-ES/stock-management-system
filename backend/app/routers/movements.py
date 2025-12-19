from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models.movement import StockMovement
from app.models.product import Product
from app.schemas.movement import MovementCreate, MovementResponse, MovementWithDetails
from app.core.security import get_current_user_id

router = APIRouter(prefix="/api/movements", tags=["Stock Movements"])


@router.get("", response_model=List[MovementWithDetails])
async def get_movements(
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id)
):
    """
    Get all stock movements.
    
    Returns:
        List of stock movements with product and user details
    """
    movements = db.query(StockMovement).all()
    
    # Enrich with product and user details
    result = []
    for movement in movements:
        movement_dict = MovementResponse.model_validate(movement).model_dump()
        movement_dict["product_name"] = movement.product.name if movement.product else None
        movement_dict["user_name"] = movement.user.name if movement.user else None
        result.append(MovementWithDetails(**movement_dict))
    
    return result


@router.post("", response_model=MovementResponse, status_code=status.HTTP_201_CREATED)
async def create_movement(
    movement_data: MovementCreate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id)
):
    """
    Create a new stock movement and update product quantity.
    
    Args:
        movement_data: Movement creation data
        
    Returns:
        Created movement
    """
    # Verify product exists
    product = db.query(Product).filter(Product.id == movement_data.product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    # Update product quantity based on movement type
    if movement_data.type == "IN":
        product.quantity += movement_data.quantity
    else:  # OUT
        if product.quantity < movement_data.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Insufficient stock quantity"
            )
        product.quantity -= movement_data.quantity
    
    # Create movement
    db_movement = StockMovement(
        **movement_data.model_dump(),
        created_by=current_user_id
    )
    
    db.add(db_movement)
    db.commit()
    db.refresh(db_movement)
    
    return MovementResponse.model_validate(db_movement)
