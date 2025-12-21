# Quick Start Guide - Stock Management Backend

## Prerequisites

- Python 3.12 or higher
- PostgreSQL 12 or higher
- pip (Python package manager)

## Setup Steps

### 1. Navigate to Backend Directory
```bash
cd backend
```

### 2. Create and Activate Virtual Environment

**Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**Linux/Mac:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Setup PostgreSQL Database

**Option A: Using createdb command**
```bash
createdb stock_management
```

**Option B: Using psql**
```bash
psql -U postgres
CREATE DATABASE stock_management;
\q
```

### 5. Configure Environment Variables

Copy the example env file:
```bash
copy .env.example .env   # Windows
cp .env.example .env     # Linux/Mac
```

Edit `.env` and update these values:
```env
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/stock_management
SECRET_KEY=your-super-secret-key-here-change-this-in-production
ALLOWED_ORIGINS=http://localhost:3000
```

### 6. Initialize Database with Alembic

```bash
# Create initial migration
alembic revision --autogenerate -m "Initial schema"

# Apply migrations
alembic upgrade head
```

### 7. Seed Database (Optional but Recommended)

```bash
python seed_data.py
```

This creates:
- 2 test users (admin and manager)
- 4 categories
- 5 sample products

**Test Credentials:**
- Admin: `admin@example.com` / `admin123`
- Manager: `manager@example.com` / `manager123`

### 8. Run the Application

**Development Mode (with auto-reload):**
```bash
uvicorn app.main:app --reload
```

**Or using Python directly:**
```bash
python -m uvicorn app.main:app --reload
```

The API will be available at:
- API: http://localhost:8000
- Swagger Docs: http://localhost:8000/api/docs
- ReDoc: http://localhost:8000/api/redoc

## Testing the API

### 1. Get JWT Token

**Using curl:**
```bash
curl -X POST "http://localhost:8000/api/auth/login" ^
  -H "Content-Type: application/x-www-form-urlencoded" ^
  -d "username=admin@example.com&password=admin123"
```

**Response:**
```json
{
  "access_token": "eyJhbGc...",
  "token_type": "bearer"
}
```

### 2. Use Token to Access Protected Endpoints

**Get Products:**
```bash
curl -X GET "http://localhost:8000/api/products" ^
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 3. Or Use Swagger UI

1. Go to http://localhost:8000/api/docs
2. Click "Authorize" button
3. Enter: `admin@example.com` and `admin123`
4. Click "Authorize"
5. Now you can test all endpoints directly in the browser!

## Common Commands

### Run Development Server
```bash
uvicorn app.main:app --reload
```

### Create Database Migration
```bash
alembic revision --autogenerate -m "Description of changes"
```

### Apply Migrations
```bash
alembic upgrade head
```

### Rollback Last Migration
```bash
alembic downgrade -1
```

### View Migration History
```bash
alembic history
```

## Troubleshooting

### Database Connection Error
- Verify PostgreSQL is running
- Check DATABASE_URL in `.env` file
- Ensure database exists: `psql -l`

### Import Errors
- Ensure virtual environment is activated
- Reinstall dependencies: `pip install -r requirements.txt`

### Migration Errors
- Delete `alembic/versions/*.py` files (except `__init__.py`)
- Drop and recreate database
- Run migrations again

### Port Already in Use
```bash
# Change port
uvicorn app.main:app --reload --port 8001
```

## Project Structure Overview

```
backend/
├── app/
│   ├── main.py              # Application entry point
│   ├── database.py          # Database connection
│   ├── core/                # Core configuration
│   ├── models/              # SQLAlchemy models
│   ├── schemas/             # Pydantic schemas
│   ├── routers/             # API endpoints
│   ├── services/            # Business logic
│   └── utils/               # Utilities
├── alembic/                 # Database migrations
├── requirements.txt         # Python dependencies
├── .env                     # Environment variables
└── README.md               # Documentation
```

## Next Steps

1. ✅ Backend is running
2. Start the Next.js frontend
3. Test the integration
4. Customize as needed

## Need Help?

- Check [README.md](README.md) for detailed documentation
- View API docs at http://localhost:8000/api/docs
- Check logs for error details

---

**Happy Coding! 🚀**
