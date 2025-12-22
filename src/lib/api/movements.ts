import { Movement, StockFlowData } from '@/types';
import { apiCall } from '@/lib/config';

// Movements API - Connected to FastAPI backend

export async function getMovements(): Promise<Movement[]> {
  return await apiCall<Movement[]>('/api/movements');
}

export async function getMovement(id: string): Promise<Movement | null> {
  return await apiCall<Movement>(`/api/movements/${id}`);
}

export async function createMovement(movement: Omit<Movement, 'id'>): Promise<Movement> {
  return await apiCall<Movement>('/api/movements', {
    method: 'POST',
    body: JSON.stringify(movement),
  });
}

export async function getStockFlowData(): Promise<StockFlowData[]> {
  return await apiCall<StockFlowData[]>('/api/movements/flow');
}

export async function getRecentMovements(limit: number = 10): Promise<Movement[]> {
  return await apiCall<Movement[]>(`/api/movements/recent?limit=${limit}`);
}
