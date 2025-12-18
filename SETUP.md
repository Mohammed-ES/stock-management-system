# StockMaster - Quick Start Guide

## 🎯 Project Overview

**StockMaster** is a modern warehouse management system designed for Moroccan companies. This is the **frontend-only** implementation using Next.js 14, TypeScript, and Tailwind CSS. The backend (Java + SQL) will be integrated later.

## ✅ What's Included

### Pages
1. ✅ **Login Page** - Secure authentication with animated UI
2. ✅ **Dashboard** - Stats, charts, and recent activities
3. ✅ **Products** - Full CRUD with search & pagination
4. ✅ **Categories** - Category management
5. ✅ **Movements** - Stock entry/exit tracking
6. ✅ **Settings** - Profile & password management

### Components
- ✅ Responsive Sidebar with navigation
- ✅ Header with user dropdown
- ✅ Product Modal (Add/Edit)
- ✅ Stock Flow Chart (Recharts)
- ✅ All shadcn/ui components (Button, Card, Input, Dialog, Table, Select, etc.)

### Data & API
- ✅ TypeScript interfaces for all entities
- ✅ Mock data for testing
- ✅ Placeholder API functions (ready for backend integration)
- ✅ Auth functions (login, logout, password update)

## 🚀 Getting Started

### Step 1: Install Dependencies
```bash
cd "d:\New Project\StockMaster"
npm install
```

### Step 2: Start Development Server
```bash
npm run dev
```

### Step 3: Open in Browser
Navigate to: **http://localhost:3000**

You'll be redirected to the login page automatically.

## 🔐 Demo Credentials

Use these credentials to log in:
- **Email**: `magasinier@stockmaster.ma`
- **Password**: `password123`

## 📱 Test All Features

### 1. Dashboard
- View statistics cards
- Check the stock flow chart
- Review recent movements

### 2. Products
- Click "Add Product" to create new products
- Use the search bar to filter products
- Edit or delete existing products
- Notice the color-coded quantities (red = low stock)

### 3. Categories
- Add new categories with descriptions
- Edit category information
- Delete unused categories

### 4. Movements
- Add stock entries (products coming in)
- Add stock exits (products going out)
- View statistics: total entries, exits, net flow
- Review complete movement history

### 5. Settings
- Update profile information
- Change password (use `password123` as old password)
- View application info

## 🔧 Project Structure Explained

```
src/
├── app/                    # Next.js 14 App Router
│   ├── login/             # Public route
│   ├── dashboard/         # Protected route
│   ├── products/          # Protected route
│   ├── categories/        # Protected route
│   ├── movements/         # Protected route
│   └── settings/          # Protected route
│
├── components/
│   ├── layout/            # Sidebar, Header, DashboardLayout
│   ├── charts/            # Recharts components
│   ├── modals/            # Dialog forms
│   └── ui/                # Shadcn/ui components
│
├── lib/
│   ├── api/               # API placeholder functions
│   │   ├── auth.ts        # Login, logout, password
│   │   ├── products.ts    # CRUD operations
│   │   ├── categories.ts  # CRUD operations
│   │   └── movements.ts   # Movement tracking
│   ├── mock/              # Mock data for testing
│   └── utils.ts           # Helper functions
│
└── types/
    └── index.ts           # TypeScript interfaces
```

## 🎨 Customization

### Change Brand Colors
Edit `src/app/globals.css`:
```css
:root {
  --primary: 221.2 83.2% 53.3%;  /* Change this */
}
```

### Update Company Name
Edit `src/components/layout/Sidebar.tsx`:
```tsx
<h1>Your Company Name</h1>
```

### Modify Mock Data
Edit files in `src/lib/mock/` to customize sample data.

## 🔌 Backend Integration Guide

When your Java backend is ready:

### 1. Update API Functions
Replace mock implementations in `src/lib/api/` files.

**Before** (Mock):
```typescript
export async function getProducts(): Promise<Product[]> {
  return new Promise((resolve) => {
    setTimeout(() => resolve([...mockProducts]), 500);
  });
}
```

**After** (Real API):
```typescript
export async function getProducts(): Promise<Product[]> {
  const response = await fetch('http://localhost:8080/api/products', {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${getAuthToken()}`,
      'Content-Type': 'application/json',
    },
  });
  
  if (!response.ok) {
    throw new Error('Failed to fetch products');
  }
  
  return await response.json();
}
```

### 2. Environment Variables
Create `.env.local` file:
```bash
NEXT_PUBLIC_API_URL=http://localhost:8080/api
```

### 3. Authentication
Implement token storage in `src/lib/api/auth.ts`:
```typescript
export function saveAuthToken(token: string) {
  localStorage.setItem('auth_token', token);
}

export function getAuthToken(): string | null {
  return localStorage.getItem('auth_token');
}
```

### 4. Error Handling
Add global error handling for API calls.

## 📦 Build for Production

```bash
npm run build
npm start
```

## 🐛 Troubleshooting

### Issue: Port 3000 already in use
```bash
# Use a different port
npm run dev -- -p 3001
```

### Issue: TypeScript errors
```bash
# Check types
npm run build
```

### Issue: Styling not working
```bash
# Clear Next.js cache
rm -rf .next
npm run dev
```

## 📚 Tech Stack Reference

- **Next.js 14**: https://nextjs.org/docs
- **TypeScript**: https://www.typescriptlang.org/docs
- **Tailwind CSS**: https://tailwindcss.com/docs
- **Shadcn/ui**: https://ui.shadcn.com
- **Recharts**: https://recharts.org
- **Lucide Icons**: https://lucide.dev

## 🎓 Code Quality

- ✅ TypeScript strict mode enabled
- ✅ ESLint configured
- ✅ Consistent code formatting
- ✅ Reusable components
- ✅ Type-safe API functions
- ✅ Error handling implemented
- ✅ Loading states included
- ✅ Responsive design throughout

## 🚀 Next Steps

1. ✅ Review all pages and features
2. ⏳ Develop Java backend with Spring Boot
3. ⏳ Create SQL database schema
4. ⏳ Implement REST API endpoints
5. ⏳ Integrate frontend with backend
6. ⏳ Add authentication middleware
7. ⏳ Deploy to production

## 📞 Support

For questions or issues, please refer to:
- README.md for detailed documentation
- Component files for implementation details
- Mock data files for data structure examples

---

**Happy Coding! 🎉**
