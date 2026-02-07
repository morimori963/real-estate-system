import { apiClient } from './client';
import type { MonthlyReport, SalesPerformance, PropertyOccupancy } from '../types';

export const reportsApi = {
  getMonthly: async (year?: number, month?: number): Promise<MonthlyReport> => {
    const response = await apiClient.get('/reports/monthly', { params: { year, month } });
    return response.data;
  },

  getSalesPerformance: async (year?: number, month?: number): Promise<SalesPerformance> => {
    const response = await apiClient.get('/reports/sales-performance', { params: { year, month } });
    return response.data;
  },

  getPropertyOccupancy: async (): Promise<PropertyOccupancy> => {
    const response = await apiClient.get('/reports/property-occupancy');
    return response.data;
  },
};
