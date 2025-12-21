# 🚀 PRODUCTION DEPLOYMENT CHECKLIST

This guide helps you prepare the Stock Management System backend for production deployment.

## ⚠️ CRITICAL - MUST DO BEFORE PRODUCTION

### 1. Generate Secure SECRET_KEY

**Current Risk:** Default secret key is publicly visible

**Solution:**
```bash
# Generate a cryptographically secure secret key
python -c "import secrets; print('SECRET_KEY=' + secrets.token_urlsafe(32))"
```

**Action:**
1. Run the command above
2. Copy the generated SECRET_KEY
3. Update your `.env` file
4. Never commit `.env` to git (already in `.gitignore`)

---

## 🔒 SECURITY ENHANCEMENTS

### 2. Implement Role-Based Authorization

**File to create:** `app/core/permissions.py`

```python
from fastapi import Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User, UserRole
from app.core.security import get_current_user_id


async def get_current_user(
    current_user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db)
) -> User:
    """Get current user object."""
    user = db.query(User).filter(User.id == current_user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


async def require_admin(
    current_user: User = Depends(get_current_user)
) -> User:
    """Require ADMIN role."""
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )
    return current_user


# Usage in routers:
# @router.delete("/{id}")
# async def delete_category(
#     id: int,
#     db: Session = Depends(get_db),
#     current_user: User = Depends(require_admin)  # Only admins can delete
# ):
```

### 3. Add Rate Limiting

**Install dependency:**
```bash
pip install slowapi
```

**File to update:** `app/main.py`

```python
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

# Add to main.py
limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Update requirements.txt
# slowapi==0.1.9
```

**File to update:** `app/routers/auth.py`

```python
from app.main import limiter

@router.post("/login")
@limiter.limit("5/minute")  # Max 5 login attempts per minute
async def login(
    request: Request,  # Required by limiter
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    ...
```

---

## 📝 LOGGING IMPLEMENTATION

### 4. Add Structured Logging

**File to create:** `app/core/logging_config.py`

```python
import logging
import sys
from pathlib import Path

# Create logs directory
Path("logs").mkdir(exist_ok=True)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('logs/app.log'),
        logging.StreamHandler(sys.stdout)
    ]
)

# Create logger
logger = logging.getLogger("stock_management")

# Usage:
# from app.core.logging_config import logger
# logger.info("User logged in", extra={"user_id": user.id, "email": user.email})
# logger.error("Database error", exc_info=True)
```

**Update:** `app/routers/auth.py`

```python
from app.core.logging_config import logger

@router.post("/login")
async def login(...):
    user = AuthService.authenticate_user(db, login_data)
    
    # Log successful login
    logger.info(
        "User login successful",
        extra={"user_id": user.id, "email": user.email}
    )
    
    return AuthService.create_token(user)
```

---

## 🐳 DOCKER DEPLOYMENT

### 5. Create Docker Configuration

**File to create:** `Dockerfile`

```dockerfile
FROM python:3.12-slim

# Set working directory
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements
COPY requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY . .

# Create non-root user
RUN useradd -m -u 1000 appuser && chown -R appuser:appuser /app
USER appuser

# Expose port
EXPOSE 8000

# Run migrations and start server
CMD alembic upgrade head && \
    uvicorn app.main:app --host 0.0.0.0 --port 8000
```

**File to create:** `docker-compose.yml`

```yaml
version: '3.8'

services:
  backend:
    build: .
    container_name: stock-management-api
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/stock_db
      - SECRET_KEY=${SECRET_KEY}
      - DEBUG=False
    depends_on:
      - db
    volumes:
      - ./logs:/app/logs

  db:
    image: postgres:15-alpine
    container_name: stock-management-db
    environment:
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=password
      - POSTGRES_DB=stock_db
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

volumes:
  postgres_data:
```

**Usage:**
```bash
# Build and start
docker-compose up -d

# View logs
docker-compose logs -f backend

# Stop
docker-compose down
```

---

## ✅ TESTING IMPLEMENTATION

### 6. Add Test Suite

**Install dependencies:**
```bash
pip install pytest pytest-asyncio httpx
```

**File to create:** `tests/conftest.py`

```python
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.main import app
from app.database import Base, get_db

# Test database
SQLALCHEMY_TEST_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_TEST_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture
def db_session():
    """Create test database session."""
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)


@pytest.fixture
def client(db_session):
    """Create test client."""
    def override_get_db():
        try:
            yield db_session
        finally:
            pass
    
    app.dependency_overrides[get_db] = override_get_db
    return TestClient(app)
```

**File to create:** `tests/test_auth.py`

```python
def test_login_success(client):
    """Test successful login."""
    # First create a user (seed data or registration endpoint)
    response = client.post("/api/auth/login", data={
        "username": "admin@example.com",
        "password": "admin123"
    })
    assert response.status_code == 200
    assert "access_token" in response.json()


def test_login_invalid_credentials(client):
    """Test login with invalid credentials."""
    response = client.post("/api/auth/login", data={
        "username": "wrong@example.com",
        "password": "wrongpassword"
    })
    assert response.status_code == 401
```

**Run tests:**
```bash
pytest tests/ -v
pytest tests/ --cov=app  # With coverage
```

---

## 📊 MONITORING & PERFORMANCE

### 7. Add Health Check Endpoint (Already Exists ✅)

Your `/health` endpoint is already implemented. Enhance it:

```python
from sqlalchemy import text

@app.get("/health")
async def health_check(db: Session = Depends(get_db)):
    """Enhanced health check with database connection test."""
    try:
        # Test database connection
        db.execute(text("SELECT 1"))
        db_status = "healthy"
    except Exception as e:
        db_status = "unhealthy"
        logger.error(f"Database health check failed: {str(e)}")
    
    return {
        "status": "healthy" if db_status == "healthy" else "unhealthy",
        "service": settings.APP_NAME,
        "database": db_status,
        "version": "1.0.0"
    }
```

### 8. Add Request ID Middleware

**File to update:** `app/main.py`

```python
import uuid
from starlette.middleware.base import BaseHTTPMiddleware

class RequestIDMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request, call_next):
        request_id = str(uuid.uuid4())
        request.state.request_id = request_id
        
        response = await call_next(request)
        response.headers["X-Request-ID"] = request_id
        
        return response

# Add middleware
app.add_middleware(RequestIDMiddleware)
```

---

## 🌐 PRODUCTION ENVIRONMENT SETUP

### 9. Environment-Specific Configurations

**File: `.env.production`** (DO NOT COMMIT)

```bash
DATABASE_URL=postgresql://prod_user:secure_password@prod-db-host:5432/stock_management
SECRET_KEY=<generated-secure-key>
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
ALLOWED_ORIGINS=https://yourdomain.com,https://app.yourdomain.com
APP_NAME=Stock Management API
DEBUG=False
```

### 10. Nginx Reverse Proxy

**File: `/etc/nginx/sites-available/stock-api`**

```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## 📋 DEPLOYMENT CHECKLIST

Before deploying to production, verify:

- [ ] SECRET_KEY generated and updated
- [ ] DEBUG=False in production .env
- [ ] Database connection tested (PostgreSQL recommended)
- [ ] ALLOWED_ORIGINS updated for production domains
- [ ] HTTPS/SSL certificate configured
- [ ] Database migrations run (`alembic upgrade head`)
- [ ] Seed admin user created
- [ ] Log directory exists with proper permissions
- [ ] Health check endpoint responding
- [ ] All tests passing
- [ ] CORS configured for production frontend
- [ ] Rate limiting enabled
- [ ] Error monitoring configured (Sentry, etc.)
- [ ] Backup strategy in place
- [ ] Environment variables secured

---

## 🔧 QUICK COMMANDS

```bash
# Development
python -m uvicorn app.main:app --reload

# Production (with Gunicorn)
pip install gunicorn
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000

# Database migrations
alembic revision --autogenerate -m "description"
alembic upgrade head
alembic downgrade -1

# Testing
pytest tests/ -v --cov=app

# Docker
docker-compose up -d
docker-compose logs -f backend
docker-compose down
```

---

## 📞 SUPPORT

For issues or questions:
1. Check logs: `logs/app.log`
2. Verify health: `curl http://localhost:8000/health`
3. Check API docs: `http://localhost:8000/api/docs`
4. Review database: `alembic current`

---

*Implementation guide for Stock Management System Backend*  
*Last updated: December 18, 2025*
