
export enum UserRole {
  BUYER = 'buyer',
  SELLER = 'seller',
  ADMIN = 'admin',
}

export enum UserStatus {
  ACTIVE = 'active',
  BANNED = 'banned',
}

export interface User {
  id: number;
  fullName: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  avatar: string;
  bio: string;
  socialLinks: Record<string, string>;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
}

export enum ProductStatus {
  DRAFT = 'draft',
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export interface Product {
  id: number;
  sellerId: number;
  title: string;
  description: string;
  categoryId: number;
  tags: string[];
  price: number;
  thumbnail: string;
  screenshots: string[];
  demoUrl: string;
  fileUrl: string;
  status: ProductStatus;
  version: string;
  createdAt: string;
  updatedAt: string;
  avgRating: number;
  totalReviews: number;
}

export interface ProductVersion {
  id: number;
  productId: number;
  version: string;
  changelog: string;
  fileUrl: string;
  releaseDate: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
}

export enum OrderStatus {
  PAID = 'paid',
  REFUNDED = 'refunded',
  PENDING = 'pending',
}

export interface Order {
  id: number;
  buyerId: number;
  totalAmount: number;
  paymentMethod: string;
  transactionId: string;
  status: OrderStatus;
  createdAt: string;
  items: OrderItem[];
}

export interface OrderItem {
  id: number;
  orderId: number;
  productId: number;
  price: number;
  licenseKey: string;
}

export interface Download {
  id: number;
  userId: number;
  productId: number;
  downloadDate: string;
}

export interface Review {
  id: number;
  productId: number;
  userId: number;
  rating: number;
  review: string;
  createdAt: string;
}

export interface Message {
  id: number;
  senderId: number;
  receiverId: number;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface Wallet {
  id: number;
  sellerId: number;
  balance: number;
  lastUpdated: string;
}

export enum PayoutStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  DECLINED = 'declined',
}

export interface PayoutRequest {
  id: number;
  sellerId: number;
  amount: number;
  method: string;
  accountDetails: string;
  status: PayoutStatus;
  createdAt: string;
  processedAt?: string;
}

export interface Setting {
  id: number;
  key: string;
  value: string;
}

export enum TicketStatus {
  OPEN = 'open',
  CLOSED = 'closed',
}

export interface SupportTicket {
  id: number;
  userId: number;
  subject: string;
  message: string;
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
}
