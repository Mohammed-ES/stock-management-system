from typing import List, Optional
from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.product import Product
from app.models.category import Category
from app.schemas.product import ProductCreate, ProductUpdate


class ProductService:
    """Service layer for product operations."""
    
    @staticmethod
    def get_all_products(db: Session) -> List[Product]:
        """
        Get all products.
        
        Args:
            db: Database session
            
        Returns:
            List of products
        """
        return db.query(Product).all()
    
    @staticmethod
    def get_product_by_id(db: Session, product_id: int) -> Optional[Product]:
        """
        Get product by ID.
        
        Args:
            db: Database session
            product_id: Product ID
            
        Returns:
            Product object or None
        """
        return db.query(Product).filter(Product.id == product_id).first()
    
    @staticmethod
    def create_product(db: Session, product_data: ProductCreate) -> Product:
        """
        Create a new product.
        
        Args:
            db: Database session
            product_data: Product creation data
            
        Returns:
            Created product object
            
        Raises:
            HTTPException: If category doesn't exist
        """
        # Verify category exists
        category = db.query(Category).filter(Category.id == product_data.category_id).first()
        if not category:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Category not found"
            )
        
        # Create product
        db_product = Product(**product_data.model_dump())
        db.add(db_product)
        db.commit()
        db.refresh(db_product)
        
        return db_product
    
    @staticmethod
    def update_product(db: Session, product_id: int, product_data: ProductUpdate) -> Product:
        """
        Update a product.
        
        Args:
            db: Database session
            product_id: Product ID
            product_data: Product update data
            
        Returns:
            Updated product object
            
        Raises:
            HTTPException: If product or category not found
        """
        db_product = db.query(Product).filter(Product.id == product_id).first()
        if not db_product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Product not found"
            )
        
        # If category_id is being updated, verify it exists
        if product_data.category_id:
            category = db.query(Category).filter(Category.id == product_data.category_id).first()
            if not category:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Category not found"
                )
        
        # Update fields
        update_data = product_data.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(db_product, key, value)
        
        db.commit()
        db.refresh(db_product)
        
        return db_product
    
    @staticmethod
    def delete_product(db: Session, product_id: int) -> bool:
        """
        Delete a product.
        
        Args:
            db: Database session
            product_id: Product ID
            
        Returns:
            True if deleted successfully
            
        Raises:
            HTTPException: If product not found
        """
        db_product = db.query(Product).filter(Product.id == product_id).first()
        if not db_product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Product not found"
            )
        
        db.delete(db_product)
        db.commit()
        
        return True
