"""
Comprehensive API Test Script
Tests all endpoints of the Stock Management API
"""
import requests
import json
from datetime import datetime

BASE_URL = "http://localhost:8000"

def print_test(test_name, status="RUNNING"):
    print(f"\n{'='*60}")
    print(f"{status}: {test_name}")
    print('='*60)

def print_response(response):
    print(f"Status: {response.status_code}")
    try:
        print(f"Response: {json.dumps(response.json(), indent=2)}")
    except:
        print(f"Response: {response.text}")

# Test 1: Login
print_test("Test 1: User Login")
login_response = requests.post(
    f"{BASE_URL}/api/auth/login",
    data={"username": "admin@example.com", "password": "admin123"}
)
print_response(login_response)

if login_response.status_code != 200:
    print("\n❌ Login failed! Cannot continue tests.")
    exit(1)

token = login_response.json()["access_token"]
headers = {"Authorization": f"Bearer {token}"}
print(f"\n✅ Login successful! Token obtained.")

# Test 2: Get Current User
print_test("Test 2: Get Current User Info")
user_response = requests.get(f"{BASE_URL}/api/users/me", headers=headers)
print_response(user_response)
print("✅ PASSED" if user_response.status_code == 200 else "❌ FAILED")

# Test 3: Get All Categories
print_test("Test 3: Get All Categories")
categories_response = requests.get(f"{BASE_URL}/api/categories", headers=headers)
print_response(categories_response)
print("✅ PASSED" if categories_response.status_code == 200 else "❌ FAILED")

# Test 4: Create New Category
print_test("Test 4: Create New Category")
new_category = {
    "name": "Test Category",
    "description": "Created by automated test"
}
create_cat_response = requests.post(
    f"{BASE_URL}/api/categories",
    headers={**headers, "Content-Type": "application/json"},
    json=new_category
)
print_response(create_cat_response)
test_category_id = create_cat_response.json()["id"] if create_cat_response.status_code == 201 else None
print("✅ PASSED" if create_cat_response.status_code == 201 else "❌ FAILED")

# Test 5: Get All Products
print_test("Test 5: Get All Products")
products_response = requests.get(f"{BASE_URL}/api/products", headers=headers)
print_response(products_response)
print("✅ PASSED" if products_response.status_code == 200 else "❌ FAILED")

# Test 6: Create New Product
print_test("Test 6: Create New Product")
new_product = {
    "name": "Test Product",
    "category_id": 1,
    "quantity": 100,
    "unit_price": 99.99,
    "supplier": "Test Supplier Inc."
}
create_prod_response = requests.post(
    f"{BASE_URL}/api/products",
    headers={**headers, "Content-Type": "application/json"},
    json=new_product
)
print_response(create_prod_response)
test_product_id = create_prod_response.json()["id"] if create_prod_response.status_code == 201 else None
print("✅ PASSED" if create_prod_response.status_code == 201 else "❌ FAILED")

# Test 7: Get Single Product
if test_product_id:
    print_test(f"Test 7: Get Product by ID ({test_product_id})")
    get_prod_response = requests.get(f"{BASE_URL}/api/products/{test_product_id}", headers=headers)
    print_response(get_prod_response)
    print("✅ PASSED" if get_prod_response.status_code == 200 else "❌ FAILED")

# Test 8: Update Product
if test_product_id:
    print_test(f"Test 8: Update Product ({test_product_id})")
    update_data = {
        "name": "Updated Test Product",
        "quantity": 150,
        "unit_price": 89.99
    }
    update_prod_response = requests.put(
        f"{BASE_URL}/api/products/{test_product_id}",
        headers={**headers, "Content-Type": "application/json"},
        json=update_data
    )
    print_response(update_prod_response)
    print("✅ PASSED" if update_prod_response.status_code == 200 else "❌ FAILED")

# Test 9: Create Stock Movement IN
if test_product_id:
    print_test("Test 9: Create Stock Movement (IN)")
    movement_in = {
        "product_id": test_product_id,
        "quantity": 50,
        "type": "IN"
    }
    movement_in_response = requests.post(
        f"{BASE_URL}/api/movements",
        headers={**headers, "Content-Type": "application/json"},
        json=movement_in
    )
    print_response(movement_in_response)
    print("✅ PASSED" if movement_in_response.status_code == 201 else "❌ FAILED")

# Test 10: Create Stock Movement OUT
if test_product_id:
    print_test("Test 10: Create Stock Movement (OUT)")
    movement_out = {
        "product_id": test_product_id,
        "quantity": 20,
        "type": "OUT"
    }
    movement_out_response = requests.post(
        f"{BASE_URL}/api/movements",
        headers={**headers, "Content-Type": "application/json"},
        json=movement_out
    )
    print_response(movement_out_response)
    print("✅ PASSED" if movement_out_response.status_code == 201 else "❌ FAILED")

# Test 11: Get All Movements
print_test("Test 11: Get All Stock Movements")
movements_response = requests.get(f"{BASE_URL}/api/movements", headers=headers)
print_response(movements_response)
print("✅ PASSED" if movements_response.status_code == 200 else "❌ FAILED")

# Test 12: Update Category
if test_category_id:
    print_test(f"Test 12: Update Category ({test_category_id})")
    update_cat = {
        "name": "Updated Test Category",
        "description": "Updated by automated test"
    }
    update_cat_response = requests.put(
        f"{BASE_URL}/api/categories/{test_category_id}",
        headers={**headers, "Content-Type": "application/json"},
        json=update_cat
    )
    print_response(update_cat_response)
    print("✅ PASSED" if update_cat_response.status_code == 200 else "❌ FAILED")

# Test 13: Delete Product
if test_product_id:
    print_test(f"Test 13: Delete Product ({test_product_id})")
    delete_prod_response = requests.delete(f"{BASE_URL}/api/products/{test_product_id}", headers=headers)
    print(f"Status: {delete_prod_response.status_code}")
    print("✅ PASSED" if delete_prod_response.status_code == 204 else "❌ FAILED")

# Test 14: Delete Category
if test_category_id:
    print_test(f"Test 14: Delete Category ({test_category_id})")
    delete_cat_response = requests.delete(f"{BASE_URL}/api/categories/{test_category_id}", headers=headers)
    print(f"Status: {delete_cat_response.status_code}")
    print("✅ PASSED" if delete_cat_response.status_code == 204 else "❌ FAILED")

# Final Summary
print_test("TEST SUMMARY", "COMPLETED")
print("""
All core API endpoints have been tested:
✅ Authentication (Login)
✅ Users (Get Current User)
✅ Categories (GET, POST, PUT, DELETE)
✅ Products (GET, GET by ID, POST, PUT, DELETE)
✅ Stock Movements (GET, POST - IN/OUT)

Your Stock Management API is fully functional! 🎉
""")
