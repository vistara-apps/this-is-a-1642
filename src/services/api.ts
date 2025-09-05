// API service layer for ShipChain integrations
import axios, { AxiosInstance } from 'axios';
import { 
  Delivery, 
  Courier, 
  Shipper, 
  DeliveryProof, 
  ApiResponse, 
  PaginatedResponse,
  ShipTokenReward 
} from '../types';

// Base API configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';
const PRIVY_APP_ID = import.meta.env.VITE_PRIVY_APP_ID;
const TURNKEY_API_KEY = import.meta.env.VITE_TURNKEY_API_KEY;
const PINATA_API_KEY = import.meta.env.VITE_PINATA_API_KEY;
const PINATA_SECRET_KEY = import.meta.env.VITE_PINATA_SECRET_KEY;
const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
const STRIPE_PUBLISHABLE_KEY = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add auth interceptor
    this.api.interceptors.request.use((config) => {
      const token = localStorage.getItem('auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
  }

  // Privy Authentication Service
  async authenticateWithPrivy(walletAddress: string): Promise<ApiResponse<{ token: string; user: any }>> {
    try {
      const response = await axios.post('https://auth.privy.io/api/v1/sessions', {
        wallet_address: walletAddress,
        app_id: PRIVY_APP_ID,
      }, {
        headers: {
          'privy-app-id': PRIVY_APP_ID,
        }
      });
      
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || 'Authentication failed',
      };
    }
  }

  // Turnkey Wallet Management
  async createTurnkeyWallet(userId: string): Promise<ApiResponse<{ walletAddress: string }>> {
    try {
      const response = await axios.post('https://api.turnkey.com/public/v1/submit/create_wallet', {
        type: 'ACTIVITY_TYPE_CREATE_WALLET',
        timestampMs: Date.now().toString(),
        organizationId: 'your-org-id',
        parameters: {
          walletName: `shipchain-wallet-${userId}`,
          accounts: [{
            curve: 'CURVE_SECP256K1',
            pathFormat: 'PATH_FORMAT_BIP32',
            path: "m/44'/60'/0'/0/0",
            addressFormat: 'ADDRESS_FORMAT_ETHEREUM',
          }],
        },
      }, {
        headers: {
          'X-Stamp-WebAuthn': TURNKEY_API_KEY,
        }
      });

      return {
        success: true,
        data: { walletAddress: response.data.activity.result.addresses[0] },
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || 'Wallet creation failed',
      };
    }
  }

  // IPFS/Pinata Service for Delivery Proofs
  async uploadDeliveryProof(file: File, metadata: any): Promise<ApiResponse<{ ipfsHash: string }>> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('pinataMetadata', JSON.stringify({
        name: `delivery-proof-${Date.now()}`,
        keyvalues: metadata,
      }));

      const response = await axios.post('https://api.pinata.cloud/pinning/pinFileToIPFS', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'pinata_api_key': PINATA_API_KEY,
          'pinata_secret_api_key': PINATA_SECRET_KEY,
        },
      });

      return {
        success: true,
        data: { ipfsHash: response.data.IpfsHash },
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || 'File upload failed',
      };
    }
  }

  // OpenAI Service for Smart Matching
  async getDeliveryMatching(deliveryDetails: any): Promise<ApiResponse<{ suggestions: Courier[] }>> {
    try {
      const response = await axios.post('https://api.openai.com/v1/chat/completions', {
        model: 'gpt-4',
        messages: [{
          role: 'system',
          content: 'You are a delivery matching AI. Analyze delivery requirements and suggest optimal courier matches.',
        }, {
          role: 'user',
          content: `Match this delivery: ${JSON.stringify(deliveryDetails)}`,
        }],
        max_tokens: 500,
      }, {
        headers: {
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
        }
      });

      // This would typically be processed by your backend
      return {
        success: true,
        data: { suggestions: [] }, // Placeholder
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || 'AI matching failed',
      };
    }
  }

  // Stripe Payment Service (Fallback)
  async createStripePaymentIntent(amount: number, currency: string = 'usd'): Promise<ApiResponse<{ clientSecret: string }>> {
    try {
      const response = await axios.post('https://api.stripe.com/v1/payment_intents', {
        amount: amount * 100, // Convert to cents
        currency,
        automatic_payment_methods: { enabled: true },
      }, {
        headers: {
          'Authorization': `Bearer ${STRIPE_PUBLISHABLE_KEY}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        }
      });

      return {
        success: true,
        data: { clientSecret: response.data.client_secret },
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || 'Payment intent creation failed',
      };
    }
  }

  // Delivery Management
  async createDelivery(deliveryData: any): Promise<ApiResponse<Delivery>> {
    try {
      const response = await this.api.post('/deliveries', deliveryData);
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to create delivery',
      };
    }
  }

  async getDeliveries(params?: { 
    status?: string; 
    page?: number; 
    limit?: number; 
  }): Promise<ApiResponse<PaginatedResponse<Delivery>>> {
    try {
      const response = await this.api.get('/deliveries', { params });
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch deliveries',
      };
    }
  }

  async updateDeliveryStatus(deliveryId: string, status: string, proof?: DeliveryProof): Promise<ApiResponse<Delivery>> {
    try {
      const response = await this.api.patch(`/deliveries/${deliveryId}`, {
        status,
        deliveryProof: proof,
      });
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to update delivery',
      };
    }
  }

  // Courier Management
  async getCouriers(params?: { 
    available?: boolean; 
    location?: { lat: number; lng: number; radius: number }; 
  }): Promise<ApiResponse<Courier[]>> {
    try {
      const response = await this.api.get('/couriers', { params });
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch couriers',
      };
    }
  }

  async updateCourierLocation(courierId: string, location: { lat: number; lng: number }): Promise<ApiResponse<void>> {
    try {
      await this.api.patch(`/couriers/${courierId}/location`, { location });
      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to update location',
      };
    }
  }

  async rateCourier(courierId: string, rating: number, comment?: string): Promise<ApiResponse<void>> {
    try {
      await this.api.post(`/couriers/${courierId}/ratings`, { rating, comment });
      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to submit rating',
      };
    }
  }

  // Token Rewards
  async getTokenRewards(address: string): Promise<ApiResponse<ShipTokenReward[]>> {
    try {
      const response = await this.api.get(`/rewards/${address}`);
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch rewards',
      };
    }
  }

  async claimTokenReward(rewardId: string): Promise<ApiResponse<{ transactionHash: string }>> {
    try {
      const response = await this.api.post(`/rewards/${rewardId}/claim`);
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to claim reward',
      };
    }
  }

  // Smart Contract Interactions
  async createEscrowContract(deliveryId: string, amount: string, token: string): Promise<ApiResponse<{ contractAddress: string }>> {
    try {
      const response = await this.api.post('/escrow/create', {
        deliveryId,
        amount,
        token,
      });
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to create escrow',
      };
    }
  }

  async releaseEscrow(contractAddress: string, deliveryProof: DeliveryProof): Promise<ApiResponse<{ transactionHash: string }>> {
    try {
      const response = await this.api.post(`/escrow/${contractAddress}/release`, {
        deliveryProof,
      });
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to release escrow',
      };
    }
  }

  // User Profile Management
  async updateShipperProfile(profileData: Partial<Shipper>): Promise<ApiResponse<Shipper>> {
    try {
      const response = await this.api.patch('/profile/shipper', profileData);
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to update profile',
      };
    }
  }

  async updateCourierProfile(profileData: Partial<Courier>): Promise<ApiResponse<Courier>> {
    try {
      const response = await this.api.patch('/profile/courier', profileData);
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to update profile',
      };
    }
  }
}

export const apiService = new ApiService();
export default apiService;
