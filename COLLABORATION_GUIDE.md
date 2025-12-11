# 🤝 Guide de Collaboration - StockMaster

## 📋 Vue d'ensemble du projet

**StockMaster** est un système de gestion de stock moderne développé avec Next.js 14, TypeScript et Tailwind CSS.

- **Repository GitHub**: https://github.com/Mohammed-ES/stock-management-system.git
- **Frontend**: Mohammed (vous)
- **Backend**: Votre collègue

---

## 🚀 Configuration initiale pour votre collègue (Backend)

### Étape 1: Accepter l'invitation GitHub

1. Vérifiez votre email pour l'invitation au repository
2. Cliquez sur le lien pour accepter l'invitation
3. Vous aurez maintenant accès au repository

### Étape 2: Cloner le repository

```bash
# Cloner le projet sur votre machine
git clone https://github.com/Mohammed-ES/stock-management-system.git

# Entrer dans le dossier du projet
cd stock-management-system
```

### Étape 3: Configuration de Git

```bash
# Configurer votre nom et email (si pas déjà fait)
git config user.name "Votre Nom"
git config user.email "votre.email@example.com"
```

---

## 🌿 Structure des branches

Le projet utilise une structure de branches pour organiser le travail:

- **`main`** → Branche principale (production) - ⚠️ NE JAMAIS TRAVAILLER DIRECTEMENT ICI
- **`frontend`** → Branche pour le développement frontend (Mohammed)
- **`backend`** → Branche pour le développement backend (Votre collègue)

### Créer votre branche backend

```bash
# Créer et basculer sur la branche backend
git checkout -b backend

# Pousser la branche sur GitHub
git push -u origin backend
```

---

## 📁 Structure du projet

```
stock-management-system/
├── frontend/                    # Code frontend (Next.js)
│   ├── src/
│   │   ├── app/                # Pages Next.js
│   │   ├── components/         # Composants React
│   │   ├── lib/               # Bibliothèques et utilitaires
│   │   └── types/             # Types TypeScript
│   ├── package.json
│   └── tsconfig.json
│
└── backend/                    # À créer par vous
    ├── src/
    ├── package.json
    └── ...
```

### Créer le dossier backend

```bash
# À la racine du projet
mkdir backend
cd backend

# Initialiser votre projet backend (exemple avec Node.js/Express)
npm init -y

# Installer vos dépendances backend
npm install express cors dotenv
# ... autres dépendances selon vos besoins
```

---

## 💻 Workflow de travail quotidien

### 1. Avant de commencer à travailler (CHAQUE JOUR)

```bash
# Basculer sur votre branche backend
git checkout backend

# Récupérer les dernières modifications de la branche main
git pull origin main

# Mettre à jour votre branche avec les changements
git merge main
```

### 2. Pendant le développement

```bash
# Vérifier les fichiers modifiés
git status

# Ajouter vos modifications
git add .
# OU pour des fichiers spécifiques
git add backend/src/server.js

# Faire un commit avec un message clair
git commit -m "feat: ajouter endpoint pour gestion des produits"
```

**💡 Conventions de messages de commit:**
- `feat:` - Nouvelle fonctionnalité
- `fix:` - Correction de bug
- `docs:` - Documentation
- `refactor:` - Refactorisation du code
- `test:` - Ajout de tests

### 3. Pousser vos modifications sur GitHub

```bash
# Pousser sur votre branche backend
git push origin backend
```

### 4. Créer une Pull Request (PR)

1. Allez sur https://github.com/Mohammed-ES/stock-management-system
2. Cliquez sur **"Pull requests"**
3. Cliquez sur **"New pull request"**
4. Sélectionnez:
   - **Base**: `main`
   - **Compare**: `backend`
5. Ajoutez un titre et une description claire
6. Cliquez sur **"Create pull request"**
7. Attendez la revue et l'approbation avant de merger

---

## 🔄 Synchronisation entre Frontend et Backend

### Communication via API REST

Le frontend communiquera avec le backend via des appels API. Structure recommandée:

**Backend (API Endpoints à créer):**
```
POST   /api/auth/login           - Authentification
GET    /api/products             - Liste des produits
POST   /api/products             - Créer un produit
PUT    /api/products/:id         - Mettre à jour un produit
DELETE /api/products/:id         - Supprimer un produit
GET    /api/categories           - Liste des catégories
POST   /api/movements            - Enregistrer un mouvement de stock
GET    /api/movements            - Historique des mouvements
```

**Frontend (Fichiers d'API existants):**
```
frontend/src/lib/api/auth.ts      - Appels API auth
frontend/src/lib/api/products.ts  - Appels API produits
frontend/src/lib/api/categories.ts - Appels API catégories
frontend/src/lib/api/movements.ts - Appels API mouvements
```

### Variables d'environnement

**Backend (.env):**
```env
PORT=5000
DATABASE_URL=mongodb://localhost:27017/stockmaster
JWT_SECRET=votre_secret_jwt
CORS_ORIGIN=http://localhost:3002
```

**Frontend (.env.local):**
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

---

## 🛠️ Commandes utiles

### Git

```bash
# Voir l'historique des commits
git log --oneline

# Voir les différences
git diff

# Annuler les modifications non commitées
git checkout -- nom_du_fichier

# Changer de branche
git checkout nom_branche

# Voir toutes les branches
git branch -a

# Supprimer une branche locale
git branch -d nom_branche
```

### Résolution de conflits

Si vous avez des conflits lors du merge:

```bash
# 1. Git vous indiquera les fichiers en conflit
git status

# 2. Ouvrez les fichiers et résolvez les conflits manuellement
# Cherchez les marqueurs: <<<<<<< HEAD, =======, >>>>>>>

# 3. Après résolution, ajoutez les fichiers
git add fichiers_resolus

# 4. Finalisez le merge
git commit -m "résolution des conflits"
```

---

## 📞 Communication et bonnes pratiques

### Règles d'or

1. ✅ **NE JAMAIS** travailler directement sur la branche `main`
2. ✅ Toujours créer une Pull Request avant de merger
3. ✅ Faire des commits réguliers avec des messages clairs
4. ✅ Synchroniser votre branche avec `main` au moins une fois par jour
5. ✅ Tester votre code avant de pousser
6. ✅ Communiquer sur les changements importants

### Communication

- Utilisez les **Issues** GitHub pour signaler des bugs ou proposer des fonctionnalités
- Utilisez les **Pull Request comments** pour discuter du code
- Documentez votre code avec des commentaires clairs

---

## 🆘 Aide et support

### Problèmes courants

**Erreur: "Permission denied"**
```bash
# Vérifiez que vous avez accès au repository
git remote -v
```

**Erreur: "Merge conflict"**
```bash
# Suivez les étapes de résolution de conflits ci-dessus
```

**Votre branche est en retard**
```bash
git pull origin main
git merge main
```

---

## 📚 Ressources

- [Documentation Git](https://git-scm.com/doc)
- [GitHub Guides](https://guides.github.com/)
- [Next.js Documentation](https://nextjs.org/docs)
- [Repository du projet](https://github.com/Mohammed-ES/stock-management-system)

---

## 👥 Équipe

- **Frontend Developer**: Mohammed ES
- **Backend Developer**: [Nom de votre collègue]

---

**Bon développement! 🚀**
