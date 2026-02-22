export enum UserRole {
  CUSTOMER = 'CUSTOMER',
  ADMIN = 'ADMIN',
  VENDOR = 'VENDOR',
}

export enum ProductCategory {
  FISH = 'FISH',
  CHICKEN = 'CHICKEN',
  MARINATED = 'MARINATED',
}

export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  PREPARING = 'PREPARING',
  OUT_FOR_DELIVERY = 'OUT_FOR_DELIVERY',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
}

export interface Address {
  street: string;
  city: string;
  zip: string;
  phone: string;
  locationUrl?: string;
  lat?: number;
  lng?: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  address?: Address;
  photoUrl?: string;
  vendorId?: string; // Optional: Only for vendors or associated users
}

export enum ProductStatus {
  IN_STOCK = 'IN_STOCK',
  LOW_STOCK = 'LOW_STOCK',
  OUT_OF_STOCK = 'OUT_OF_STOCK',
}

export interface Product {
  id: string;
  vendorId?: string;
  shopId?: string;
  name: string;
  description: string;
  price: number;
  category: ProductCategory;
  imageUrl: string;
  status: ProductStatus;
  isAvailable?: boolean; // Deprecated, kept for backward compatibility if needed
  unit: string; // e.g., '1kg', '500g'
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  vendorId?: string;
  customerId?: string; // Adding for PRD matching context
  customerName: string;
  items: CartItem[];
  totalAmount: number;
  status: OrderStatus;
  shippingAddress: Address;
  createdAt: number; // timestamp
  adminNote?: string;
  lastMessage?: ChatMessage;
  unreadCountAdmin?: number;
  unreadCountCustomer?: number;
}

export interface ChatMessage {
  id: string;
  orderId: string;
  senderId: string; // User ID or 'ADMIN'
  senderName: string;
  role: 'CUSTOMER' | 'ADMIN';
  text: string;
  timestamp: number;
}