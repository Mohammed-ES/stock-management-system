# 🏗️ StockMaster Pro - Architecture Technique

## Vue d'Ensemble

StockMaster Pro est une application web full-stack moderne construite avec Next.js 14 (frontend) et FastAPI (backend), utilisant PostgreSQL comme base de données.

## 📐 Architecture du Système

```
┌─────────────────────────────────────────────────────────────┐
│                        Client Browser                        │
│                     (http://localhost:3000)                  │
└────────────────────────────┬────────────────────────────────┘
                             │
                             │ HTTP/HTTPS
                             │ JWT Bearer Token
                             ▼
┌─────────────────────────────────────────────────────────────┐
│                   Frontend - Next.js 14                      │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  App Router (src/app/)                              │   │
│  │  - Login, Dashboard, Products, Categories,          │   │
│  │    Movements, Settings                              │   │
│  ├─────────────────────────────────────────────────────┤   │
│  │  Components (src/components/)                       │   │
│  │  - DashboardLayout, ProductModal, ConfirmDialog,    │   │
│  │    Toast, UI Components (shadcn/ui)                 │   │
│  ├─────────────────────────────────────────────────────┤   │
│  │  API Layer (src/lib/)                               │   │
│  │  - config.ts: apiCall() + transformation           │   │
│  │  - api/: auth, products, categories, movements      │   │
│  └─────────────────────────────────────────────────────┘   │
└────────────────────────────┬────────────────────────────────┘
                             │
                             │ REST API
                             │ JSON (camelCase ↔ snake_case)
                             ▼
┌─────────────────────────────────────────────────────────────┐
│                   Backend - FastAPI                          │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  API Routes (app/api/)                              │   │
│  │  - /auth/login: JWT authentication                  │   │
│  │  - /products: CRUD operations                       │   │
│  │  - /categories: CRUD operations                     │   │
│  │  - /movements: CRUD + statistics                    │   │
│  ├─────────────────────────────────────────────────────┤   │
│  │  Core (app/core/)                                   │   │
│  │  - Security: JWT, password hashing                  │   │
│  │  - Config: environment variables                    │   │
│  ├─────────────────────────────────────────────────────┤   │
│  │  Schemas (app/schemas/)                             │   │
│  │  - Pydantic V2 validation models                    │   │
│  ├─────────────────────────────────────────────────────┤   │
│  │  Models (app/models/)                               │   │
│  │  - SQLAlchemy ORM models                            │   │
│  └─────────────────────────────────────────────────────┘   │
└────────────────────────────┬────────────────────────────────┘
                             │
                             │ SQL Queries
                             │ SQLAlchemy ORM
                             ▼
┌─────────────────────────────────────────────────────────────┐
│              PostgreSQL 15 Database                          │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Tables:                                            │   │
│  │  - users (authentication)                           │   │
│  │  - categories (product categories)                  │   │
│  │  - products (inventory items)                       │   │
│  │  - stock_movements (entries/exits)                  │   │
│  │                                                      │   │
│  │  Constraints:                                       │   │
│  │  - Foreign Keys                                     │   │
│  │  - Unique Indexes                                   │   │
│  │  - Check Constraints                                │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## 🔄 Flux de Données

### 1. Authentication Flow

```
┌─────────┐           ┌──────────┐           ┌──────────┐
│ Browser │           │ Frontend │           │ Backend  │
└────┬────┘           └─────┬────┘           └────┬─────┘
     │                      │                     │
     │   Submit Credentials │                     │
     ├─────────────────────►│                     │
     │                      │  POST /api/auth/    │
     │                      │  login              │
     │                      ├────────────────────►│
     │                      │  (form-urlencoded)  │
     │                      │                     │
     │                      │                     │  Verify
     │                      │                     │  User
     │                      │                     ├─────┐
     │                      │                     │     │
     │                      │                     │◄────┘
     │                      │                     │
     │                      │  {access_token,     │
     │                      │   token_type}       │
     │                      │◄────────────────────┤
     │                      │                     │
     │  Store token in      │                     │
     │  localStorage        │                     │
     │◄─────────────────────┤                     │
     │                      │                     │
     │  Redirect to         │                     │
     │  /dashboard          │                     │
     │◄─────────────────────┤                     │
     │                      │                     │
```

### 2. CRUD Operations Flow (Example: Create Product)

```
┌──────────┐           ┌──────────┐           ┌──────────┐
│ Frontend │           │  Config  │           │ Backend  │
└────┬─────┘           └────┬─────┘           └────┬─────┘
     │                      │                      │
     │  createProduct({     │                      │
     │    name,             │                      │
     │    categoryId,       │                      │
     │    unitPrice         │                      │
     │  })                  │                      │
     ├─────────────────────►│                      │
     │                      │                      │
     │                      │ transformKeysToSnake │
     │                      │ (camelCase→snake)    │
     │                      ├─────────┐            │
     │                      │         │            │
     │                      │◄────────┘            │
     │                      │                      │
     │                      │  POST /api/products  │
     │                      │  {                   │
     │                      │    name,             │
     │                      │    category_id,      │
     │                      │    unit_price        │
     │                      │  }                   │
     │                      ├─────────────────────►│
     │                      │  Bearer JWT          │
     │                      │                      │
     │                      │                      │  Validate
     │                      │                      │  JWT
     │                      │                      ├──────┐
     │                      │                      │      │
     │                      │                      │◄─────┘
     │                      │                      │
     │                      │                      │  Insert
     │                      │                      │  to DB
     │                      │                      ├──────┐
     │                      │                      │      │
     │                      │                      │◄─────┘
     │                      │                      │
     │                      │  201 Created         │
     │                      │  {                   │
     │                      │    id,               │
     │                      │    name,             │
     │                      │    category_id,      │
     │                      │    unit_price,       │
     │                      │    created_at        │
     │                      │  }                   │
     │                      │◄─────────────────────┤
     │                      │                      │
     │                      │ transformKeys        │
     │                      │ (snake→camelCase)    │
     │                      ├─────────┐            │
     │                      │         │            │
     │                      │◄────────┘            │
     │                      │                      │
     │  {                   │                      │
     │    id,               │                      │
     │    name,             │                      │
     │    categoryId,       │                      │
     │    unitPrice,        │                      │
     │    createdAt         │                      │
     │  }                   │                      │
     │◄─────────────────────┤                      │
     │                      │                      │
     │  Update UI           │                      │
     │  Show Toast          │                      │
     ├─────┐                │                      │
     │     │                │                      │
     │◄────┘                │                      │
```

## 🗄️ Modèle de Données

### Entity Relationship Diagram

```
┌─────────────────────┐
│       users         │
├─────────────────────┤
│ id (PK)             │
│ email               │
│ hashed_password     │
│ full_name           │
│ role                │
│ created_at          │
└──────────┬──────────┘
           │
           │ 1
           │
           │ created_by
           │
           │ N
┌──────────▼──────────────┐
│   stock_movements       │
├─────────────────────────┤
│ id (PK)                 │
│ product_id (FK)         │
│ type (entry/exit)       │
│ quantity                │
│ date                    │
│ created_by (FK)         │
└──────────▲──────────────┘
           │
           │ N
           │
           │ product_id
           │
           │ 1
┌──────────┴──────────┐         ┌─────────────────────┐
│      products       │         │     categories      │
├─────────────────────┤         ├─────────────────────┤
│ id (PK)             │    N    │ id (PK)             │
│ name                ├─────────┤ name                │
│ category_id (FK)    │    1    │ description         │
│ quantity            │         │ created_at          │
│ unit_price          │         └─────────────────────┘
│ supplier            │
│ created_at          │
└─────────────────────┘
```

### Table Descriptions

#### `users`
Stocke les utilisateurs du système avec authentification.
- **id**: Identifiant unique
- **email**: Email unique pour la connexion
- **hashed_password**: Mot de passe haché (bcrypt)
- **full_name**: Nom complet de l'utilisateur
- **role**: Rôle (admin, magasinier, etc.)

#### `categories`
Catégories de produits pour l'organisation.
- **id**: Identifiant unique
- **name**: Nom de la catégorie (unique)
- **description**: Description optionnelle

#### `products`
Produits en stock.
- **id**: Identifiant unique
- **name**: Nom du produit
- **category_id**: Référence vers categories
- **quantity**: Quantité en stock
- **unit_price**: Prix unitaire
- **supplier**: Fournisseur

#### `stock_movements`
Historique des entrées et sorties.
- **id**: Identifiant unique
- **product_id**: Référence vers products
- **type**: 'IN' (entrée) ou 'OUT' (sortie)
- **quantity**: Quantité du mouvement
- **date**: Date du mouvement
- **created_by**: Référence vers users

## 🔐 Sécurité

### Authentication & Authorization

```python
# Backend: JWT Token Generation
def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=30)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

# Frontend: API Call with Token
const token = localStorage.getItem('authToken');
headers: {
  'Authorization': `Bearer ${token}`,
  'Content-Type': 'application/json'
}
```

### Password Security
- Hashing: bcrypt avec salt automatique
- Validation: Minimum 8 caractères
- Stockage: Jamais en clair

### CORS Configuration
```python
# Backend
ALLOWED_ORIGINS = ["http://localhost:3000"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## 🔄 Data Transformation

### Bidirectional Key Transformation

**Frontend (camelCase) ↔ Backend (snake_case)**

```typescript
// Frontend: config.ts
function toSnakeCase(str: string): string {
  return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
}

function transformKeysToSnake(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map(transformKeysToSnake);
  }
  if (obj !== null && typeof obj === 'object') {
    return Object.keys(obj).reduce((acc, key) => {
      const snakeKey = toSnakeCase(key);
      acc[snakeKey] = transformKeysToSnake(obj[key]);
      return acc;
    }, {} as any);
  }
  return obj;
}

// Incoming (Backend → Frontend)
function transformKeys(obj: any): any {
  // Converts snake_case to camelCase
}

// Outgoing (Frontend → Backend)
export async function apiCall<T>(endpoint: string, options?: RequestInit): Promise<T> {
  let transformedBody = options?.body;
  if (options?.body && typeof options.body === 'string') {
    const parsed = JSON.parse(options.body);
    const snakeCaseData = transformKeysToSnake(parsed);
    transformedBody = JSON.stringify(snakeCaseData);
  }
  // ... fetch with transformed body
}
```

### Example Transformation

```typescript
// Frontend sends:
{
  "name": "Product Name",
  "categoryId": 1,
  "unitPrice": 99.99
}

// Backend receives:
{
  "name": "Product Name",
  "category_id": 1,
  "unit_price": 99.99
}

// Backend responds:
{
  "id": 1,
  "name": "Product Name",
  "category_id": 1,
  "unit_price": 99.99,
  "created_at": "2025-12-23T10:00:00"
}

// Frontend receives:
{
  "id": 1,
  "name": "Product Name",
  "categoryId": 1,
  "unitPrice": 99.99,
  "createdAt": "2025-12-23T10:00:00"
}
```

## 📊 Performance Optimizations

### Frontend
- ✅ **Client-side filtering**: Recherche instantanée sans appel API
- ✅ **Pagination**: 8-10 items par page
- ✅ **Tri local**: Tri alphabétique côté client
- ✅ **Déduplication**: Filtrage des doublons par ID
- ✅ **Lazy loading**: Chargement différé des images

### Backend
- ✅ **ORM optimizations**: SQLAlchemy avec eager loading
- ✅ **Connection pooling**: Pool de connexions PostgreSQL
- ✅ **Async operations**: FastAPI async/await
- ✅ **Response caching**: Headers cache appropriés
- ✅ **Indexed queries**: Index sur foreign keys

## 🐳 Docker Architecture

```yaml
# docker-compose.yml
services:
  db:
    image: postgres:15
    ports: ["5432:5432"]
    volumes: [postgres_data:/var/lib/postgresql/data]
    
  backend:
    build: .
    ports: ["8000:8000"]
    depends_on: [db]
    environment:
      - DATABASE_URL=postgresql://...
```

## 📈 Monitoring & Logging

### Health Checks
```
GET /health          → {status: "healthy"}
GET /health/db       → {status: "connected", latency: "5ms"}
```

### Logging
- Backend: Python logging module
- Frontend: Console pour development
- Production: Structured logging (JSON)

## 🚀 Deployment Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Production                          │
│                                                         │
│  ┌──────────────┐      ┌──────────────┐              │
│  │   Frontend   │      │   Backend    │              │
│  │  (Vercel)    │      │  (Railway)   │              │
│  │  Next.js     │      │  FastAPI     │              │
│  └──────┬───────┘      └──────┬───────┘              │
│         │                     │                       │
│         │                     │                       │
│         │              ┌──────▼───────┐              │
│         │              │  PostgreSQL  │              │
│         │              │  (Railway)   │              │
│         │              └──────────────┘              │
└─────────────────────────────────────────────────────────┘
```

## 📝 API Endpoints

### Authentication
- `POST /api/auth/login` - Login with credentials

### Products
- `GET /api/products` - List all products
- `GET /api/products/{id}` - Get product details
- `POST /api/products` - Create product
- `PUT /api/products/{id}` - Update product
- `DELETE /api/products/{id}` - Delete product

### Categories
- `GET /api/categories` - List all categories
- `POST /api/categories` - Create category
- `PUT /api/categories/{id}` - Update category
- `DELETE /api/categories/{id}` - Delete category

### Movements
- `GET /api/movements` - List all movements
- `POST /api/movements` - Create movement
- `GET /api/movements/recent?limit=10` - Recent movements
- `GET /api/movements/flow` - Stock flow data

## 🔧 Configuration Files

### Frontend
- `next.config.mjs` - Next.js configuration
- `tailwind.config.ts` - Tailwind CSS configuration
- `tsconfig.json` - TypeScript configuration
- `.env.local` - Environment variables

### Backend
- `docker-compose.yml` - Docker services
- `alembic.ini` - Database migrations
- `requirements.txt` - Python dependencies
- `.env` - Environment variables

---

**Version**: 1.0.0  
**Dernière mise à jour**: December 23, 2025
