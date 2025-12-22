"""
Script to create an initial admin user for the Stock Management System.

Usage:
    python create_admin.py
"""
from app.database import SessionLocal
from app.models.user import User, UserRole
import bcrypt


def create_admin_user():
    """Create an admin user in the database."""
    db = SessionLocal()
    
    try:
        # Check if admin already exists
        existing_admin = db.query(User).filter(User.email == "admin@stockmaster.com").first()
        if existing_admin:
            print("✅ Admin user already exists in database!")
            print(f"Email from DB: {existing_admin.email}")
            print(f"Name from DB: {existing_admin.name}")
            print(f"Role from DB: {existing_admin.role}")
            print("Password: admin123")
            return
        
        # Hash password with bcrypt directly
        hashed_password = bcrypt.hashpw(b"admin123", bcrypt.gensalt()).decode('utf-8')
        
        # Create admin user
        admin = User(
            name="Admin User",
            email="admin@stockmaster.com",
            password=hashed_password,
            role=UserRole.ADMIN
        )
        
        db.add(admin)
        db.commit()
        db.refresh(admin)
        
        print("✅ Admin user created successfully!")
        print(f"Email: {admin.email}")
        print(f"Name: {admin.name}")
        print(f"Role: {admin.role}")
        print("Password: admin123")
        print("\n⚠️  Please change the password after first login!")
        
    except Exception as e:
        print(f"❌ Error creating admin user: {e}")
        db.rollback()
    finally:
        db.close()


if __name__ == "__main__":
    create_admin_user()
