import { User } from '@/types';

// Placeholder authentication functions - will be replaced with actual backend calls

export async function loginUser(email: string, password: string): Promise<User> {
  // TODO: Replace with actual API call to backend
  // return await fetch('/api/auth/login', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ email, password })
  // }).then(res => res.json());
  
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // Mock validation
      if (email === 'magasinier@stockmaster.ma' && password === 'password123') {
        resolve({
          id: '1',
          name: 'Mohammed Admin',
          email: 'magasinier@stockmaster.ma',
          role: 'magasinier',
        });
      } else {
        reject(new Error('Invalid credentials'));
      }
    }, 800);
  });
}

export async function logoutUser(): Promise<void> {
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
        name: 'Mohammed Admin',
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
