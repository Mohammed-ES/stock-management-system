// Configuration de l'API Backend
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
export const APP_NAME = 'StockMaster Pro';
export const APP_DOMAIN = 'stockmaster.app';

// Transformer camelCase vers snake_case
function toSnakeCase(str: string): string {
  return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
}

// Transformer récursivement les objets camelCase vers snake_case
function transformKeysToSnake(obj: any): any {
  if (obj === null || obj === undefined) return obj;
  
  if (Array.isArray(obj)) {
    return obj.map(item => transformKeysToSnake(item));
  }
  
  if (typeof obj === 'object' && obj.constructor === Object) {
    const transformed: any = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        const snakeKey = toSnakeCase(key);
        transformed[snakeKey] = transformKeysToSnake(obj[key]);
      }
    }
    return transformed;
  }
  
  return obj;
}

// Transformer snake_case vers camelCase
function toCamelCase(str: string): string {
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
}

// Transformer récursivement les objets snake_case vers camelCase
function transformKeys(obj: any): any {
  if (obj === null || obj === undefined) return obj;
  
  if (Array.isArray(obj)) {
    return obj.map(item => transformKeys(item));
  }
  
  if (typeof obj === 'object' && obj.constructor === Object) {
    const transformed: any = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        const camelKey = toCamelCase(key);
        transformed[camelKey] = transformKeys(obj[key]);
      }
    }
    return transformed;
  }
  
  return obj;
}

// Helper pour les appels API
export async function apiCall<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  // Vérifier si on est côté client (localStorage existe seulement dans le navigateur)
  const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
  
  // Transformer le body de camelCase vers snake_case pour les requêtes POST/PUT
  let transformedBody = options?.body;
  if (options?.body && typeof options.body === 'string') {
    try {
      const parsed = JSON.parse(options.body);
      const snakeCaseData = transformKeysToSnake(parsed);
      transformedBody = JSON.stringify(snakeCaseData);
    } catch (e) {
      // Si ce n'est pas du JSON, on garde tel quel
      transformedBody = options.body;
    }
  }
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options?.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    body: transformedBody,
    headers,
  });

  if (!response.ok) {
    // Si 401, rediriger vers login
    if (response.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('authToken');
      window.location.href = '/login';
      throw new Error('Your session has expired. Please login again.');
    }
    
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail || error.message || `Request failed with status ${response.status}`);
  }

  // Si la réponse est 204 No Content, retourner null (pas de body)
  if (response.status === 204) {
    return null;
  }

  const data = await response.json();
  return transformKeys(data);
}
