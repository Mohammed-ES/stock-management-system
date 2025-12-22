import { Product } from '@/types';
import { apiCall } from '@/lib/config';

// Products API - Connected to FastAPI backend

export async function getProducts(): Promise<Product[]> {
  return await apiCall<Product[]>('/api/products');
}

export async function getProduct(id: string): Promise<Product | null> {
  return await apiCall<Product>(`/api/products/${id}`);
}

export async function createProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
  return await apiCall<Product>('/api/products', {
    method: 'POST',
    body: JSON.stringify(product),
  });
}

export async function updateProduct(id: string, updates: Partial<Product>): Promise<Product> {
  return await apiCall<Product>(`/api/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
}

export async function deleteProduct(id: string): Promise<void> {
  await apiCall<void>(`/api/products/${id}`, {
    method: 'DELETE',
  });
}

export async function searchProducts(query: string): Promise<Product[]> {
  return await apiCall<Product[]>(`/api/products/search?q=${encodeURIComponent(query)}`);
}
