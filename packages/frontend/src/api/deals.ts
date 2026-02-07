import { apiClient } from './client';
import type { Deal, DealStatus } from '../types';

interface DealFilters {
  status?: DealStatus;
  propertyId?: string;
  customerId?: string;
}

export const dealsApi = {
  getAll: async (filters?: DealFilters): Promise<Deal[]> => {
    const response = await apiClient.get('/deals', { params: filters });
    return response.data;
  },

  getById: async (id: string): Promise<Deal> => {
    const response = await apiClient.get(`/deals/${id}`);
    return response.data;
  },

  create: async (data: { propertyId: string; customerId: string; status?: DealStatus; viewingDate?: string; notes?: string }): Promise<Deal> => {
    const response = await apiClient.post('/deals', data);
    return response.data;
  },

  update: async (id: string, data: Partial<{ status: DealStatus; viewingDate: string; notes: string }>): Promise<Deal> => {
    const response = await apiClient.patch(`/deals/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/deals/${id}`);
  },
};
