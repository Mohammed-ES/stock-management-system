import { Movement, StockFlowData } from '@/types';
import { mockMovements, mockStockFlowData } from '@/lib/mock/movements';

// Placeholder API functions - will be replaced with actual backend calls

export async function getMovements(): Promise<Movement[]> {
  // TODO: Replace with actual API call
  // return await fetch('/api/movements').then(res => res.json());
  
  return new Promise((resolve) => {
    setTimeout(() => resolve([...mockMovements]), 400);
  });
}

export async function getMovement(id: string): Promise<Movement | null> {
  // TODO: Replace with actual API call
  // return await fetch(`/api/movements/${id}`).then(res => res.json());
  
  return new Promise((resolve) => {
    setTimeout(() => {
      const movement = mockMovements.find(m => m.id === id);
      resolve(movement || null);
    }, 200);
  });
}

export async function createMovement(movement: Omit<Movement, 'id'>): Promise<Movement> {
  // TODO: Replace with actual API call
  // return await fetch('/api/movements', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(movement)
  // }).then(res => res.json());
  
  return new Promise((resolve) => {
    setTimeout(() => {
      const newMovement: Movement = {
        ...movement,
        id: Math.random().toString(36).substr(2, 9),
      };
      mockMovements.unshift(newMovement);
      resolve(newMovement);
    }, 500);
  });
}

export async function getStockFlowData(): Promise<StockFlowData[]> {
  // TODO: Replace with actual API call
  // return await fetch('/api/movements/flow').then(res => res.json());
  
  return new Promise((resolve) => {
    setTimeout(() => resolve([...mockStockFlowData]), 300);
  });
}

export async function getRecentMovements(limit: number = 10): Promise<Movement[]> {
  // TODO: Replace with actual API call
  // return await fetch(`/api/movements/recent?limit=${limit}`).then(res => res.json());
  
  return new Promise((resolve) => {
    setTimeout(() => {
      const sorted = [...mockMovements].sort((a, b) => b.date.getTime() - a.date.getTime());
      resolve(sorted.slice(0, limit));
    }, 300);
  });
}
