from sqlalchemy import Column, Integer, String, Text

from app.database import Base


class Category(Base):
    """Category model for product categorization."""
    
    __tablename__ = "categories"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, unique=True)
    description = Column(Text, nullable=True)
    
    def __repr__(self):
        return f"<Category(id={self.id}, name={self.name})>"
