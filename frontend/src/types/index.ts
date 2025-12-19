export interface User {
  id: string;
  name: string;
  email: string;
  role: 'magasinier';
}

export interface Product {
  id: string;
  name: string;
  category: string;
  quantity: number;
  supplier: string;
  unitPrice: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  createdAt: Date;
}

export interface Movement {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  type: 'entry' | 'exit';
  date: Date;
  notes?: string;
}

export interface DashboardStats {
  totalProducts: number;
  totalCategories: number;
  lowStockAlerts: number;
}

export interface StockFlowData {
  month: string;
  entries: number;
  exits: number;
}
