from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models.product import Product
from app.schemas.product import ProductCreate, ProductUpdate, ProductResponse, ProductWithCategory
from app.services.product_service import ProductService
from app.core.security import get_current_user_id

router = APIRouter(prefix="/api/products", tags=["Products"])


@router.get("", response_model=List[ProductWithCategory])
async def get_products(
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id)
):
    """
    Get all products.
    
    Returns:
        List of products with category names
    """
    products = ProductService.get_all_products(db)
    
    # Enrich with category name
    result = []
    for product in products:
        product_dict = ProductResponse.model_validate(product).model_dump()
        product_dict["category_name"] = product.category.name if product.category else None
        result.append(ProductWithCategory(**product_dict))
    
    return result


@router.get("/{product_id}", response_model=ProductWithCategory)
async def get_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id)
):
    """
    Get product by ID.
    
    Args:
        product_id: Product ID
        
    Returns:
        Product details with category name
    """
    product = ProductService.get_product_by_id(db, product_id)
    
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    product_dict = ProductResponse.model_validate(product).model_dump()
    product_dict["category_name"] = product.category.name if product.category else None
    
    return ProductWithCategory(**product_dict)


@router.post("", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
async def create_product(
    product_data: ProductCreate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id)
):
    """
    Create a new product.
    
    Args:
        product_data: Product creation data
        
    Returns:
        Created product
    """
    product = ProductService.create_product(db, product_data)
    return ProductResponse.model_validate(product)


@router.put("/{product_id}", response_model=ProductResponse)
async def update_product(
    product_id: int,
    product_data: ProductUpdate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id)
):
    """
    Update a product.
    
    Args:
        product_id: Product ID
        product_data: Product update data
        
    Returns:
        Updated product
    """
    product = ProductService.update_product(db, product_id, product_data)
    return ProductResponse.model_validate(product)


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id)
):
    """
    Delete a product.
    
    Args:
        product_id: Product ID
    """
    ProductService.delete_product(db, product_id)
    return None
