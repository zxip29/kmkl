import api from './api';
import { Stock } from '../types';

export const stockService = {
  getAll: async (params?: {
    search?: string;
    brand?: string;
    box_type?: string;
    low_stock?: boolean;
  }): Promise<Stock[]> => {
    const response = await api.get('/stocks', { params });
    return response.data;
  },

  getById: async (id: number): Promise<Stock> => {
    const response = await api.get(`/stocks/${id}`);
    return response.data;
  },

  create: async (formData: FormData): Promise<Stock> => {
    const response = await api.post('/stocks', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  update: async (id: number, formData: FormData): Promise<Stock> => {
    const response = await api.put(`/stocks/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/stocks/${id}`);
  },

  getBrands: async (): Promise<string[]> => {
    const response = await api.get('/stocks/brands');
    return response.data;
  },
};
