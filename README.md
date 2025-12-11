# StockMaster - Warehouse Management System

A modern, production-ready stock management web application built for Moroccan companies using Next.js 14, TypeScript, and Tailwind CSS.

## 🚀 Features

- **Authentication**: Secure login page for warehouse managers (magasinier)
- **Dashboard**: Real-time overview with statistics, charts, and recent activities
- **Product Management**: Full CRUD operations with search and pagination
- **Category Management**: Organize products with custom categories
- **Stock Movements**: Track entries and exits with detailed history
- **Settings**: User profile and password management
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Modern UI**: Beautiful interface with smooth animations and transitions

## 📁 Project Structure

```
src/
├── app/                      # Next.js App Router pages
│   ├── login/               # Login page
│   ├── dashboard/           # Dashboard page
│   ├── products/            # Products management
│   ├── categories/          # Categories management
│   ├── movements/           # Stock movements
│   ├── settings/            # Settings page
│   ├── layout.tsx           # Root layout
│   ├── page.tsx             # Home (redirects to login)
│   └── globals.css          # Global styles
├── components/
│   ├── layout/              # Layout components
│   │   ├── Sidebar.tsx      # Navigation sidebar
│   │   ├── Header.tsx       # Top header with user menu
│   │   └── DashboardLayout.tsx
│   ├── charts/              # Chart components
│   │   └── StockChart.tsx   # Recharts line chart
│   ├── modals/              # Modal dialogs
│   │   └── ProductModal.tsx
│   └── ui/                  # Shadcn/ui components
│       ├── button.tsx
│       ├── card.tsx
│       ├── input.tsx
│       ├── dialog.tsx
│       ├── table.tsx
│       ├── select.tsx
│       ├── label.tsx
│       └── dropdown-menu.tsx
├── lib/
│   ├── api/                 # API placeholder functions
│   │   ├── auth.ts         # Authentication
│   │   ├── products.ts     # Products API
│   │   ├── categories.ts   # Categories API
│   │   └── movements.ts    # Movements API
│   ├── mock/                # Mock data
│   │   ├── products.ts
│   │   ├── categories.ts
│   │   └── movements.ts
│   └── utils.ts             # Utility functions
└── types/
    └── index.ts             # TypeScript interfaces
```

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Shadcn/ui (Radix UI primitives)
- **Charts**: Recharts
- **Icons**: Lucide React
- **State Management**: React Hooks

## 📦 Installation

1. **Install dependencies**:
```bash
npm install
```

2. **Run the development server**:
```bash
npm run dev
```

3. **Open your browser**:
Navigate to [http://localhost:3000](http://localhost:3000)

## 🔐 Demo Credentials

- **Email**: magasinier@stockmaster.ma
- **Password**: password123

## 🎨 Pages Overview

### 1. Login Page (`/login`)
- Beautiful animated background
- Email and password authentication
- Error handling and validation
- Demo credentials displayed

### 2. Dashboard (`/dashboard`)
- Statistics cards (total products, categories, low stock alerts)
- Stock flow chart (last 6 months)
- Recent movements table
- Real-time data updates

### 3. Products Page (`/products`)
- Complete product listing with pagination
- Search functionality
- Add/Edit/Delete operations
- Product details: name, category, quantity, supplier, unit price
- Low stock indicators

### 4. Categories Page (`/categories`)
- Grid view of all categories
- Add/Edit/Delete categories
- Category descriptions
- Beautiful card layout

### 5. Movements Page (`/movements`)
- Track all stock entries and exits
- Add new movements
- Statistics cards (total entries, exits, net flow)
- Complete movement history

### 6. Settings Page (`/settings`)
- Profile information management
- Password change functionality
- Application information
- Form validation

## 🔧 API Integration (Future Backend)

All API calls are currently using **placeholder functions** with mock data. To integrate with your Java + SQL backend:

1. Update functions in `src/lib/api/` files
2. Replace mock API calls with actual fetch/axios calls
3. Update the endpoint URLs to match your backend
4. Add proper error handling and authentication tokens

Example:
```typescript
// Current (Mock)
export async function getProducts(): Promise<Product[]> {
  return new Promise((resolve) => {
    setTimeout(() => resolve([...mockProducts]), 500);
  });
}

// Future (Real API)
export async function getProducts(): Promise<Product[]> {
  const response = await fetch('http://your-backend-url/api/products', {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
  return await response.json();
}
```

## 🎯 Key Features

### Responsive Design
- Mobile-first approach
- Sidebar collapses on mobile
- Touch-friendly interface
- Optimized for all screen sizes

### Modern UI/UX
- Smooth transitions and animations
- Loading states and skeletons
- Error handling with user feedback
- Professional color scheme
- Consistent spacing and typography

### Performance
- Client-side rendering with React hooks
- Optimized bundle size
- Lazy loading where appropriate
- Efficient state management

## 📝 Customization

### Colors
Modify `src/app/globals.css` to change the color scheme:
```css
:root {
  --primary: 221.2 83.2% 53.3%;
  --secondary: 210 40% 96.1%;
  /* ... */
}
```

### Branding
Update `src/components/layout/Sidebar.tsx` to change logo and app name.

## 🚀 Production Build

```bash
npm run build
npm start
```

## 📄 License

This project is proprietary and confidential.

## 👨‍💻 Development Notes

- All TypeScript types are defined in `src/types/index.ts`
- Mock data is stored in `src/lib/mock/`
- Reusable UI components follow shadcn/ui patterns
- All pages use the `DashboardLayout` wrapper for consistency
- Form validation is implemented on all input forms
- All monetary values are in MAD (Moroccan Dirham)

## 🤝 Contributing

This is a frontend-only implementation. Backend integration pending.

---

Built with ❤️ for Moroccan businesses
