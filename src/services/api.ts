import axios from 'axios';
import type { AuthResponse, Account, Position, Order, MarketData, OptionChainData, PortfolioSummary, OrderRequest } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: async (email: string, password: string): Promise<AuthResponse> => {
    const response = await api.post('/auth/login', { email, password });
    return response.data.data;
  },

  register: async (email: string, password: string): Promise<AuthResponse> => {
    const response = await api.post('/auth/register', { email, password });
    return response.data.data;
  },

  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data.data.user;
  },

  verifyToken: async () => {
    const response = await api.post('/auth/verify-token');
    return response.data;
  }
};

export const marketAPI = {
  getNiftyPrice: async (): Promise<MarketData> => {
    const response = await api.get('/market/nifty/live-price');
    return response.data.data;
  },

  getBankNiftyPrice: async (): Promise<MarketData> => {
    const response = await api.get('/market/banknifty/live-price');
    return response.data.data;
  },

  getOptionChain: async (symbol: string, expiry?: string): Promise<OptionChainData[]> => {
    const params = expiry ? { expiry } : {};
    const response = await api.get(`/market/option-chain/${symbol}`, { params });
    return response.data.data;
  },

  getOptionPrice: async (
    symbol: string,
    strike: number,
    expiry: string,
    type: 'CALL' | 'PUT'
  ): Promise<number> => {
    const response = await api.get('/market/option-price', {
      params: { symbol, strike, expiry, type }
    });
    return response.data.data.price;
  },

  simulateMovement: async () => {
    const response = await api.post('/market/simulate-movement');
    return response.data.data;
  }
};

export const portfolioAPI = {
  getSummary: async (): Promise<PortfolioSummary> => {
    const response = await api.get('/portfolio/summary');
    return response.data.data;
  },

  getPositions: async (): Promise<Position[]> => {
    const response = await api.get('/portfolio/positions');
    return response.data.data;
  },

  getAccount: async (): Promise<Account> => {
    const response = await api.get('/portfolio/account');
    return response.data.data;
  },

  closePosition: async (positionId: string, exitPrice: number): Promise<{ realizedPnl: number }> => {
    const response = await api.delete(`/portfolio/positions/${positionId}`, {
      data: { exitPrice }
    });
    return response.data.data;
  },

  getPositionsBySymbol: async (symbol: string): Promise<Position[]> => {
    const response = await api.get(`/portfolio/positions/symbol/${symbol}`);
    return response.data.data;
  }
};

export const tradingAPI = {
  placeOrder: async (order: OrderRequest): Promise<Order> => {
    const response = await api.post('/trading/orders/place', order);
    return response.data.data;
  },

  getOrderHistory: async (limit?: number, offset?: number): Promise<Order[]> => {
    const params = { limit, offset };
    const response = await api.get('/trading/orders/history', { params });
    return response.data.data;
  },

  getActiveOrders: async (): Promise<Order[]> => {
    const response = await api.get('/trading/orders/active');
    return response.data.data;
  },

  getOrder: async (orderId: string): Promise<Order> => {
    const response = await api.get(`/trading/orders/${orderId}`);
    return response.data.data;
  },

  cancelOrder: async (orderId: string): Promise<Order> => {
    const response = await api.patch(`/trading/orders/${orderId}/cancel`);
    return response.data.data;
  },

  getStatistics: async () => {
    const response = await api.get('/trading/statistics');
    return response.data.data;
  }
};

export default api;