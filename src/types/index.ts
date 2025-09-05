// Core data models for ShipChain application

export interface Shipper {
  shipperId: string;
  walletAddress: string;
  deliveryHistory: Delivery[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Courier {
  courierId: string;
  walletAddress: string;
  rating: number;
  availabilityStatus: 'available' | 'busy' | 'offline';
  deliveryHistory: Delivery[];
  onchainCredentials: OnchainCredential[];
  location?: {
    lat: number;
    lng: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface OnchainCredential {
  credentialId: string;
  type: 'verification' | 'certification' | 'badge';
  issuer: string;
  tokenId?: string;
  contractAddress?: string;
  issuedAt: Date;
}

export interface Delivery {
  deliveryId: string;
  shipperId: string;
  courierId?: string;
  pickupLocation: Location;
  dropoffLocation: Location;
  packageDetails: PackageDetails;
  status: DeliveryStatus;
  paymentAmount: string;
  paymentToken: 'USDC' | 'SHIP' | 'ETH';
  deliveryProof?: DeliveryProof;
  escrowContractAddress?: string;
  estimatedDeliveryTime?: Date;
  actualDeliveryTime?: Date;
  createdAt: Date;
  completedAt?: Date;
  specialInstructions?: string;
}

export interface Location {
  address: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  contactInfo?: {
    name: string;
    phone: string;
  };
}

export interface PackageDetails {
  description: string;
  size: 'small' | 'medium' | 'large';
  weight?: number;
  fragile: boolean;
  value?: string;
  dimensions?: {
    length: number;
    width: number;
    height: number;
  };
}

export type DeliveryStatus = 
  | 'pending'
  | 'matched'
  | 'accepted'
  | 'picked_up'
  | 'in_transit'
  | 'delivered'
  | 'cancelled'
  | 'disputed';

export interface DeliveryProof {
  type: 'photo' | 'signature' | 'qr_code' | 'gps';
  ipfsHash: string;
  timestamp: Date;
  location?: {
    lat: number;
    lng: number;
  };
  metadata?: Record<string, any>;
}

export interface Token {
  tokenId: string;
  symbol: string;
  name: string;
  contractAddress: string;
  decimals: number;
  chainId: number;
}

export interface EscrowContract {
  contractAddress: string;
  deliveryId: string;
  shipper: string;
  courier: string;
  amount: string;
  token: string;
  status: 'created' | 'funded' | 'released' | 'refunded';
  createdAt: Date;
  releasedAt?: Date;
}

export interface ShipTokenReward {
  rewardId: string;
  recipientAddress: string;
  amount: string;
  reason: 'delivery_completion' | 'high_rating' | 'referral' | 'bonus';
  deliveryId?: string;
  transactionHash?: string;
  createdAt: Date;
  claimedAt?: Date;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

// Form types
export interface CreateDeliveryForm {
  pickupAddress: string;
  dropoffAddress: string;
  packageDescription: string;
  packageSize: 'small' | 'medium' | 'large';
  urgency: 'standard' | 'urgent' | 'express';
  paymentAmount: string;
  paymentToken: 'USDC' | 'SHIP';
  specialInstructions: string;
  fragile: boolean;
  estimatedValue: string;
}

export interface CourierProfile {
  name: string;
  bio: string;
  vehicleType: 'bike' | 'car' | 'motorcycle' | 'van';
  serviceRadius: number; // in kilometers
  specialties: string[];
  availability: {
    monday: { start: string; end: string; available: boolean };
    tuesday: { start: string; end: string; available: boolean };
    wednesday: { start: string; end: string; available: boolean };
    thursday: { start: string; end: string; available: boolean };
    friday: { start: string; end: string; available: boolean };
    saturday: { start: string; end: string; available: boolean };
    sunday: { start: string; end: string; available: boolean };
  };
}

// Notification types
export interface Notification {
  id: string;
  type: 'delivery_matched' | 'delivery_update' | 'payment_received' | 'rating_received';
  title: string;
  message: string;
  read: boolean;
  createdAt: Date;
  data?: Record<string, any>;
}

// Map and location types
export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

export interface RouteInfo {
  distance: number; // in meters
  duration: number; // in seconds
  polyline: string;
  steps: RouteStep[];
}

export interface RouteStep {
  instruction: string;
  distance: number;
  duration: number;
  startLocation: { lat: number; lng: number };
  endLocation: { lat: number; lng: number };
}
