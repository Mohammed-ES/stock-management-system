import { User } from '@/types';
import { apiCall } from '@/lib/config';

// Authentication functions connected to FastAPI backend

export async function loginUser(email: string, password: string): Promise<User> {
  try {
    const response = await apiCall<{ user: User; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    
    // Sauvegarder le token
    if (response.token) {
      localStorage.setItem('authToken', response.token);
    }
    
    return response.user;
  } catch (error) {
    throw new Error('Invalid credentials');
  }
}

export async function logoutUser(): Promise<void> {
  localStorage.removeItem('authToken');
  // Optionnel: appeler le backend pour invalider le token
  // await apiCall('/api/auth/logout', { method: 'POST' });
}
  // TODO: Replace with actual API call
  // return await fetch('/api/auth/logout', { method: 'POST' });
  
  return new Promise((resolve) => {
    setTimeout(() => resolve(), 300);
  });
}

export async function getCurrentUser(): Promise<User | null> {
  // TODO: Replace with actual API call
  // return await fetch('/api/auth/me').then(res => res.json());
  
  return new Promise((resolve) => {
    setTimeout(() => {
      // Mock user session
      const mockUser: User = {
        id: '1',
        name: 'Admin',
        email: 'magasinier@stockmaster.ma',
        role: 'magasinier',
      };
      resolve(mockUser);
    }, 300);
  });
}

export async function updatePassword(oldPassword: string, newPassword: string): Promise<void> {
  // TODO: Replace with actual API call
  // return await fetch('/api/auth/password', {
  //   method: 'PUT',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ oldPassword, newPassword })
  // });
  
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (oldPassword === 'password123') {
        resolve();
      } else {
        reject(new Error('Incorrect old password'));
      }
    }, 500);
  });
}
