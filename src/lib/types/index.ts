// Roles de usuario
export type UserRole = "client" | "admin";

// Estados de un pedido
export type OrderStatus = 
  | "pending_payment"
  | "paid"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

// Estados de pago
export type PaymentStatus = "pending" | "approved" | "rejected" | "refunded";

// Estados de suscripción
export type SubscriptionStatus = "active" | "expired" | "renewed";

// Producto
export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  images: string[];
  price: number;
  promotionalPrice?: number;
  sku: string;
  stock: number;
  isActive: boolean;
  allowsCustomization: boolean;
  customizationOptions?: {
    hasName: boolean;
    hasNumber: boolean;
    hasColors: boolean;
    maxTextLength?: number;
  };
  planDuration?: number; // 1, 2, 3, 6, 8, 12 meses (opcional para no romper productos viejos)
  createdAt: Date;
  updatedAt: Date;
}

// Ítem en el carrito / detalle de pedido
export interface CartItem {
  productId: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
  image: string;
  customization?: {
    name?: string;
    number?: string;
    colors?: string;
    text?: string;
  };
}

// Pedido (Order)
export interface Order {
  id: string;
  userId: string;
  guestEmail?: string;
  items: CartItem[];
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  currency: "COP";
  shippingAddress: {
    fullName: string;
    phone: string;
    department: string;
    city: string;
    address: string;
    addressDetail?: string;
  };
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: string;
  paymentReference?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Suscripción (Subscription) - para el semáforo de renovaciones
export interface Subscription {
  id: string;
  productId: string;
  productName: string;
  clientPhone: string;
  clientName: string;
  startDate: Date;
  endDate: Date;
  planDuration: number; // 1, 2, 3, 6, 8, 12 meses
  status: SubscriptionStatus;
  reminder1Week: boolean;
  reminder2Days: boolean;
  reminder1Day: boolean;
  orderId?: string;
  renewedFrom?: string;
  createdAt: Date;
  updatedAt?: Date;
}

// Usuario
export interface User {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  phone?: string;
  createdAt: Date;
}
