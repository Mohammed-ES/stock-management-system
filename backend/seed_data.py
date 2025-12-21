"""
Script to seed the database with sample data for testing.

Usage:
    python seed_data.py
"""
from app.database import SessionLocal
from app.models.user import User, UserRole
from app.models.category import Category
from app.models.product import Product
from app.core.security import get_password_hash


def seed_database():
    """Seed the database with sample data."""
    db = SessionLocal()
    
    try:
        print("🌱 Seeding database...")
        
        # Create users
        admin = User(
            name="Admin User",
            email="admin@example.com",
            password=get_password_hash("admin123"),
            role=UserRole.ADMIN
        )
        
        magasinier = User(
            name="Warehouse Manager",
            email="manager@example.com",
            password=get_password_hash("manager123"),
            role=UserRole.MAGASINIER
        )
        
        db.add_all([admin, magasinier])
        db.commit()
        print("✅ Users created")
        
        # Create categories
        categories = [
            Category(name="Electronics", description="Electronic devices and accessories"),
            Category(name="Furniture", description="Office and home furniture"),
            Category(name="Stationery", description="Office supplies and stationery"),
            Category(name="Tools", description="Hardware tools and equipment"),
        ]
        
        db.add_all(categories)
        db.commit()
        print("✅ Categories created")
        
        # Create products
        products = [
            Product(
                name="Laptop Dell XPS 15",
                category_id=1,
                quantity=50,
                unit_price=1299.99,
                supplier="Dell Inc."
            ),
            Product(
                name="Office Desk",
                category_id=2,
                quantity=25,
                unit_price=349.99,
                supplier="IKEA"
            ),
            Product(
                name="Printer HP LaserJet",
                category_id=1,
                quantity=15,
                unit_price=299.99,
                supplier="HP"
            ),
            Product(
                name="Notebook A4",
                category_id=3,
                quantity=200,
                unit_price=2.99,
                supplier="Staples"
            ),
            Product(
                name="Electric Drill",
                category_id=4,
                quantity=30,
                unit_price=89.99,
                supplier="Bosch"
            ),
        ]
        
        db.add_all(products)
        db.commit()
        print("✅ Products created")
        
        print("\n🎉 Database seeded successfully!")
        print("\nTest Accounts:")
        print("━" * 50)
        print("Admin:")
        print("  Email: admin@example.com")
        print("  Password: admin123")
        print("\nManager:")
        print("  Email: manager@example.com")
        print("  Password: manager123")
        print("━" * 50)
        
    except Exception as e:
        print(f"❌ Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
