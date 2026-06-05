export type ConditionType = 'new' | 'like_new' | 'good' | 'usable';

export interface Seller {
  uid?: string;
  name: string;
  avatar: string;
  email: string;
  rating: number;
  reviewsCount: number;
  isOnline: boolean;
}

export interface Review {
  id: string;
  reviewer: string;
  avatar: string;
  rating: number;
  date: string;
  comment: string;
}

export interface Product {
  id: string;
  title: string;
  category: string;
  price: number;
  condition: ConditionType;
  description: string;
  location: string;
  images: string[];
  seller: Seller;
  sellerId?: string;
  buyerId?: string;
  views: number;
  likes: number;
  time: string;
  status: 'available' | 'reserved' | 'completed';
  isFavorite?: boolean;
  createdAt?: any;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'seller';
  senderId?: string;
  text: string;
  time: string;
  createdAt?: any;
}

export interface ChatThread {
  id: string;
  product: Product;
  seller: Seller;
  buyerId?: string;
  buyerName?: string;
  buyerAvatar?: string;
  messages: ChatMessage[];
  lastMessageTime: string;
  unreadCount: number;
  updatedAt?: any;
}

export interface UserProfile {
  uid: string;
  name: string;
  avatar: string;
  email: string;
  role: 'admin' | 'student' | 'pending';
  studentId: string;
  rating: number;
  reviewsCount: number;
  listingsCount: number;
  soldCount: number;
  favoritesCount: number;
  carbonSavedKg: number; // For the carbon saving report
  waterSavedL: number; // Water saved in liters
  wasteDivertedKg: number; // Waste diverted in kg
  createdAt?: string;
  updatedAt?: string;
}
