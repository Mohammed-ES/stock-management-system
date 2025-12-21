from pydantic_settings import BaseSettings
from typing import List
import logging

logger = logging.getLogger(__name__)


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""
    
    # Database
    DATABASE_URL: str = "postgresql://user:password@localhost:5432/stock_management"
    
    # JWT
    SECRET_KEY: str = "your-secret-key-here-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # CORS
    ALLOWED_ORIGINS: str = "http://localhost:3000,http://localhost:3001"
    
    # App
    APP_NAME: str = "Stock Management API"
    DEBUG: bool = True
    
    @property
    def origins_list(self) -> List[str]:
        """Convert comma-separated origins to list."""
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",")]
    
    def validate_environment(self) -> None:
        """Validate critical environment variables."""
        errors = []
        
        # Check SECRET_KEY is not default
        if self.SECRET_KEY == "your-secret-key-here-change-in-production":
            errors.append("SECRET_KEY must be changed from default value")
        
        # Check SECRET_KEY length (minimum 32 characters recommended)
        if len(self.SECRET_KEY) < 32:
            errors.append("SECRET_KEY should be at least 32 characters long")
        
        # Validate DATABASE_URL format
        if not self.DATABASE_URL.startswith(("postgresql://", "sqlite:///")):
            errors.append("DATABASE_URL must be a valid PostgreSQL or SQLite connection string")
        
        # Check CORS origins in production
        if not self.DEBUG and "localhost" in self.ALLOWED_ORIGINS:
            logger.warning("Production mode with localhost in ALLOWED_ORIGINS - verify this is intentional")
        
        if errors:
            error_msg = "Environment validation failed:\\n" + "\\n".join(f"  - {e}" for e in errors)
            raise ValueError(error_msg)
    
    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
