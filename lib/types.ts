export interface User {
  id: number;
  name: string;
  email: string;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  products_count?: number;
}

export interface Product {
  id: number;
  name: string;
  sku: string;
  description?: string;
  price: number;
  stock: number;
  low_stock_alert: number;
  is_active: boolean;
  is_low_stock: boolean;
  category?: Category;
}

export interface StockMovement {
  id: number;
  product_id: number;
  type: 'in' | 'out' | 'adjust';
  quantity: number;
  stock_before: number;
  stock_after: number;
  note?: string;
  created_at: string;
  user?: User;
}

export interface DashboardStats {
  total_products: number;
  low_stock_count: number;
  total_stock_value: number;
  categories_count: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  current_page: number;
  last_page: number;
  total: number;
}
