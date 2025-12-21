# Stock Management System - Backend

Production-ready FastAPI backend for Stock Management System.

## Tech Stack

- **Python 3.12+**
- **FastAPI** - Modern web framework
- **SQLAlchemy** - ORM
- **Alembic** - Database migrations
- **PostgreSQL** - Database
- **Pydantic** - Data validation
- **JWT** - Authentication
- **Passlib** - Password hashing

## Project Structure

```
backend/
├── app/
│   ├── main.py                 # FastAPI application entry point
│   ├── database.py             # Database configuration
│   ├── core/
│   │   ├── config.py           # Application settings
│   │   └── security.py         # JWT and password utilities
│   ├── models/                 # SQLAlchemy models
│   │   ├── user.py
│   │   ├── category.py
│   │   ├── product.py
│   │   └── movement.py
│   ├── schemas/                # Pydantic schemas
│   │   ├── user.py
│   │   ├── category.py
│   │   ├── product.py
│   │   └── movement.py
│   ├── routers/                # API endpoints
│   │   ├── auth.py
│   │   ├── users.py
│   │   ├── categories.py
│   │   ├── products.py
│   │   └── movements.py
│   ├── services/               # Business logic layer
│   │   ├── auth_service.py
│   │   └── product_service.py
│   └── utils/
│       └── pagination.py
├── alembic/                    # Database migrations
├── requirements.txt
├── .env.example
└── README.md
```

## Installation

### 1. Create Virtual Environment

```bash
cd backend
python -m venv venv

# On Windows
venv\Scripts\activate

# On Linux/Mac
source venv/bin/activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure Environment

Copy `.env.example` to `.env` and update the values:

```bash
cp .env.example .env
```

Edit `.env`:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/stock_management
SECRET_KEY=your-super-secret-key-change-this
ALLOWED_ORIGINS=http://localhost:3000
```

### 4. Setup PostgreSQL Database

```bash
# Create database
createdb stock_management

# Or using psql
psql -U postgres
CREATE DATABASE stock_management;
```

### 5. Run Database Migrations

```bash
# Initialize Alembic (only first time)
alembic revision --autogenerate -m "Initial migration"

# Apply migrations
alembic upgrade head
```

### 6. Create Initial Admin User (Optional)

Create a Python script `create_admin.py`:

```python
from app.database import SessionLocal
from app.models.user import User, UserRole
from app.core.security import get_password_hash

db = SessionLocal()

admin = User(
    name="Admin User",
    email="admin@example.com",
    password=get_password_hash("admin123"),
    role=UserRole.ADMIN
)

db.add(admin)
db.commit()
print("Admin user created!")
```

Run it:
```bash
python create_admin.py
```

## Running the Application

### Development Mode

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Production Mode

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

## API Documentation

Once running, visit:

- **Swagger UI**: http://localhost:8000/api/docs
- **ReDoc**: http://localhost:8000/api/redoc

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login and get JWT token

### Users
- `GET /api/users/me` - Get current user info

### Categories
- `GET /api/categories` - List all categories
- `POST /api/categories` - Create category
- `PUT /api/categories/{id}` - Update category
- `DELETE /api/categories/{id}` - Delete category

### Products
- `GET /api/products` - List all products
- `GET /api/products/{id}` - Get product details
- `POST /api/products` - Create product
- `PUT /api/products/{id}` - Update product
- `DELETE /api/products/{id}` - Delete product

### Stock Movements
- `GET /api/movements` - List all movements
- `POST /api/movements` - Create movement (IN/OUT)

## Authentication

All endpoints except `/api/auth/login` require JWT authentication.

### Login

```bash
curl -X POST "http://localhost:8000/api/auth/login" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=admin@example.com&password=admin123"
```

### Use Token

```bash
curl -X GET "http://localhost:8000/api/products" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## Database Schema

### Users
- id, name, email, password (hashed), role (ADMIN/MAGASINIER), created_at

### Categories
- id, name, description

### Products
- id, name, category_id, quantity, unit_price, supplier, created_at

### Stock Movements
- id, product_id, quantity, type (IN/OUT), date, created_by

## Alembic Commands

```bash
# Create new migration
alembic revision --autogenerate -m "Description"

# Apply migrations
alembic upgrade head

# Rollback one migration
alembic downgrade -1

# Show migration history
alembic history
```

## Development

### Code Style

Follow PEP 8 guidelines. Use type hints throughout.

### Adding New Endpoints

1. Create model in `app/models/`
2. Create schema in `app/schemas/`
3. Create router in `app/routers/`
4. Register router in `app/main.py`
5. Create migration with Alembic

## Testing

You can test endpoints using the Swagger UI or tools like:

- **Postman**
- **curl**
- **HTTPie**
- **pytest** (for unit tests)

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| DATABASE_URL | PostgreSQL connection string | - |
| SECRET_KEY | JWT secret key | - |
| ALGORITHM | JWT algorithm | HS256 |
| ACCESS_TOKEN_EXPIRE_MINUTES | Token expiration time | 30 |
| ALLOWED_ORIGINS | CORS allowed origins | http://localhost:3000 |
| DEBUG | Debug mode | True |

## License

MIT
