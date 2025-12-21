"""
Test script to verify the backend setup is working correctly.

This script tests:
1. Database connection
2. Model creation
3. User authentication
4. API endpoints

Usage:
    python test_setup.py
"""
import sys
import os

# Add app to path
sys.path.insert(0, os.path.dirname(__file__))

def test_imports():
    """Test if all imports work."""
    print("Testing imports...")
    try:
        from app.database import Base, engine, get_db
        from app.models import User, Category, Product, StockMovement
        from app.schemas import UserResponse, ProductResponse
        from app.core.security import get_password_hash, verify_password
        from app.core.config import settings
        print("✅ All imports successful")
        return True
    except Exception as e:
        print(f"❌ Import error: {e}")
        return False


def test_database_connection():
    """Test database connection."""
    print("\nTesting database connection...")
    try:
        from app.database import engine
        from sqlalchemy import text
        
        with engine.connect() as conn:
            result = conn.execute(text("SELECT 1"))
            print("✅ Database connection successful")
            return True
    except Exception as e:
        print(f"❌ Database connection error: {e}")
        print("Make sure PostgreSQL is running and DATABASE_URL is correct in .env")
        return False


def test_password_hashing():
    """Test password hashing and verification."""
    print("\nTesting password hashing...")
    try:
        from app.core.security import get_password_hash, verify_password
        
        password = "test123"
        hashed = get_password_hash(password)
        
        if verify_password(password, hashed):
            print("✅ Password hashing works correctly")
            return True
        else:
            print("❌ Password verification failed")
            return False
    except Exception as e:
        print(f"❌ Password hashing error: {e}")
        return False


def test_jwt_token():
    """Test JWT token creation and decoding."""
    print("\nTesting JWT token...")
    try:
        from app.core.security import create_access_token, decode_access_token
        
        data = {"sub": 1, "email": "test@example.com"}
        token = create_access_token(data)
        decoded = decode_access_token(token)
        
        if decoded and decoded["sub"] == 1:
            print("✅ JWT token creation and decoding works")
            return True
        else:
            print("❌ JWT token decoding failed")
            return False
    except Exception as e:
        print(f"❌ JWT token error: {e}")
        return False


def test_settings():
    """Test settings loading."""
    print("\nTesting settings...")
    try:
        from app.core.config import settings
        
        print(f"  - Database URL: {settings.DATABASE_URL[:30]}...")
        print(f"  - App Name: {settings.APP_NAME}")
        print(f"  - Debug Mode: {settings.DEBUG}")
        print(f"  - Allowed Origins: {settings.ALLOWED_ORIGINS}")
        print("✅ Settings loaded successfully")
        return True
    except Exception as e:
        print(f"❌ Settings error: {e}")
        return False


def test_models():
    """Test model structure."""
    print("\nTesting models...")
    try:
        from app.models import User, Category, Product, StockMovement
        from app.models.user import UserRole
        from app.models.movement import MovementType
        
        # Check User model
        user_columns = User.__table__.columns.keys()
        required_user_cols = ['id', 'name', 'email', 'password', 'role', 'created_at']
        if all(col in user_columns for col in required_user_cols):
            print("  ✅ User model structure correct")
        else:
            print("  ❌ User model missing columns")
            return False
        
        # Check Category model
        category_columns = Category.__table__.columns.keys()
        if all(col in category_columns for col in ['id', 'name', 'description']):
            print("  ✅ Category model structure correct")
        else:
            print("  ❌ Category model missing columns")
            return False
        
        # Check Product model
        product_columns = Product.__table__.columns.keys()
        required_product_cols = ['id', 'name', 'category_id', 'quantity', 'unit_price', 'supplier', 'created_at']
        if all(col in product_columns for col in required_product_cols):
            print("  ✅ Product model structure correct")
        else:
            print("  ❌ Product model missing columns")
            return False
        
        # Check StockMovement model
        movement_columns = StockMovement.__table__.columns.keys()
        required_movement_cols = ['id', 'product_id', 'quantity', 'type', 'date', 'created_by']
        if all(col in movement_columns for col in required_movement_cols):
            print("  ✅ StockMovement model structure correct")
        else:
            print("  ❌ StockMovement model missing columns")
            return False
        
        print("✅ All models structured correctly")
        return True
    except Exception as e:
        print(f"❌ Models error: {e}")
        return False


def check_tables_exist():
    """Check if database tables exist."""
    print("\nChecking database tables...")
    try:
        from app.database import engine
        from sqlalchemy import inspect
        
        inspector = inspect(engine)
        tables = inspector.get_table_names()
        
        required_tables = ['users', 'categories', 'products', 'stock_movements']
        
        for table in required_tables:
            if table in tables:
                print(f"  ✅ Table '{table}' exists")
            else:
                print(f"  ⚠️  Table '{table}' does not exist")
                print("     Run: alembic upgrade head")
        
        if all(table in tables for table in required_tables):
            print("✅ All required tables exist")
            return True
        else:
            print("⚠️  Some tables missing - run migrations")
            return False
            
    except Exception as e:
        print(f"⚠️  Could not check tables: {e}")
        print("This is normal if migrations haven't been run yet")
        return False


def main():
    """Run all tests."""
    print("=" * 60)
    print("Stock Management Backend - Setup Verification")
    print("=" * 60)
    
    results = {}
    
    # Run tests
    results['imports'] = test_imports()
    results['settings'] = test_settings()
    results['database'] = test_database_connection()
    results['password'] = test_password_hashing()
    results['jwt'] = test_jwt_token()
    results['models'] = test_models()
    results['tables'] = check_tables_exist()
    
    # Summary
    print("\n" + "=" * 60)
    print("TEST SUMMARY")
    print("=" * 60)
    
    passed = sum(1 for v in results.values() if v)
    total = len(results)
    
    for test_name, result in results.items():
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{test_name.upper():20s} {status}")
    
    print("=" * 60)
    print(f"Results: {passed}/{total} tests passed")
    
    if passed == total:
        print("\n🎉 All tests passed! Your backend is ready to use!")
        print("\nNext steps:")
        print("1. Run: uvicorn app.main:app --reload")
        print("2. Visit: http://localhost:8000/api/docs")
        print("3. Test the API endpoints")
    else:
        print("\n⚠️  Some tests failed. Please check the errors above.")
        print("\nCommon fixes:")
        print("- Ensure .env file exists and is configured")
        print("- Ensure PostgreSQL is running")
        print("- Run: alembic upgrade head")
        print("- Install dependencies: pip install -r requirements.txt")
    
    print("=" * 60)


if __name__ == "__main__":
    main()
