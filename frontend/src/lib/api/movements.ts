import { Movement, StockFlowData } from '@/types';
import { apiCall } from '@/lib/config';

// Placeholder API functions - will be replaced with actual backend calls

export async function getMovements(): Promise<Movement[]> {
  return await apiCall('/api/movements');
}

export async function getMovement(id: string): Promise<Movement | null> {
  try {
    return await apiCall(`/api/movements/${id}`);
  } catch (error) {
    return null;
  }
}

export async function createMovement(movement: Omit<Movement, 'id'>): Promise<Movement> {
  return await apiCall('/api/movements', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(movement)
  });
}

export async function getStockFlowData(): Promise<any> {
  return await apiCall('/api/movements/flow');
}

export async function getRecentMovements(limit: number = 10): Promise<Movement[]> {
  return await apiCall(`/api/movements/recent?limit=${limit}`);
}
