import api from './api';
import { Order } from '../types';

interface OrderItemInput {
  stock_id: number;
  quantity: number;
}

interface CreateOrderInput {
  customer_name: string;
  address: string;
  phone_number: string;
  items: OrderItemInput[];
}

export const orderService = {
  getAll: async (params?: {
    start_date?: string;
    end_date?: string;
  }): Promise<Order[]> => {
    const response = await api.get('/orders', { params });
    return response.data;
  },

  getById: async (id: number): Promise<Order> => {
    const response = await api.get(`/orders/${id}`);
    return response.data;
  },

  create: async (orderData: CreateOrderInput): Promise<Order> => {
    const response = await api.post('/orders', orderData);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/orders/${id}`);
  },
};
