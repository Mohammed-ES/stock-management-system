from typing import TypeVar, Generic, List
from pydantic import BaseModel

T = TypeVar("T")


class PaginatedResponse(BaseModel, Generic[T]):
    """Generic paginated response model."""
    items: List[T]
    total: int
    page: int
    page_size: int
    total_pages: int


def paginate(items: List[T], page: int = 1, page_size: int = 10) -> PaginatedResponse[T]:
    """
    Paginate a list of items.
    
    Args:
        items: List of items to paginate
        page: Current page number (1-indexed)
        page_size: Number of items per page
        
    Returns:
        PaginatedResponse with paginated data
    """
    total = len(items)
    total_pages = (total + page_size - 1) // page_size  # Ceiling division
    
    start = (page - 1) * page_size
    end = start + page_size
    
    return PaginatedResponse(
        items=items[start:end],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages
    )
