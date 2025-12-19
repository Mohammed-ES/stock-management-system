import { Category } from '@/types';
import { mockCategories } from '@/lib/mock/categories';

// Placeholder API functions - will be replaced with actual backend calls

export async function getCategories(): Promise<Category[]> {
  // TODO: Replace with actual API call
  // return await fetch('/api/categories').then(res => res.json());
  
  return new Promise((resolve) => {
    setTimeout(() => resolve([...mockCategories]), 300);
  });
}

export async function getCategory(id: string): Promise<Category | null> {
  // TODO: Replace with actual API call
  // return await fetch(`/api/categories/${id}`).then(res => res.json());
  
  return new Promise((resolve) => {
    setTimeout(() => {
      const category = mockCategories.find(c => c.id === id);
      resolve(category || null);
    }, 200);
  });
}

export async function createCategory(category: Omit<Category, 'id' | 'createdAt'>): Promise<Category> {
  // TODO: Replace with actual API call
  // return await fetch('/api/categories', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(category)
  // }).then(res => res.json());
  
  return new Promise((resolve) => {
    setTimeout(() => {
      const newCategory: Category = {
        ...category,
        id: Math.random().toString(36).substr(2, 9),
        createdAt: new Date(),
      };
      mockCategories.push(newCategory);
      resolve(newCategory);
    }, 400);
  });
}

export async function updateCategory(id: string, updates: Partial<Category>): Promise<Category> {
  // TODO: Replace with actual API call
  // return await fetch(`/api/categories/${id}`, {
  //   method: 'PUT',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(updates)
  // }).then(res => res.json());
  
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const index = mockCategories.findIndex(c => c.id === id);
      if (index === -1) {
        reject(new Error('Category not found'));
        return;
      }
      mockCategories[index] = {
        ...mockCategories[index],
        ...updates,
      };
      resolve(mockCategories[index]);
    }, 400);
  });
}

export async function deleteCategory(id: string): Promise<void> {
  // TODO: Replace with actual API call
  // return await fetch(`/api/categories/${id}`, { method: 'DELETE' });
  
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const index = mockCategories.findIndex(c => c.id === id);
      if (index === -1) {
        reject(new Error('Category not found'));
        return;
      }
      mockCategories.splice(index, 1);
      resolve();
    }, 400);
  });
}
