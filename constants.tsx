
import React from 'react';
import { User, UserRole, UserStatus, Product, ProductStatus, Category, Review, Order, OrderStatus, PayoutRequest, PayoutStatus } from './types';

export const USERS: User[] = [
  { id: 1, fullName: 'Admin User', email: 'admin@codecove.com', passwordHash: 'hashed', role: UserRole.ADMIN, avatar: 'https://picsum.photos/seed/admin/100/100', bio: 'Super administrator of CodeCove.', socialLinks: { github: 'admin' }, status: UserStatus.ACTIVE, createdAt: '2023-01-01T10:00:00Z', updatedAt: '2023-01-01T10:00:00Z' },
  { id: 2, fullName: 'Alice Developer', email: 'alice@seller.com', passwordHash: 'hashed', role: UserRole.SELLER, avatar: 'https://picsum.photos/seed/alice/100/100', bio: 'Full-stack developer specializing in React and Node.js. Creator of amazing web applications.', socialLinks: { github: 'alice-dev', twitter: 'alicetwt' }, status: UserStatus.ACTIVE, createdAt: '2023-02-15T11:00:00Z', updatedAt: '2023-02-15T11:00:00Z' },
  { id: 3, fullName: 'Bob Buyer', email: 'bob@buyer.com', passwordHash: 'hashed', role: UserRole.BUYER, avatar: 'https://picsum.photos/seed/bob/100/100', bio: 'Tech enthusiast looking for great software.', socialLinks: {}, status: UserStatus.ACTIVE, createdAt: '2023-03-20T12:00:00Z', updatedAt: '2023-03-20T12:00:00Z' },
  { id: 4, fullName: 'Charlie Coder', email: 'charlie@seller.com', passwordHash: 'hashed', role: UserRole.SELLER, avatar: 'https://picsum.photos/seed/charlie/100/100', bio: 'Mobile app developer with a passion for clean UI/UX.', socialLinks: { github: 'charlie-codes' }, status: UserStatus.ACTIVE, createdAt: '2023-04-10T14:00:00Z', updatedAt: '2023-04-10T14:00:00Z' },
];

export const CATEGORIES: Category[] = [
  { id: 1, name: 'Web Templates', slug: 'web-templates' },
  { id: 2, name: 'Mobile Apps', slug: 'mobile-apps' },
  { id: 3, name: 'Scripts & Plugins', slug: 'scripts-plugins' },
  { id: 4, name: 'Desktop Apps', slug: 'desktop-apps' },
];

export const PRODUCTS: Product[] = [
  { id: 1, sellerId: 2, title: 'Profolio - React Portfolio Template', description: 'A stunning and responsive portfolio template built with React, Next.js, and Tailwind CSS. Perfect for developers, designers, and creators.', categoryId: 1, tags: ['react', 'portfolio', 'nextjs'], price: 29.99, thumbnail: 'https://picsum.photos/seed/product1/500/300', screenshots: ['https://picsum.photos/seed/prod1-ss1/800/600', 'https://picsum.photos/seed/prod1-ss2/800/600'], demoUrl: '#', fileUrl: '#', status: ProductStatus.APPROVED, version: '1.2.0', createdAt: '2023-05-01T09:00:00Z', updatedAt: '2023-05-10T10:00:00Z', avgRating: 4.8, totalReviews: 120 },
  { id: 2, sellerId: 4, title: 'SwiftTask - iOS To-Do App', description: 'A native iOS to-do list application with iCloud sync, reminders, and a beautiful, intuitive interface. Written in Swift.', categoryId: 2, tags: ['ios', 'swift', 'productivity'], price: 9.99, thumbnail: 'https://picsum.photos/seed/product2/500/300', screenshots: ['https://picsum.photos/seed/prod2-ss1/800/600'], demoUrl: '#', fileUrl: '#', status: ProductStatus.APPROVED, version: '2.1.0', createdAt: '2023-06-15T14:00:00Z', updatedAt: '2023-06-20T16:00:00Z', avgRating: 4.5, totalReviews: 85 },
  { id: 3, sellerId: 2, title: 'DataGrid Pro - Advanced Table Plugin', description: 'A powerful jQuery plugin for creating interactive data grids with sorting, filtering, and pagination.', categoryId: 3, tags: ['jquery', 'plugin', 'data'], price: 19.00, thumbnail: 'https://picsum.photos/seed/product3/500/300', screenshots: [], demoUrl: '#', fileUrl: '#', status: ProductStatus.APPROVED, version: '3.0.1', createdAt: '2023-07-02T11:00:00Z', updatedAt: '2023-07-05T12:00:00Z', avgRating: 4.9, totalReviews: 250 },
  { id: 4, sellerId: 4, title: 'PhotoOrga - Desktop Photo Organizer', description: 'A cross-platform desktop application built with Electron to organize your photo library with AI-powered tagging.', categoryId: 4, tags: ['desktop', 'electron', 'photo'], price: 49.50, thumbnail: 'https://picsum.photos/seed/product4/500/300', screenshots: [], demoUrl: '#', fileUrl: '#', status: ProductStatus.PENDING, version: '1.0.0', createdAt: '2023-08-01T18:00:00Z', updatedAt: '2023-08-01T18:00:00Z', avgRating: 0, totalReviews: 0 },
  { id: 5, sellerId: 2, title: 'E-Shop Kit - WooCommerce Theme', description: 'A modern and clean theme for WooCommerce with dozens of customization options.', categoryId: 1, tags: ['woocommerce', 'wordpress', 'ecommerce'], price: 59.00, thumbnail: 'https://picsum.photos/seed/product5/500/300', screenshots: [], demoUrl: '#', fileUrl: '#', status: ProductStatus.APPROVED, version: '1.5.0', createdAt: '2023-08-11T12:00:00Z', updatedAt: '2023-08-15T14:00:00Z', avgRating: 4.7, totalReviews: 95 },
];

export const REVIEWS: Review[] = [
  { id: 1, productId: 1, userId: 3, rating: 5, review: 'Absolutely fantastic template! Saved me weeks of work. Highly recommended.', createdAt: '2023-05-15T10:00:00Z' },
  { id: 2, productId: 1, userId: 4, rating: 4, review: 'Great design and clean code. A few more color options would be nice, but overall it\'s excellent.', createdAt: '2023-05-18T14:00:00Z' },
  { id: 3, productId: 2, userId: 3, rating: 5, review: 'This is the best to-do app I have ever used. Simple, fast, and reliable.', createdAt: '2023-06-25T11:00:00Z' },
  { id: 4, productId: 3, userId: 3, rating: 5, review: 'Incredibly powerful and easy to integrate. The documentation is top-notch.', createdAt: '2023-07-10T09:00:00Z' },
];

export const ORDERS: Order[] = [
    { id: 1, buyerId: 3, totalAmount: 29.99, paymentMethod: 'Stripe', transactionId: 'pi_123abc', status: OrderStatus.PAID, createdAt: '2023-05-14T09:00:00Z', items: [{ id: 1, orderId: 1, productId: 1, price: 29.99, licenseKey: 'CODECOVE-PROD1-XYZ-123' }] },
    { id: 2, buyerId: 3, totalAmount: 28.99, paymentMethod: 'PayPal', transactionId: 'paypal_456def', status: OrderStatus.PAID, createdAt: '2023-06-24T10:00:00Z', items: [{ id: 2, orderId: 2, productId: 2, price: 9.99, licenseKey: 'CODECOVE-PROD2-ABC-456' }, { id: 3, orderId: 2, productId: 3, price: 19.00, licenseKey: 'CODECOVE-PROD3-DEF-789' }] },
];

export const PAYOUT_REQUESTS: PayoutRequest[] = [
    { id: 1, sellerId: 2, amount: 550.75, method: 'PayPal', accountDetails: 'alice@seller.com', status: PayoutStatus.PENDING, createdAt: '2023-08-20T10:00:00Z'},
    { id: 2, sellerId: 4, amount: 230.50, method: 'Bank Transfer', accountDetails: 'DE123456789', status: PayoutStatus.APPROVED, createdAt: '2023-08-15T11:00:00Z', processedAt: '2023-08-16T14:00:00Z' },
];
