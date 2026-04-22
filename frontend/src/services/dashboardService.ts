import api from './api';
import { DashboardStats, ProfitAnalytics, StockAnalytics } from '../types';

export const dashboardService = {
  getStats: async (): Promise<DashboardStats> => {
    const response = await api.get('/dashboard/stats');
    return response.data;
  },

  getProfitAnalytics: async (period: 'daily' | 'weekly' | 'monthly' | 'yearly' = 'monthly'): Promise<ProfitAnalytics[]> => {
    const response = await api.get('/dashboard/profit', { params: { period } });
    return response.data;
  },

  getStockAnalytics: async (): Promise<StockAnalytics> => {
    const response = await api.get('/dashboard/stock');
    return response.data;
  },
};
