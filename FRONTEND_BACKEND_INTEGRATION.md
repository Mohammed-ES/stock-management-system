# 🔌 Guide d'intégration Frontend-Backend

## ✅ Backend complété

Votre collègue a terminé:
- ✅ FastAPI (Python)
- ✅ Endpoints REST (GET, POST, PUT, DELETE)
- ✅ Authentification/Vérification
- ✅ Docker
- ✅ Database

## 🚀 Prochaines étapes pour le Frontend

### Étape 1: Synchroniser Git

```bash
# Récupérer le code backend
git checkout main
git pull origin main

# Retourner sur votre branche et merger
git checkout frontend
git merge main
```

### Étape 2: Configuration de l'environnement

**Créer `.env.local` à la racine:**

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

**⚠️ Demandez à votre collègue:**
- Quel port utilise FastAPI? (8000 par défaut)
- L'URL de base de l'API
- Le format des tokens (JWT?)

### Étape 3: Démarrer le Backend

```bash
# Dans le dossier backend (demandez à votre collègue)
cd backend

# Avec Docker
docker-compose up

# OU avec Python directement
python -m uvicorn main:app --reload
```

### Étape 4: Tester la connexion

**Créer `test-api.js` à la racine:**

```javascript
const API_URL = 'http://localhost:8000';

async function testAPI() {
  try {
    // Test connexion
    const response = await fetch(`${API_URL}/api/health`);
    console.log('✅ Backend accessible:', await response.json());
    
    // Test login
    const loginResponse = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'magasinier@stockmaster.ma',
        password: 'password123'
      })
    });
    console.log('✅ Login:', await loginResponse.json());
  } catch (error) {
    console.error('❌ Erreur:', error);
  }
}

testAPI();
```

Exécutez: `node test-api.js`

### Étape 5: Documenter les Endpoints

**Demandez à votre collègue de vous fournir:**

```
POST   /api/auth/login
POST   /api/auth/register
POST   /api/auth/logout

GET    /api/products
POST   /api/products
PUT    /api/products/{id}
DELETE /api/products/{id}
GET    /api/products/{id}

GET    /api/categories
POST   /api/categories
PUT    /api/categories/{id}
DELETE /api/categories/{id}

GET    /api/movements
POST   /api/movements
GET    /api/movements/stats
```

### Étape 6: Migrer les fichiers API

**Fichiers à mettre à jour dans `src/lib/api/`:**

#### ✅ DÉJÀ FAIT:
- `auth.ts` - Connecté à FastAPI

#### 📝 À FAIRE:

**1. `products.ts`**
```typescript
import { apiCall } from '@/lib/config';
import { Product } from '@/types';

export async function getProducts(): Promise<Product[]> {
  return apiCall<Product[]>('/api/products');
}

export async function createProduct(product: Omit<Product, 'id'>): Promise<Product> {
  return apiCall<Product>('/api/products', {
    method: 'POST',
    body: JSON.stringify(product),
  });
}

export async function updateProduct(id: string, product: Partial<Product>): Promise<Product> {
  return apiCall<Product>(`/api/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(product),
  });
}

export async function deleteProduct(id: string): Promise<void> {
  return apiCall<void>(`/api/products/${id}`, {
    method: 'DELETE',
  });
}
```

**2. `categories.ts`** - Même structure

**3. `movements.ts`** - Même structure

### Étape 7: Gérer CORS

**Si vous avez des erreurs CORS, dites à votre collègue d'ajouter dans FastAPI:**

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3002"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Étape 8: Tester progressivement

**Ordre de test recommandé:**

1. ✅ Authentification (Login/Logout)
2. ✅ Products (GET, POST, PUT, DELETE)
3. ✅ Categories
4. ✅ Movements
5. ✅ Dashboard (Stats)
6. ✅ CSV Export/Import

**Pour chaque fonctionnalité:**
```bash
# 1. Démarrer le backend
cd backend
docker-compose up

# 2. Dans un nouveau terminal - Démarrer le frontend
cd "d:\New Project\StockMaster"
npm run dev

# 3. Tester dans le navigateur: http://localhost:3002
```

### Étape 9: Debugging

**Si ça ne marche pas:**

**A. Vérifier le backend est actif:**
```bash
curl http://localhost:8000/docs
# Devrait ouvrir la documentation Swagger de FastAPI
```

**B. Vérifier les logs:**
- Frontend: Console du navigateur (F12)
- Backend: Terminal où tourne FastAPI

**C. Erreurs communes:**

| Erreur | Solution |
|--------|----------|
| CORS error | Configurer CORS dans FastAPI |
| 404 Not Found | Vérifier l'URL de l'endpoint |
| 401 Unauthorized | Token expiré/invalide |
| Network error | Backend pas démarré |

### Étape 10: Commit et Push

```bash
# Après chaque intégration réussie
git add .
git commit -m "feat: intégration API backend pour [fonctionnalité]"
git push origin frontend
```

## 📋 Checklist d'intégration

- [ ] Backend démarré (Docker/Python)
- [ ] `.env.local` créé avec NEXT_PUBLIC_API_URL
- [ ] Fichier `config.ts` créé
- [ ] `auth.ts` mis à jour ✅
- [ ] Test de connexion réussi
- [ ] `products.ts` mis à jour
- [ ] `categories.ts` mis à jour
- [ ] `movements.ts` mis à jour
- [ ] Login fonctionne
- [ ] CRUD Products fonctionne
- [ ] CRUD Categories fonctionne
- [ ] Movements fonctionne
- [ ] Dashboard affiche les vraies données
- [ ] Export CSV fonctionne
- [ ] Tests complets effectués

## 🔧 Outils utiles

**Postman/Insomnia:**
- Tester les endpoints avant de les intégrer
- Demander à votre collègue la collection Postman

**React DevTools:**
- Inspecter les states et props

**Network Tab (F12):**
- Voir toutes les requêtes HTTP
- Vérifier les erreurs

## 📞 Questions à poser à votre collègue

1. ✅ Quelle est l'URL de base de l'API?
2. ✅ Format du token d'authentification?
3. ✅ Structure exacte des réponses JSON?
4. ✅ Comment gérer les erreurs?
5. ✅ Y a-t-il des limites de rate (nombre de requêtes)?
6. ✅ Documentation Swagger disponible? (`/docs`)

## 🎯 Objectif final

Un frontend complètement connecté au backend avec:
- ✅ Authentification fonctionnelle
- ✅ Toutes les opérations CRUD
- ✅ Données en temps réel depuis la database
- ✅ Gestion d'erreurs robuste
- ✅ Interface utilisateur réactive

**Bon courage! 🚀**
