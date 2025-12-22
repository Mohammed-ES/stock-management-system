import { User } from '@/types';
import { API_BASE_URL, apiCall } from '@/lib/config';

// Authentication functions - FastAPI backend with form-urlencoded

export async function loginUser(email: string, password: string): Promise<User> {
  // Login avec FastAPI (format form-urlencoded)
  const formData = new URLSearchParams();
  formData.append('username', email);
  formData.append('password', password);

  const loginResponse = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: formData,
  });

  if (!loginResponse.ok) {
    const errorData = await loginResponse.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Invalid email or password. Please try again.');
  }

  const { access_token } = await loginResponse.json();
  
  // Sauvegarder le token
  if (typeof window !== 'undefined') {
    localStorage.setItem('authToken', access_token);
  }

  // Récupérer les infos utilisateur avec transformation automatique
  const userResponse = await fetch(`${API_BASE_URL}/api/users/me`, {
    headers: {
      'Authorization': `Bearer ${access_token}`,
    },
  });

  if (!userResponse.ok) {
    throw new Error('Authentication failed. Please try again.');
  }

  const userData = await userResponse.json();
  
  // Transformer les clés snake_case en camelCase
  return {
    id: userData.id,
    name: userData.name,
    email: userData.email,
    role: userData.role,
  };
}

export async function logoutUser(): Promise<void> {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('authToken');
  }
}

export async function getCurrentUser(): Promise<User | null> {
  if (typeof window === 'undefined') return null;
  
  const token = localStorage.getItem('authToken');
  if (!token) return null;

  try {
    const response = await fetch(`${API_BASE_URL}/api/users/me`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        localStorage.removeItem('authToken');
      }
      return null;
    }

    const userData = await response.json();
    
    // Transformer les données
    return {
      id: String(userData.id),
      name: userData.name,
      email: userData.email,
      role: userData.role,
    };
  } catch (error) {
    console.error('Session expired. Please login again.');
    localStorage.removeItem('authToken');
    return null;
  }
}

export async function updatePassword(oldPassword: string, newPassword: string): Promise<void> {
  await apiCall('/api/users/me/password', {
    method: 'PUT',
    body: JSON.stringify({ 
      old_password: oldPassword, 
      new_password: newPassword 
    }),
  });
}

export async function updateProfile(name: string, email: string): Promise<User> {
  const userData = await apiCall<any>('/api/users/me', {
    method: 'PUT',
    body: JSON.stringify({ name, email }),
  });
  
  // Transformer en User
  return {
    id: String(userData.id),
    name: userData.name,
    email: userData.email,
    role: userData.role,
  };
}
