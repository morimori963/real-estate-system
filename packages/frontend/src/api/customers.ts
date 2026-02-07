import { apiClient } from './client';
import type { Customer, Property } from '../types';

export const customersApi = {
  getAll: async (): Promise<Customer[]> => {
    const response = await apiClient.get('/customers');
    return response.data;
  },

  getById: async (id: string): Promise<Customer> => {
    const response = await apiClient.get(`/customers/${id}`);
    return response.data;
  },

  create: async (data: Omit<Customer, 'id' | 'createdAt' | 'updatedAt' | 'userId' | 'createdBy' | 'deals'>): Promise<Customer> => {
    const response = await apiClient.post('/customers', data);
    return response.data;
  },

  update: async (id: string, data: Partial<Customer>): Promise<Customer> => {
    const response = await apiClient.patch(`/customers/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/customers/${id}`);
  },

  getMatches: async (id: string): Promise<Property[]> => {
    const response = await apiClient.get(`/customers/${id}/matches`);
    return response.data;
  },
};
