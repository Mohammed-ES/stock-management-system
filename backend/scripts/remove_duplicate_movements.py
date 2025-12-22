"""
Script to remove duplicate movements from the database.
This keeps the oldest record for each unique combination of:
- product_id
- quantity
- movement_type
- date (same day)
"""

import psycopg2
import os

def remove_duplicate_movements():
    """Remove duplicate movements from the database."""
    
    # Database connection parameters
    conn_params = {
        'dbname': 'stock_management',
        'user': 'stockuser',
        'password': 'stockpass123',
        'host': 'localhost',
        'port': '5432'
    }
    
    try:
        # Connect to database
        conn = psycopg2.connect(**conn_params)
        cursor = conn.cursor()
        
        print("🔍 Searching for duplicate movements...")
        
        # Find duplicates using SQL
        cursor.execute("""
            WITH duplicates AS (
                SELECT 
                    id,
                    product_id,
                    quantity,
                    type,
                    DATE(date) as movement_date,
                    ROW_NUMBER() OVER (
                        PARTITION BY product_id, quantity, type, DATE(date)
                        ORDER BY date ASC, id ASC
                    ) as rn
                FROM stock_movements
            )
            SELECT id
            FROM duplicates
            WHERE rn > 1
            ORDER BY id;
        """)
        
        duplicate_ids = [row[0] for row in cursor.fetchall()]
        
        if not duplicate_ids:
            print("✅ No duplicate movements found!")
            cursor.close()
            conn.close()
            return
        
        print(f"📊 Found {len(duplicate_ids)} duplicate movements")
        print(f"🗑️  IDs to be deleted: {duplicate_ids[:10]}{'...' if len(duplicate_ids) > 10 else ''}")
        
        # Ask for confirmation
        confirmation = input(f"\n⚠️  Delete {len(duplicate_ids)} duplicate movements? (yes/no): ")
        
        if confirmation.lower() != 'yes':
            print("❌ Operation cancelled")
            cursor.close()
            conn.close()
            return
        
        # Delete duplicates
        cursor.execute("""
            DELETE FROM stock_movements
            WHERE id = ANY(%s)
        """, (duplicate_ids,))
        
        conn.commit()
        
        print(f"✅ Successfully deleted {len(duplicate_ids)} duplicate movements!")
        
        # Show remaining count
        cursor.execute("SELECT COUNT(*) FROM stock_movements")
        total = cursor.fetchone()[0]
        print(f"📊 Total movements remaining: {total}")
        
        cursor.close()
        conn.close()
        
    except Exception as e:
        print(f"❌ Error: {e}")
        raise

if __name__ == "__main__":
    print("=" * 60)
    print("🧹 DUPLICATE MOVEMENTS CLEANER")
    print("=" * 60)
    remove_duplicate_movements()
    print("=" * 60)
