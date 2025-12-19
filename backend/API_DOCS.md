# API Documentation - Stock Management System

Base URL: `http://localhost:8000`

## Authentication

All endpoints except `/api/auth/login` require a JWT token in the Authorization header.

**Header Format:**
```
Authorization: Bearer <token>
```

---

## Endpoints

### 🔐 Authentication

#### Login
```http
POST /api/auth/login
```

**Request Body (form-data):**
```
username: admin@example.com
password: admin123
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

---

### 👤 Users

#### Get Current User
```http
GET /api/users/me
```

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "id": 1,
  "name": "Admin User",
  "email": "admin@example.com",
  "role": "ADMIN",
  "created_at": "2024-12-18T10:30:00"
}
```

---

### 📁 Categories

#### Get All Categories
```http
GET /api/categories
```

**Response:**
```json
[
  {
    "id": 1,
    "name": "Electronics",
    "description": "Electronic devices and accessories"
  },
  {
    "id": 2,
    "name": "Furniture",
    "description": "Office and home furniture"
  }
]
```

#### Create Category
```http
POST /api/categories
```

**Request Body:**
```json
{
  "name": "New Category",
  "description": "Category description"
}
```

**Response:** `201 Created`
```json
{
  "id": 5,
  "name": "New Category",
  "description": "Category description"
}
```

#### Update Category
```http
PUT /api/categories/{id}
```

**Request Body:**
```json
{
  "name": "Updated Name",
  "description": "Updated description"
}
```

**Response:**
```json
{
  "id": 5,
  "name": "Updated Name",
  "description": "Updated description"
}
```

#### Delete Category
```http
DELETE /api/categories/{id}
```

**Response:** `204 No Content`

---

### 📦 Products

#### Get All Products
```http
GET /api/products
```

**Response:**
```json
[
  {
    "id": 1,
    "name": "Laptop Dell XPS 15",
    "category_id": 1,
    "quantity": 50,
    "unit_price": 1299.99,
    "supplier": "Dell Inc.",
    "created_at": "2024-12-18T10:30:00",
    "category_name": "Electronics"
  }
]
```

#### Get Product by ID
```http
GET /api/products/{id}
```

**Response:**
```json
{
  "id": 1,
  "name": "Laptop Dell XPS 15",
  "category_id": 1,
  "quantity": 50,
  "unit_price": 1299.99,
  "supplier": "Dell Inc.",
  "created_at": "2024-12-18T10:30:00",
  "category_name": "Electronics"
}
```

#### Create Product
```http
POST /api/products
```

**Request Body:**
```json
{
  "name": "New Product",
  "category_id": 1,
  "quantity": 100,
  "unit_price": 99.99,
  "supplier": "Supplier Name"
}
```

**Response:** `201 Created`
```json
{
  "id": 10,
  "name": "New Product",
  "category_id": 1,
  "quantity": 100,
  "unit_price": 99.99,
  "supplier": "Supplier Name",
  "created_at": "2024-12-18T12:00:00"
}
```

#### Update Product
```http
PUT /api/products/{id}
```

**Request Body (all fields optional):**
```json
{
  "name": "Updated Product Name",
  "quantity": 150,
  "unit_price": 89.99
}
```

**Response:**
```json
{
  "id": 10,
  "name": "Updated Product Name",
  "category_id": 1,
  "quantity": 150,
  "unit_price": 89.99,
  "supplier": "Supplier Name",
  "created_at": "2024-12-18T12:00:00"
}
```

#### Delete Product
```http
DELETE /api/products/{id}
```

**Response:** `204 No Content`

---

### 📊 Stock Movements

#### Get All Movements
```http
GET /api/movements
```

**Response:**
```json
[
  {
    "id": 1,
    "product_id": 1,
    "quantity": 20,
    "type": "IN",
    "date": "2024-12-18T10:00:00",
    "created_by": 1,
    "product_name": "Laptop Dell XPS 15",
    "user_name": "Admin User"
  },
  {
    "id": 2,
    "product_id": 1,
    "quantity": 5,
    "type": "OUT",
    "date": "2024-12-18T11:00:00",
    "created_by": 1,
    "product_name": "Laptop Dell XPS 15",
    "user_name": "Admin User"
  }
]
```

#### Create Movement
```http
POST /api/movements
```

**Request Body:**
```json
{
  "product_id": 1,
  "quantity": 10,
  "type": "IN"
}
```

**Type Options:**
- `IN` - Add stock (increases product quantity)
- `OUT` - Remove stock (decreases product quantity)

**Response:** `201 Created`
```json
{
  "id": 3,
  "product_id": 1,
  "quantity": 10,
  "type": "IN",
  "date": "2024-12-18T12:00:00",
  "created_by": 1
}
```

**Error Response (Insufficient Stock):**
```json
{
  "detail": "Insufficient stock quantity"
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "detail": "Error message describing what went wrong"
}
```

### 401 Unauthorized
```json
{
  "detail": "Could not validate credentials"
}
```

### 404 Not Found
```json
{
  "detail": "Resource not found"
}
```

### 422 Validation Error
```json
{
  "detail": [
    {
      "loc": ["body", "field_name"],
      "msg": "field required",
      "type": "value_error.missing"
    }
  ],
  "message": "Validation error"
}
```

### 500 Internal Server Error
```json
{
  "detail": "Error details",
  "message": "An unexpected error occurred"
}
```

---

## Data Models

### User Roles
- `ADMIN` - Full access to all resources
- `MAGASINIER` - Warehouse manager role

### Movement Types
- `IN` - Stock incoming (adds to inventory)
- `OUT` - Stock outgoing (removes from inventory)

---

## Testing with cURL

### Login and Store Token
```bash
# Windows (PowerShell)
$response = Invoke-RestMethod -Uri "http://localhost:8000/api/auth/login" -Method POST -Body @{username="admin@example.com"; password="admin123"} -ContentType "application/x-www-form-urlencoded"
$token = $response.access_token

# Linux/Mac
TOKEN=$(curl -s -X POST "http://localhost:8000/api/auth/login" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=admin@example.com&password=admin123" | jq -r '.access_token')
```

### Get Products
```bash
# Windows (PowerShell)
Invoke-RestMethod -Uri "http://localhost:8000/api/products" -Headers @{Authorization="Bearer $token"}

# Linux/Mac
curl -H "Authorization: Bearer $TOKEN" http://localhost:8000/api/products
```

### Create Product
```bash
# Windows (PowerShell)
Invoke-RestMethod -Uri "http://localhost:8000/api/products" -Method POST -Headers @{Authorization="Bearer $token"; "Content-Type"="application/json"} -Body '{"name":"Test Product","category_id":1,"quantity":50,"unit_price":29.99,"supplier":"Test Supplier"}'

# Linux/Mac
curl -X POST "http://localhost:8000/api/products" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Product","category_id":1,"quantity":50,"unit_price":29.99,"supplier":"Test Supplier"}'
```

---

## Swagger UI

Interactive API documentation is available at:

**http://localhost:8000/api/docs**

Use the "Authorize" button to login and test all endpoints directly in your browser!

---

## Rate Limiting

Currently no rate limiting is implemented. Consider adding rate limiting for production:

```python
# Example using slowapi
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)
```

---

## API Versioning

Current version: `v1` (implicit)

For future versions, consider URL versioning:
- `/api/v1/products`
- `/api/v2/products`

---

## Best Practices

1. **Always use HTTPS in production**
2. **Keep JWT tokens secure** (don't share or commit them)
3. **Tokens expire after 30 minutes** - request a new one when expired
4. **Validate all input data** (handled by Pydantic)
5. **Handle errors gracefully** in your client application
6. **Use pagination** for large datasets (implement as needed)

---

## Support

For issues or questions:
- Check the Swagger docs: http://localhost:8000/api/docs
- Review the README.md
- Check application logs for errors
