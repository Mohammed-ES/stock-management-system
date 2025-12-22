"""
Script to seed the database with demo data for testing.

Usage:
    python seed_demo_data.py
"""
from app.database import SessionLocal
from app.models.user import User, UserRole
from app.models.category import Category
from app.models.product import Product
from app.models.movement import StockMovement, MovementType
import bcrypt
from datetime import datetime, timedelta
import random


def seed_data():
    """Seed the database with demo data."""
    db = SessionLocal()
    
    try:
        print("🌱 Starting database seeding...")
        
        # 1. Create admin user
        print("\n📝 Creating admin user...")
        existing_admin = db.query(User).filter(User.email == "admin@stockmaster.com").first()
        if not existing_admin:
            admin = User(
                name="Admin User",
                email="admin@stockmaster.com",
                password=bcrypt.hashpw(b"admin123", bcrypt.gensalt()).decode('utf-8'),
                role=UserRole.ADMIN
            )
            db.add(admin)
            db.commit()
            db.refresh(admin)
            print(f"✅ Admin created: {admin.email}")
        else:
            admin = existing_admin
            print(f"✅ Admin already exists: {admin.email}")
        
        # 2. Create categories
        print("\n📁 Creating categories...")
        categories_data = [
            {"name": "Electronics", "description": "Electronic devices and components"},
            {"name": "Furniture", "description": "Office and warehouse furniture"},
            {"name": "Tools", "description": "Hand and power tools"},
            {"name": "Safety Equipment", "description": "PPE and safety gear"},
            {"name": "Office Supplies", "description": "Stationery and office materials"},
            {"name": "Packaging", "description": "Boxes, tape, and packaging materials"},
        ]
        
        categories = []
        for cat_data in categories_data:
            existing_cat = db.query(Category).filter(Category.name == cat_data["name"]).first()
            if not existing_cat:
                category = Category(**cat_data)
                db.add(category)
                db.commit()
                db.refresh(category)
                categories.append(category)
                print(f"  ✅ {category.name}")
            else:
                categories.append(existing_cat)
                print(f"  ✅ {existing_cat.name} (exists)")
        
        # 3. Create products
        print("\n📦 Creating products...")
        products_data = [
            # Electronics
            {"name": "Laptop Dell XPS 15", "category_id": categories[0].id, "quantity": 25, "unit_price": 1200.00, "supplier": "Dell Corporation"},
            {"name": "Wireless Mouse Logitech", "category_id": categories[0].id, "quantity": 150, "unit_price": 25.00, "supplier": "Logitech Inc"},
            {"name": "USB-C Hub", "category_id": categories[0].id, "quantity": 80, "unit_price": 45.00, "supplier": "Anker"},
            {"name": "LED Monitor 27 inch", "category_id": categories[0].id, "quantity": 40, "unit_price": 350.00, "supplier": "Samsung"},
            
            # Furniture
            {"name": "Office Chair Ergonomic", "category_id": categories[1].id, "quantity": 60, "unit_price": 250.00, "supplier": "Herman Miller"},
            {"name": "Standing Desk Electric", "category_id": categories[1].id, "quantity": 30, "unit_price": 650.00, "supplier": "Flexispot"},
            {"name": "Filing Cabinet 4-Drawer", "category_id": categories[1].id, "quantity": 20, "unit_price": 180.00, "supplier": "HON"},
            
            # Tools
            {"name": "Cordless Drill Kit", "category_id": categories[2].id, "quantity": 45, "unit_price": 120.00, "supplier": "DeWalt"},
            {"name": "Tool Set 200-Piece", "category_id": categories[2].id, "quantity": 35, "unit_price": 85.00, "supplier": "Craftsman"},
            {"name": "Laser Level", "category_id": categories[2].id, "quantity": 25, "unit_price": 95.00, "supplier": "Bosch"},
            
            # Safety Equipment
            {"name": "Hard Hat Yellow", "category_id": categories[3].id, "quantity": 100, "unit_price": 15.00, "supplier": "3M Safety"},
            {"name": "Safety Glasses Clear", "category_id": categories[3].id, "quantity": 200, "unit_price": 8.00, "supplier": "Uvex"},
            {"name": "Work Gloves Leather", "category_id": categories[3].id, "quantity": 150, "unit_price": 12.00, "supplier": "Carhartt"},
            
            # Office Supplies
            {"name": "Printer Paper A4 Ream", "category_id": categories[4].id, "quantity": 500, "unit_price": 5.00, "supplier": "HP"},
            {"name": "Ballpoint Pens Box", "category_id": categories[4].id, "quantity": 300, "unit_price": 3.00, "supplier": "BIC"},
            {"name": "Sticky Notes Pack", "category_id": categories[4].id, "quantity": 250, "unit_price": 4.00, "supplier": "Post-it"},
            
            # Packaging
            {"name": "Cardboard Boxes Medium", "category_id": categories[5].id, "quantity": 400, "unit_price": 2.50, "supplier": "Uline"},
            {"name": "Packing Tape Rolls", "category_id": categories[5].id, "quantity": 300, "unit_price": 1.50, "supplier": "Scotch"},
            {"name": "Bubble Wrap Roll", "category_id": categories[5].id, "quantity": 150, "unit_price": 18.00, "supplier": "Sealed Air"},
        ]
        
        products = []
        for prod_data in products_data:
            existing_prod = db.query(Product).filter(Product.name == prod_data["name"]).first()
            if not existing_prod:
                product = Product(**prod_data)
                db.add(product)
                db.commit()
                db.refresh(product)
                products.append(product)
                print(f"  ✅ {product.name} - {product.quantity} units")
            else:
                products.append(existing_prod)
                print(f"  ✅ {existing_prod.name} (exists)")
        
        # 4. Create stock movements
        print("\n📊 Creating stock movements...")
        movements_count = 0
        
        # Create diverse movements over the last 30 days
        for product in products[:10]:  # First 10 products for demo
            # Entry movements (stock received)
            for i in range(random.randint(2, 4)):
                days_ago = random.randint(1, 30)
                quantity = random.randint(10, 50)
                movement = StockMovement(
                    product_id=product.id,
                    type=MovementType.IN,
                    quantity=quantity,
                    date=datetime.now() - timedelta(days=days_ago),
                    created_by=admin.id
                )
                db.add(movement)
                movements_count += 1
            
            # Exit movements (stock dispatched)
            for i in range(random.randint(1, 3)):
                days_ago = random.randint(1, 25)
                quantity = random.randint(5, 20)
                movement = StockMovement(
                    product_id=product.id,
                    type=MovementType.OUT,
                    quantity=quantity,
                    date=datetime.now() - timedelta(days=days_ago),
                    created_by=admin.id
                )
                db.add(movement)
                movements_count += 1
        
        db.commit()
        print(f"  ✅ {movements_count} movements created")
        
        # Summary
        print("\n" + "="*60)
        print("✅ Database seeding completed successfully!")
        print("="*60)
        print(f"\n📊 Summary:")
        print(f"  - Users: {db.query(User).count()}")
        print(f"  - Categories: {db.query(Category).count()}")
        print(f"  - Products: {db.query(Product).count()}")
        print(f"  - Movements: {db.query(StockMovement).count()}")
        print(f"\n🔐 Login Credentials:")
        print(f"  Email: admin@stockmaster.com")
        print(f"  Password: admin123")
        print("\n🎉 Your StockMaster system is ready to use!")
        
    except Exception as e:
        print(f"\n❌ Error seeding data: {e}")
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed_data()
