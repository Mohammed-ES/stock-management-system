export interface User {
  id: string;
  name: string;
  email: string;
  role: 'magasinier';
}

export interface Product {
  id: string | number;
  name: string;
  category?: string;
  categoryId?: number;
  categoryName?: string;
  quantity: number;
  supplier: string;
  unitPrice: number;
  createdAt: Date | string;
  updatedAt?: Date | string;
}

export interface Category {
  id: string | number;
  name: string;
  description?: string;
  createdAt: Date | string;
}

export interface Movement {
  id: string | number;
  productId: string | number;
  productName: string;
  quantity: number;
  type: 'IN' | 'OUT' | 'entry' | 'exit';
  date: Date | string;
  notes?: string;
  createdBy?: number;
  userName?: string;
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
