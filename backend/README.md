# 🔧 StockMaster Pro - Backend API

![FastAPI](https://img.shields.io/badge/FastAPI-0.115-green)
![Python](https://img.shields.io/badge/Python-3.12-blue)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue)
![Docker](https://img.shields.io/badge/Docker-Ready-blue)

## 📋 Description

Backend API RESTful pour StockMaster Pro, construit avec **FastAPI** et **PostgreSQL**. Fournit une API moderne, rapide et sécurisée pour la gestion de stock.

## 🏗️ Architecture

```
backend/
├── app/
│   ├── api/                    # Routes API
│   │   ├── auth.py            # Authentification JWT
│   │   ├── products.py        # Gestion produits
│   │   ├── categories.py      # Gestion catégories
│   │   └── movements.py       # Mouvements de stock
│   ├── core/                   # Configuration
│   │   ├── config.py          # Variables d'environnement
│   │   └── security.py        # JWT & hashing
│   ├── models/                 # Modèles SQLAlchemy
│   │   ├── user.py
│   │   ├── product.py
│   │   ├── category.py
│   │   └── movement.py
│   ├── schemas/                # Schémas Pydantic
│   │   ├── auth.py
│   │   ├── product.py
│   │   ├── category.py
│   │   └── movement.py
│   ├── database.py             # Configuration base de données
│   └── main.py                 # Point d'entrée application
├── alembic/                    # Migrations BDD
│   └── versions/              # Fichiers de migration
├── scripts/                    # Scripts utilitaires
│   └── remove_duplicate_movements.py
├── docker-compose.yml          # Configuration Docker
├── Dockerfile                  # Image Docker
├── requirements.txt            # Dépendances Python
├── .env                        # Variables d'environnement
├── .env.example               # Template configuration
└── README.md                   # Ce fichier
```

## 🚀 Installation

### Prérequis

- Python 3.11 ou supérieur
- PostgreSQL 15 (ou Docker)
- pip (gestionnaire de paquets Python)

### Option 1: Avec Docker (Recommandé)

```bash
# 1. Créer le fichier .env
cp .env.example .env

# 2. Démarrer les services
docker-compose up -d

# 3. Vérifier que les services fonctionnent
docker-compose ps

# 4. Voir les logs
docker-compose logs -f
```

### Option 2: Installation Manuelle

```bash
# 1. Créer un environnement virtuel
python -m venv venv

# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate

# 2. Installer les dépendances
pip install -r requirements.txt

# 3. Configurer la base de données
# Créer une base PostgreSQL nommée 'stock_management'
createdb stock_management

# 4. Configurer les variables d'environnement
cp .env.example .env
# Éditer .env avec vos paramètres

# 5. Exécuter les migrations
alembic upgrade head

# 6. Créer un utilisateur admin
python create_admin.py

# 7. Démarrer le serveur
uvicorn app.main:app --reload --port 8000
```

## 🌐 Accès

- **API**: http://localhost:8000
- **Documentation interactive (Swagger)**: http://localhost:8000/docs
- **Documentation alternative (ReDoc)**: http://localhost:8000/redoc
- **Health Check**: http://localhost:8000/health

## 🔧 Technologies

### Framework & Core
- **FastAPI 0.115**: Framework web moderne et rapide
- **Python 3.12**: Langage de programmation
- **Uvicorn**: Serveur ASGI performant
- **Pydantic V2**: Validation des données

### Base de Données
- **PostgreSQL 15**: Base de données relationnelle
- **SQLAlchemy 2.0**: ORM Python
- **Alembic**: Gestion des migrations
- **psycopg2**: Adaptateur PostgreSQL

### Sécurité
- **python-jose**: JWT tokens
- **passlib**: Hashing de mots de passe (bcrypt)
- **python-multipart**: Support form-data

### Développement
- **pytest**: Framework de tests
- **black**: Formatage de code
- **flake8**: Linting
- **mypy**: Vérification de types

## 🔐 Configuration

### Variables d'Environnement (.env)

```env
# Database
DATABASE_URL=postgresql://stockuser:stockpass123@localhost:5432/stock_management

# Security
SECRET_KEY=votre_clé_secrète_très_longue_et_aléatoire
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# CORS
ALLOWED_ORIGINS=http://localhost:3000

# Application
DEBUG=True
APP_NAME=StockMaster Pro
VERSION=1.0.0
```

### Générer une SECRET_KEY

```bash
# Python
python -c "import secrets; print(secrets.token_urlsafe(32))"

# OpenSSL
openssl rand -base64 32
```

## 📡 API Endpoints

### Authentication

#### POST /api/auth/login
Connexion utilisateur et génération de token JWT.

**Request** (form-data):
```
username: admin@stockmaster.com
password: admin123
```

**Response**:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

### Products

#### GET /api/products
Liste tous les produits.

**Headers**:
```
Authorization: Bearer {token}
```

**Response**:
```json
[
  {
    "id": 1,
    "name": "Laptop Dell XPS 15",
    "category_id": 1,
    "quantity": 25,
    "unit_price": 1200.00,
    "supplier": "Dell Corporation",
    "created_at": "2025-12-20T10:00:00"
  }
]
```

#### POST /api/products
Créer un nouveau produit.

**Request**:
```json
{
  "name": "Product Name",
  "category_id": 1,
  "quantity": 10,
  "unit_price": 99.99,
  "supplier": "Supplier Name"
}
```

**Response**: 201 Created

#### PUT /api/products/{id}
Mettre à jour un produit existant.

**Response**: 200 OK

#### DELETE /api/products/{id}
Supprimer un produit.

**Response**: 204 No Content

### Categories

#### GET /api/categories
Liste toutes les catégories.

**Response**:
```json
[
  {
    "id": 1,
    "name": "Electronics",
    "description": "Electronic devices and components",
    "created_at": "2025-12-20T10:00:00"
  }
]
```

#### POST /api/categories
Créer une nouvelle catégorie.

#### PUT /api/categories/{id}
Mettre à jour une catégorie.

#### DELETE /api/categories/{id}
Supprimer une catégorie.

### Stock Movements

#### GET /api/movements
Liste tous les mouvements de stock.

**Response**:
```json
[
  {
    "id": 1,
    "product_id": 1,
    "type": "IN",
    "quantity": 50,
    "date": "2025-12-20T10:00:00",
    "created_by": 1
  }
]
```

#### POST /api/movements
Créer un nouveau mouvement.

**Request**:
```json
{
  "product_id": 1,
  "type": "IN",
  "quantity": 10,
  "date": "2025-12-23T10:00:00"
}
```

#### GET /api/movements/recent?limit=10
Obtenir les mouvements récents.

#### GET /api/movements/flow
Obtenir les données de flux de stock.

**Response**:
```json
{
  "total_entries": 957,
  "total_exits": 239,
  "net_flow": 718
}
```

## 🗄️ Modèles de Données

### User
```python
class User(Base):
    id: int
    email: str (unique)
    hashed_password: str
    full_name: str
    role: str
    created_at: datetime
```

### Category
```python
class Category(Base):
    id: int
    name: str (unique)
    description: str (optional)
    created_at: datetime
```

### Product
```python
class Product(Base):
    id: int
    name: str
    category_id: int (FK → Category)
    quantity: int
    unit_price: float
    supplier: str (optional)
    created_at: datetime
```

### StockMovement
```python
class StockMovement(Base):
    id: int
    product_id: int (FK → Product)
    type: enum ('IN', 'OUT')
    quantity: int
    date: datetime
    created_by: int (FK → User)
```

## 🔄 Migrations de Base de Données

### Créer une nouvelle migration

```bash
alembic revision --autogenerate -m "Description du changement"
```

### Appliquer les migrations

```bash
# Dernière version
alembic upgrade head

# Version spécifique
alembic upgrade +1  # Une version en avant
alembic downgrade -1  # Une version en arrière
```

### Voir l'historique

```bash
alembic history
alembic current
```

## 🧪 Tests

### Exécuter les tests

```bash
# Tous les tests
pytest

# Avec couverture
pytest --cov=app --cov-report=html

# Tests spécifiques
pytest tests/test_api.py
pytest tests/test_auth.py -v
```

### Structure des tests

```
tests/
├── __init__.py
├── conftest.py              # Configuration pytest
├── test_api.py              # Tests API
├── test_auth.py             # Tests authentification
└── test_database.py         # Tests base de données
```

## 🐳 Docker

### Commandes Docker

```bash
# Démarrer les services
docker-compose up -d

# Arrêter les services
docker-compose down

# Voir les logs
docker-compose logs -f

# Reconstruire l'image
docker-compose build

# Accéder au conteneur backend
docker-compose exec backend bash

# Accéder à PostgreSQL
docker-compose exec db psql -U stockuser -d stock_management
```

### docker-compose.yml

```yaml
version: '3.8'

services:
  db:
    image: postgres:15
    environment:
      POSTGRES_USER: stockuser
      POSTGRES_PASSWORD: stockpass123
      POSTGRES_DB: stock_management
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  backend:
    build: .
    command: uvicorn app.main:app --host 0.0.0.0 --port 8000
    ports:
      - "8000:8000"
    depends_on:
      - db
    environment:
      - DATABASE_URL=postgresql://stockuser:stockpass123@db:5432/stock_management

volumes:
  postgres_data:
```

## 📊 Monitoring

### Health Checks

```bash
# API Health
curl http://localhost:8000/health

# Database Health
curl http://localhost:8000/health/db
```

### Logs

```bash
# Docker logs
docker-compose logs -f backend

# Application logs
tail -f logs/app.log
```

## 🔒 Sécurité

### Best Practices Implémentées

- ✅ JWT avec expiration (30 minutes)
- ✅ Mots de passe hachés avec bcrypt
- ✅ CORS configuré pour origines spécifiques
- ✅ Validation Pydantic sur toutes les entrées
- ✅ Protection SQL injection via ORM
- ✅ Rate limiting (à implémenter en production)
- ✅ HTTPS obligatoire en production
- ✅ Variables sensibles dans .env

### Checklist Sécurité Production

- [ ] Changer SECRET_KEY
- [ ] Désactiver DEBUG=False
- [ ] Configurer HTTPS
- [ ] Implémenter rate limiting
- [ ] Configurer backup automatique BDD
- [ ] Monitoring et alertes
- [ ] Logs structurés

## 🚀 Déploiement

### Railway / Render

1. Connecter le repository GitHub
2. Configurer les variables d'environnement
3. Railway détectera automatiquement le Dockerfile
4. L'application sera déployée automatiquement

### Variables d'environnement production

```env
DATABASE_URL=postgresql://...  # Fourni par Railway
SECRET_KEY=<générer_nouveau>
ALLOWED_ORIGINS=https://votre-frontend.com
DEBUG=False
```

## 📝 Scripts Utilitaires

### Créer un admin

```bash
python create_admin.py
```

### Seeder la base de données

```bash
python seed_data.py
```

### Nettoyer les doublons

```bash
python scripts/remove_duplicate_movements.py
```

## 🐛 Dépannage

### Erreur de connexion à la base de données

```bash
# Vérifier que PostgreSQL fonctionne
docker-compose ps

# Recréer les conteneurs
docker-compose down -v
docker-compose up -d
```

### Erreur d'authentification

```bash
# Recréer l'utilisateur admin
python create_admin.py
```

### Problème de migration

```bash
# Réinitialiser les migrations
alembic downgrade base
alembic upgrade head
```

## 📚 Documentation API

La documentation complète de l'API est disponible via:

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## 🤝 Contribution

Pour contribuer au backend:

1. Créer une branche feature
2. Écrire des tests pour les nouvelles fonctionnalités
3. Assurer que tous les tests passent (`pytest`)
4. Vérifier le formatage (`black app/`)
5. Soumettre une Pull Request

## 📄 Licence

MIT License

## 👤 Support

Pour toute question ou problème:
- Documentation: http://localhost:8000/docs
- Issues GitHub: https://github.com/votre-compte/stockmaster/issues

---

**Version**: 1.0.0  
**Python**: 3.12+  
**FastAPI**: 0.115+  
**PostgreSQL**: 15
