import { apiClient } from './client';
import type { Property, PropertyStatus } from '../types';

interface PropertyFilters {
  status?: PropertyStatus;
  minRent?: number;
  maxRent?: number;
  layout?: string;
  area?: string;
}

interface UploadResponse {
  filename: string;
  url: string;
}

export const propertiesApi = {
  getAll: async (filters?: PropertyFilters): Promise<Property[]> => {
    const response = await apiClient.get('/properties', { params: filters });
    return response.data;
  },

  getById: async (id: string): Promise<Property> => {
    const response = await apiClient.get(`/properties/${id}`);
    return response.data;
  },

  create: async (data: Omit<Property, 'id' | 'createdAt' | 'updatedAt' | 'userId' | 'createdBy'>): Promise<Property> => {
    const response = await apiClient.post('/properties', data);
    return response.data;
  },

  update: async (id: string, data: Partial<Property>): Promise<Property> => {
    const response = await apiClient.patch(`/properties/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/properties/${id}`);
  },

  uploadImage: async (file: File): Promise<UploadResponse> => {
    const formData = new FormData();
    formData.append('image', file);
    const response = await apiClient.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};
