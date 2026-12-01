export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  price: number;
  promotionalPrice?: number;
  stock: number;
  sku: string;
  images: string[];
  planDuration?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  items: OrderItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
  status: OrderStatus;
  paymentMethod: 'whatsapp' | 'transfer' | 'cash';
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export type OrderStatus = 
  | 'pending_payment'
  | 'paid'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface Subscription {
  id: string;
  customerId: string;
  customerPhone: string;
  customerName: string;
  productId: string;
  productName: string;
  startDate: string;
  endDate: string;
  status: 'active' | 'expired' | 'cancelled';
  reminder1Week: boolean;
  reminder2Days: boolean;
  reminder1Day: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminStats {
  totalProducts: number;
  totalOrders: number;
  totalCustomers: number;
  activeSubscriptions: number;
  revenue: number;
  pendingOrders: number;
}
