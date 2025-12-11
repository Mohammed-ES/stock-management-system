import { Product } from '@/types';
import { mockProducts } from '@/lib/mock/products';

// Placeholder API functions - will be replaced with actual backend calls

export async function getProducts(): Promise<Product[]> {
  // TODO: Replace with actual API call to backend
  // return await fetch('/api/products').then(res => res.json());
  
  return new Promise((resolve) => {
    setTimeout(() => resolve([...mockProducts]), 500);
  });
}

export async function getProduct(id: string): Promise<Product | null> {
  // TODO: Replace with actual API call
  // return await fetch(`/api/products/${id}`).then(res => res.json());
  
  return new Promise((resolve) => {
    setTimeout(() => {
      const product = mockProducts.find(p => p.id === id);
      resolve(product || null);
    }, 300);
  });
}

export async function createProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
  // TODO: Replace with actual API call
  // return await fetch('/api/products', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(product)
  // }).then(res => res.json());
  
  return new Promise((resolve) => {
    setTimeout(() => {
      const newProduct: Product = {
        ...product,
        id: Math.random().toString(36).substr(2, 9),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      mockProducts.push(newProduct);
      resolve(newProduct);
    }, 500);
  });
}

export async function updateProduct(id: string, updates: Partial<Product>): Promise<Product> {
  // TODO: Replace with actual API call
  // return await fetch(`/api/products/${id}`, {
  //   method: 'PUT',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(updates)
  // }).then(res => res.json());
  
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const index = mockProducts.findIndex(p => p.id === id);
      if (index === -1) {
        reject(new Error('Product not found'));
        return;
      }
      mockProducts[index] = {
        ...mockProducts[index],
        ...updates,
        updatedAt: new Date(),
      };
      resolve(mockProducts[index]);
    }, 500);
  });
}

export async function deleteProduct(id: string): Promise<void> {
  // TODO: Replace with actual API call
  // return await fetch(`/api/products/${id}`, { method: 'DELETE' });
  
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const index = mockProducts.findIndex(p => p.id === id);
      if (index === -1) {
        reject(new Error('Product not found'));
        return;
      }
      mockProducts.splice(index, 1);
      resolve();
    }, 500);
  });
}

export async function searchProducts(query: string): Promise<Product[]> {
  // TODO: Replace with actual API call
  // return await fetch(`/api/products/search?q=${query}`).then(res => res.json());
  
  return new Promise((resolve) => {
    setTimeout(() => {
      const filtered = mockProducts.filter(p =>
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.category.toLowerCase().includes(query.toLowerCase()) ||
        p.supplier.toLowerCase().includes(query.toLowerCase())
      );
      resolve(filtered);
    }, 300);
  });
}
