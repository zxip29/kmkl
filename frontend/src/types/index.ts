export interface User {
  id: number;
  username: string;
  role: string;
}

export interface Stock {
  id: number;
  image_url: string | null;
  character_name: string;
  brand: string;
  box_type: string;
  box_condition: string;
  stock_count: number;
  buying_price: number;
  selling_price: number;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  stock_id: number;
  quantity: number;
  unit_buying_price: number;
  unit_selling_price: number;
  subtotal: number;
  profit: number;
  character_name: string;
  brand: string;
  box_type: string;
  image_url: string | null;
}

export interface Order {
  id: number;
  customer_name: string;
  address: string;
  phone_number: string;
  total_price: number;
  total_cost: number;
  profit: number;
  order_date: string;
  created_at: string;
  items?: OrderItem[];
  item_count?: number;
}

export interface DashboardStats {
  totalStockItems: number;
  totalStockTypes: number;
  totalOrders: number;
  totalProfit: number;
  lowStockItems: Stock[];
  recentOrders: Array<{
    id: number;
    customer_name: string;
    total_price: number;
    order_date: string;
    item_count: number;
  }>;
}

export interface ProfitAnalytics {
  period: string;
  order_count: number;
  total_revenue: number;
  total_cost: number;
  total_profit: number;
}

export interface StockAnalytics {
  byBrand: Array<{
    brand: string;
    count: number;
    total_items: number;
    total_investment: number;
    potential_revenue: number;
  }>;
  byBoxType: Array<{
    box_type: string;
    count: number;
    total_items: number;
  }>;
}
