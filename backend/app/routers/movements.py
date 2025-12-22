from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Dict, Any
from datetime import datetime, timedelta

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


@router.get("/recent", response_model=List[MovementWithDetails])
async def get_recent_movements(
    limit: int = Query(5, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id)
):
    """
    Get recent stock movements.
    
    Args:
        limit: Maximum number of movements to return (default: 5)
        
    Returns:
        List of recent movements with details
    """
    movements = (
        db.query(StockMovement)
        .order_by(StockMovement.date.desc())
        .limit(limit)
        .all()
    )
    
    result = []
    for movement in movements:
        movement_dict = MovementResponse.model_validate(movement).model_dump()
        movement_dict["product_name"] = movement.product.name if movement.product else None
        movement_dict["user_name"] = movement.user.name if movement.user else None
        result.append(MovementWithDetails(**movement_dict))
    
    return result


@router.get("/flow", response_model=Dict[str, Any])
async def get_stock_flow(
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id)
):
    """
    Get stock flow data for charts and analytics.
    
    Returns:
        Stock flow data with entries, exits, and time series
    """
    # Get movements from last 30 days
    thirty_days_ago = datetime.now() - timedelta(days=30)
    
    movements = (
        db.query(StockMovement)
        .filter(StockMovement.date >= thirty_days_ago)
        .order_by(StockMovement.date.asc())
        .all()
    )
    
    # Calculate totals
    total_entries = sum(m.quantity for m in movements if m.type == "IN")
    total_exits = sum(m.quantity for m in movements if m.type == "OUT")
    
    # Group by date for time series
    daily_data = {}
    for movement in movements:
        date_key = movement.date.strftime("%Y-%m-%d")
        if date_key not in daily_data:
            daily_data[date_key] = {"entries": 0, "exits": 0}
        
        if movement.type == "IN":
            daily_data[date_key]["entries"] += movement.quantity
        else:
            daily_data[date_key]["exits"] += movement.quantity
    
    # Convert to arrays for charts
    dates = sorted(daily_data.keys())
    entries = [daily_data[d]["entries"] for d in dates]
    exits = [daily_data[d]["exits"] for d in dates]
    
    return {
        "total_entries": total_entries,
        "total_exits": total_exits,
        "dates": dates,
        "entries": entries,
        "exits": exits
    }
