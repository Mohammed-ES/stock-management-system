# 📦 StockMaster Pro - Système de Gestion de Stock

![StockMaster](https://img.shields.io/badge/Version-1.0.0-blue)
![Next.js](https://img.shields.io/badge/Next.js-14.2-black)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-green)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue)

## 🎯 Description

**StockMaster Pro** est une application web moderne et professionnelle de gestion de stock (warehouse management system). Elle permet aux entreprises de gérer efficacement leur inventaire, suivre les mouvements de produits, et obtenir des analyses en temps réel.

### ✨ Fonctionnalités Principales

- 🔐 **Authentification sécurisée** - Système JWT avec gestion des sessions
- 📊 **Dashboard interactif** - Statistiques en temps réel avec graphiques
- 📦 **Gestion des produits** - CRUD complet avec recherche et tri alphabétique
- 🏷️ **Gestion des catégories** - Organisation des produits par catégories
- 📈 **Suivi des mouvements** - Historique complet des entrées/sorties avec recherche
- 📤 **Import/Export CSV** - Import et export de données en masse
- 👤 **Profil utilisateur** - Gestion du profil et des paramètres
- 🌐 **Interface moderne** - Design responsive avec Tailwind CSS
- ⚡ **Performance optimale** - Recherche instantanée et pagination efficace

## 🏗️ Architecture

```
StockMaster/
├── src/               # Application Next.js 14 (Frontend)
├── backend/           # API FastAPI avec PostgreSQL
├── .env.local        # Configuration frontend
└── README.md         # Ce fichier
```

## 🚀 Démarrage Rapide

### Prérequis

- Node.js 18+ et npm
- Python 3.11+
- Docker et Docker Compose (recommandé)
- PostgreSQL 15 (si sans Docker)

### Installation

#### Option 1: Avec Docker (Recommandé)

```bash
# 1. Cloner le repository
git clone https://github.com/votre-compte/stockmaster.git
cd stockmaster

# 2. Démarrer le backend avec Docker
cd backend
docker-compose up -d

# 3. Installer et démarrer le frontend
cd ..
npm install
npm run dev
```

#### Option 2: Sans Docker

```bash
# 1. Configuration du Backend
cd backend
pip install -r requirements.txt
python create_admin.py
alembic upgrade head
uvicorn app.main:app --reload --port 8000

# 2. Configuration du Frontend (nouveau terminal)
npm install
npm run dev
```

### Accès à l'Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs

### Credentials par Défaut

```
Email: admin@stockmaster.com
Password: admin123
```

## 📁 Structure du Projet

### Frontend (`/src`)

```
src/
├── app/                    # Pages Next.js 14
│   ├── login/             # Page de connexion
│   ├── dashboard/         # Tableau de bord
│   ├── products/          # Gestion produits
│   ├── categories/        # Gestion catégories
│   ├── movements/         # Mouvements de stock
│   └── settings/          # Paramètres utilisateur
├── components/            # Composants réutilisables
│   ├── layout/           # Layouts de page
│   ├── modals/           # Modales (ProductModal, etc.)
│   └── ui/               # Composants UI (shadcn/ui)
└── lib/                  # Utilitaires
    ├── api/              # Fonctions API
    └── config.ts         # Configuration & transformation
```

### Backend (`/backend`)

```
backend/
├── app/
│   ├── api/              # Routes API
│   │   ├── auth.py      # Authentification
│   │   ├── products.py  # Produits
│   │   ├── categories.py # Catégories
│   │   └── movements.py  # Mouvements
│   ├── models/           # Modèles SQLAlchemy
│   ├── schemas/          # Schémas Pydantic
│   └── core/             # Configuration & sécurité
├── alembic/              # Migrations base de données
├── docker-compose.yml    # Configuration Docker
└── requirements.txt      # Dépendances Python
```

## 🔧 Technologies Utilisées

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 3
- **UI Components**: shadcn/ui + Radix UI
- **Charts**: Recharts
- **Icons**: Lucide React
- **HTTP Client**: Fetch API avec JWT

### Backend
- **Framework**: FastAPI 0.115
- **Language**: Python 3.12
- **Database**: PostgreSQL 15
- **ORM**: SQLAlchemy 2.0
- **Authentication**: JWT (python-jose)
- **Validation**: Pydantic V2
- **Migrations**: Alembic
- **Containerization**: Docker & Docker Compose

## 📚 Documentation Complète

- [🏗️ Architecture](./ARCHITECTURE.md) - Architecture complète du système
- [🔧 Backend Documentation](./backend/README.md) - Documentation détaillée du backend

## 🔐 Sécurité

- ✅ Tokens JWT avec expiration (30 minutes)
- ✅ Mots de passe hachés avec bcrypt
- ✅ Protection CORS configurée
- ✅ Validation Pydantic sur toutes les entrées
- ✅ Protection SQL injection via ORM
- ✅ Headers de sécurité HTTP

## 🎨 Fonctionnalités Avancées

### Dashboard
- Statistiques en temps réel (produits, catégories, mouvements)
- Graphiques de flux de stock (entrées/sorties)
- Liste des mouvements récents
- Indicateurs visuels de stock (vert/jaune/rouge)

### Gestion des Produits
- Tri alphabétique automatique (A-Z)
- Recherche instantanée (nom, catégorie, fournisseur)
- Pagination (8 produits par page)
- Import/Export CSV avec mapping de catégories
- Validation complète des données

### Gestion des Mouvements
- Tri alphabétique par produit
- Recherche multi-critères (produit, type, date, notes)
- Pagination (10 mouvements par page)
- Graphiques de distribution (pie chart)
- Statistiques de transactions (bar chart)
- Déduplication automatique

### Transformation des Données
- **Bidirectionnelle**: camelCase ↔ snake_case
- **Frontend → Backend**: categoryId → category_id
- **Backend → Frontend**: category_id → categoryId
- Automatique via `apiCall()` dans config.ts

## 🐛 Résolution de Problèmes

### Backend ne démarre pas
```bash
cd backend
docker-compose down -v
docker-compose up -d
```

### Erreur de connexion Frontend/Backend
1. Vérifier que le backend tourne sur http://localhost:8000
2. Vérifier `.env.local`: `NEXT_PUBLIC_API_URL=http://localhost:8000`
3. Vérifier CORS dans backend (port 3000 autorisé)

### Token expiré
- Les tokens expirent après 30 minutes
- Reconnectez-vous pour obtenir un nouveau token

## 📊 Performances

- ⚡ Recherche instantanée côté client
- ⚡ Pagination efficace pour grandes listes
- ⚡ Déduplication automatique des données
- ⚡ Tri alphabétique optimisé
- ⚡ Transformation bidirectionnelle sans latence

## 👥 Contribution

Les contributions sont les bienvenues! Pour contribuer:

1. Forkez le projet
2. Créez votre branche (`git checkout -b feature/AmazingFeature`)
3. Committez vos changements (`git commit -m 'Add AmazingFeature'`)
4. Pushez vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une Pull Request

## 📄 Licence

Ce projet est sous licence MIT.

## 👤 Auteur

**StockMaster Team**

---

⭐ Si ce projet vous a été utile, n'hésitez pas à lui donner une étoile sur GitHub!
