import { Category } from '@/types';
import { apiCall } from '@/lib/config';

// Categories API - Connected to FastAPI backend

export async function getCategories(): Promise<Category[]> {
  return await apiCall<Category[]>('/api/categories');
}

export async function getCategory(id: string): Promise<Category | null> {
  return await apiCall<Category>(`/api/categories/${id}`);
}

export async function createCategory(category: Omit<Category, 'id' | 'createdAt'>): Promise<Category> {
  return await apiCall<Category>('/api/categories', {
    method: 'POST',
    body: JSON.stringify(category),
  });
}

export async function updateCategory(id: string, updates: Partial<Category>): Promise<Category> {
  return await apiCall<Category>(`/api/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
}

export async function deleteCategory(id: string): Promise<void> {
  await apiCall<void>(`/api/categories/${id}`, {
    method: 'DELETE',
  });
}
