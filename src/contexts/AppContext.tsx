import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { useAccount, useWalletClient } from 'wagmi';
import { 
  Delivery, 
  Courier, 
  Shipper, 
  ShipTokenReward, 
  Notification,
  DeliveryStatus 
} from '../types';
import { apiService } from '../services/api';
import { contractService } from '../services/contracts';

// State interface
interface AppState {
  user: {
    address?: string;
    type: 'shipper' | 'courier';
    profile?: Shipper | Courier;
    isAuthenticated: boolean;
  };
  deliveries: {
    items: Delivery[];
    loading: boolean;
    error?: string;
  };
  couriers: {
    available: Courier[];
    loading: boolean;
  };
  rewards: {
    items: ShipTokenReward[];
    totalEarned: string;
    loading: boolean;
  };
  notifications: Notification[];
  ui: {
    currentView: string;
    sidebarOpen: boolean;
    theme: 'light' | 'dark';
  };
}

// Action types
type AppAction =
  | { type: 'SET_USER'; payload: Partial<AppState['user']> }
  | { type: 'SET_DELIVERIES'; payload: Delivery[] }
  | { type: 'ADD_DELIVERY'; payload: Delivery }
  | { type: 'UPDATE_DELIVERY'; payload: { id: string; updates: Partial<Delivery> } }
  | { type: 'SET_DELIVERIES_LOADING'; payload: boolean }
  | { type: 'SET_DELIVERIES_ERROR'; payload: string }
  | { type: 'SET_COURIERS'; payload: Courier[] }
  | { type: 'SET_COURIERS_LOADING'; payload: boolean }
  | { type: 'SET_REWARDS'; payload: ShipTokenReward[] }
  | { type: 'SET_REWARDS_LOADING'; payload: boolean }
  | { type: 'ADD_NOTIFICATION'; payload: Notification }
  | { type: 'MARK_NOTIFICATION_READ'; payload: string }
  | { type: 'SET_CURRENT_VIEW'; payload: string }
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'SET_THEME'; payload: 'light' | 'dark' };

// Initial state
const initialState: AppState = {
  user: {
    type: 'shipper',
    isAuthenticated: false,
  },
  deliveries: {
    items: [],
    loading: false,
  },
  couriers: {
    available: [],
    loading: false,
  },
  rewards: {
    items: [],
    totalEarned: '0',
    loading: false,
  },
  notifications: [],
  ui: {
    currentView: 'dashboard',
    sidebarOpen: false,
    theme: 'light',
  },
};

// Reducer
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_USER':
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      };

    case 'SET_DELIVERIES':
      return {
        ...state,
        deliveries: {
          ...state.deliveries,
          items: action.payload,
          loading: false,
          error: undefined,
        },
      };

    case 'ADD_DELIVERY':
      return {
        ...state,
        deliveries: {
          ...state.deliveries,
          items: [action.payload, ...state.deliveries.items],
        },
      };

    case 'UPDATE_DELIVERY':
      return {
        ...state,
        deliveries: {
          ...state.deliveries,
          items: state.deliveries.items.map(delivery =>
            delivery.deliveryId === action.payload.id
              ? { ...delivery, ...action.payload.updates }
              : delivery
          ),
        },
      };

    case 'SET_DELIVERIES_LOADING':
      return {
        ...state,
        deliveries: {
          ...state.deliveries,
          loading: action.payload,
        },
      };

    case 'SET_DELIVERIES_ERROR':
      return {
        ...state,
        deliveries: {
          ...state.deliveries,
          error: action.payload,
          loading: false,
        },
      };

    case 'SET_COURIERS':
      return {
        ...state,
        couriers: {
          ...state.couriers,
          available: action.payload,
          loading: false,
        },
      };

    case 'SET_COURIERS_LOADING':
      return {
        ...state,
        couriers: {
          ...state.couriers,
          loading: action.payload,
        },
      };

    case 'SET_REWARDS':
      const totalEarned = action.payload
        .reduce((sum, reward) => sum + parseFloat(reward.amount), 0)
        .toString();
      
      return {
        ...state,
        rewards: {
          items: action.payload,
          totalEarned,
          loading: false,
        },
      };

    case 'SET_REWARDS_LOADING':
      return {
        ...state,
        rewards: {
          ...state.rewards,
          loading: action.payload,
        },
      };

    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notifications: [action.payload, ...state.notifications],
      };

    case 'MARK_NOTIFICATION_READ':
      return {
        ...state,
        notifications: state.notifications.map(notification =>
          notification.id === action.payload
            ? { ...notification, read: true }
            : notification
        ),
      };

    case 'SET_CURRENT_VIEW':
      return {
        ...state,
        ui: {
          ...state.ui,
          currentView: action.payload,
        },
      };

    case 'TOGGLE_SIDEBAR':
      return {
        ...state,
        ui: {
          ...state.ui,
          sidebarOpen: !state.ui.sidebarOpen,
        },
      };

    case 'SET_THEME':
      return {
        ...state,
        ui: {
          ...state.ui,
          theme: action.payload,
        },
      };

    default:
      return state;
  }
}

// Context
const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  actions: {
    // User actions
    authenticateUser: (address: string) => Promise<void>;
    switchUserType: (type: 'shipper' | 'courier') => void;
    updateProfile: (profileData: any) => Promise<void>;
    
    // Delivery actions
    createDelivery: (deliveryData: any) => Promise<void>;
    updateDeliveryStatus: (deliveryId: string, status: DeliveryStatus, proof?: any) => Promise<void>;
    loadDeliveries: () => Promise<void>;
    
    // Courier actions
    loadAvailableCouriers: (location?: { lat: number; lng: number }) => Promise<void>;
    acceptDelivery: (deliveryId: string) => Promise<void>;
    
    // Reward actions
    loadRewards: () => Promise<void>;
    claimReward: (rewardId: string) => Promise<void>;
    
    // Notification actions
    addNotification: (notification: Omit<Notification, 'id' | 'createdAt'>) => void;
    markNotificationRead: (notificationId: string) => void;
    
    // UI actions
    setCurrentView: (view: string) => void;
    toggleSidebar: () => void;
    setTheme: (theme: 'light' | 'dark') => void;
  };
} | null>(null);

// Provider component
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const { address, isConnected } = useAccount();
  const { data: walletClient } = useWalletClient();

  // Initialize wallet client for contract service
  useEffect(() => {
    if (walletClient) {
      contractService.setWalletClient(walletClient);
    }
  }, [walletClient]);

  // Handle wallet connection
  useEffect(() => {
    if (isConnected && address) {
      dispatch({ 
        type: 'SET_USER', 
        payload: { 
          address, 
          isAuthenticated: true 
        } 
      });
    } else {
      dispatch({ 
        type: 'SET_USER', 
        payload: { 
          address: undefined, 
          isAuthenticated: false 
        } 
      });
    }
  }, [isConnected, address]);

  // Actions
  const actions = {
    // User actions
    authenticateUser: async (address: string) => {
      try {
        const response = await apiService.authenticateWithPrivy(address);
        if (response.success && response.data) {
          localStorage.setItem('auth_token', response.data.token);
          dispatch({ 
            type: 'SET_USER', 
            payload: { 
              address, 
              isAuthenticated: true 
            } 
          });
        }
      } catch (error) {
        console.error('Authentication failed:', error);
      }
    },

    switchUserType: (type: 'shipper' | 'courier') => {
      dispatch({ type: 'SET_USER', payload: { type } });
    },

    updateProfile: async (profileData: any) => {
      try {
        const response = state.user.type === 'shipper' 
          ? await apiService.updateShipperProfile(profileData)
          : await apiService.updateCourierProfile(profileData);
        
        if (response.success && response.data) {
          dispatch({ 
            type: 'SET_USER', 
            payload: { profile: response.data } 
          });
        }
      } catch (error) {
        console.error('Profile update failed:', error);
      }
    },

    // Delivery actions
    createDelivery: async (deliveryData: any) => {
      try {
        dispatch({ type: 'SET_DELIVERIES_LOADING', payload: true });
        
        const response = await apiService.createDelivery(deliveryData);
        if (response.success && response.data) {
          dispatch({ type: 'ADD_DELIVERY', payload: response.data });
          
          // Create escrow contract
          if (deliveryData.courierAddress) {
            await contractService.createEscrow(
              response.data.deliveryId,
              deliveryData.courierAddress,
              deliveryData.paymentToken === 'USDC' ? contractService.CONTRACTS?.USDC : contractService.CONTRACTS?.SHIP_TOKEN,
              deliveryData.paymentAmount
            );
          }
        }
      } catch (error) {
        dispatch({ type: 'SET_DELIVERIES_ERROR', payload: 'Failed to create delivery' });
        console.error('Delivery creation failed:', error);
      }
    },

    updateDeliveryStatus: async (deliveryId: string, status: DeliveryStatus, proof?: any) => {
      try {
        const response = await apiService.updateDeliveryStatus(deliveryId, status, proof);
        if (response.success && response.data) {
          dispatch({ 
            type: 'UPDATE_DELIVERY', 
            payload: { id: deliveryId, updates: response.data } 
          });

          // Release escrow if delivered
          if (status === 'delivered' && proof) {
            const delivery = state.deliveries.items.find(d => d.deliveryId === deliveryId);
            if (delivery?.escrowContractAddress) {
              await contractService.releaseEscrow(deliveryId, proof.ipfsHash);
            }
          }
        }
      } catch (error) {
        console.error('Status update failed:', error);
      }
    },

    loadDeliveries: async () => {
      try {
        dispatch({ type: 'SET_DELIVERIES_LOADING', payload: true });
        const response = await apiService.getDeliveries();
        if (response.success && response.data) {
          dispatch({ type: 'SET_DELIVERIES', payload: response.data.data });
        }
      } catch (error) {
        dispatch({ type: 'SET_DELIVERIES_ERROR', payload: 'Failed to load deliveries' });
        console.error('Failed to load deliveries:', error);
      }
    },

    // Courier actions
    loadAvailableCouriers: async (location?: { lat: number; lng: number }) => {
      try {
        dispatch({ type: 'SET_COURIERS_LOADING', payload: true });
        const response = await apiService.getCouriers({ 
          available: true, 
          location: location ? { ...location, radius: 10 } : undefined 
        });
        if (response.success && response.data) {
          dispatch({ type: 'SET_COURIERS', payload: response.data });
        }
      } catch (error) {
        console.error('Failed to load couriers:', error);
      }
    },

    acceptDelivery: async (deliveryId: string) => {
      try {
        await actions.updateDeliveryStatus(deliveryId, 'accepted');
        actions.addNotification({
          type: 'delivery_update',
          title: 'Delivery Accepted',
          message: `You have accepted delivery #${deliveryId.slice(-6)}`,
          read: false,
        });
      } catch (error) {
        console.error('Failed to accept delivery:', error);
      }
    },

    // Reward actions
    loadRewards: async () => {
      if (!state.user.address) return;
      
      try {
        dispatch({ type: 'SET_REWARDS_LOADING', payload: true });
        const response = await apiService.getTokenRewards(state.user.address);
        if (response.success && response.data) {
          dispatch({ type: 'SET_REWARDS', payload: response.data });
        }
      } catch (error) {
        console.error('Failed to load rewards:', error);
      }
    },

    claimReward: async (rewardId: string) => {
      try {
        const response = await apiService.claimTokenReward(rewardId);
        if (response.success) {
          actions.addNotification({
            type: 'payment_received',
            title: 'Reward Claimed',
            message: 'Your SHIP tokens have been transferred to your wallet',
            read: false,
          });
          await actions.loadRewards();
        }
      } catch (error) {
        console.error('Failed to claim reward:', error);
      }
    },

    // Notification actions
    addNotification: (notification: Omit<Notification, 'id' | 'createdAt'>) => {
      const newNotification: Notification = {
        ...notification,
        id: Date.now().toString(),
        createdAt: new Date(),
      };
      dispatch({ type: 'ADD_NOTIFICATION', payload: newNotification });
    },

    markNotificationRead: (notificationId: string) => {
      dispatch({ type: 'MARK_NOTIFICATION_READ', payload: notificationId });
    },

    // UI actions
    setCurrentView: (view: string) => {
      dispatch({ type: 'SET_CURRENT_VIEW', payload: view });
    },

    toggleSidebar: () => {
      dispatch({ type: 'TOGGLE_SIDEBAR' });
    },

    setTheme: (theme: 'light' | 'dark') => {
      dispatch({ type: 'SET_THEME', payload: theme });
      localStorage.setItem('theme', theme);
    },
  };

  return (
    <AppContext.Provider value={{ state, dispatch, actions }}>
      {children}
    </AppContext.Provider>
  );
}

// Hook to use the context
export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
