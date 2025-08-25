import { create } from 'zustand';
import type { MarketData, OptionChainData } from '../types';
import { marketAPI } from '../services/api';
import wsService from '../services/websocket';

interface MarketState {
  niftyData: MarketData | null;
  bankNiftyData: MarketData | null;
  niftyOptionChain: OptionChainData[];
  bankNiftyOptionChain: OptionChainData[];
  isLoading: boolean;
  error: string | null;
  lastUpdate: string | null;
  
  fetchNiftyPrice: () => Promise<void>;
  fetchBankNiftyPrice: () => Promise<void>;
  fetchOptionChain: (symbol: string) => Promise<void>;
  updateMarketData: (data: { NIFTY?: MarketData; BANKNIFTY?: MarketData }) => void;
  updateOptionChain: (data: { NIFTY?: OptionChainData[]; BANKNIFTY?: OptionChainData[] }) => void;
  clearError: () => void;
  subscribeToRealTimeUpdates: () => void;
  unsubscribeFromRealTimeUpdates: () => void;
}

export const useMarketStore = create<MarketState>((set, get) => ({
  niftyData: null,
  bankNiftyData: null,
  niftyOptionChain: [],
  bankNiftyOptionChain: [],
  isLoading: false,
  error: null,
  lastUpdate: null,

  fetchNiftyPrice: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await marketAPI.getNiftyPrice();
      set({ 
        niftyData: data, 
        isLoading: false,
        lastUpdate: new Date().toISOString()
      });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.error || 'Failed to fetch Nifty price',
        isLoading: false 
      });
    }
  },

  fetchBankNiftyPrice: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await marketAPI.getBankNiftyPrice();
      set({ 
        bankNiftyData: data, 
        isLoading: false,
        lastUpdate: new Date().toISOString()
      });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.error || 'Failed to fetch Bank Nifty price',
        isLoading: false 
      });
    }
  },

  fetchOptionChain: async (symbol: string) => {
    set({ isLoading: true, error: null });
    try {
      const data = await marketAPI.getOptionChain(symbol);
      if (symbol === 'NIFTY') {
        set({ 
          niftyOptionChain: data, 
          isLoading: false,
          lastUpdate: new Date().toISOString()
        });
      } else if (symbol === 'BANKNIFTY') {
        set({ 
          bankNiftyOptionChain: data, 
          isLoading: false,
          lastUpdate: new Date().toISOString()
        });
      }
    } catch (error: any) {
      set({ 
        error: error.response?.data?.error || `Failed to fetch ${symbol} option chain`,
        isLoading: false 
      });
    }
  },

  updateMarketData: (data) => {
    const updates: any = { lastUpdate: new Date().toISOString() };
    
    if (data.NIFTY) {
      updates.niftyData = data.NIFTY;
    }
    
    if (data.BANKNIFTY) {
      updates.bankNiftyData = data.BANKNIFTY;
    }
    
    set(updates);
  },

  updateOptionChain: (data) => {
    const updates: any = { lastUpdate: new Date().toISOString() };
    
    if (data.NIFTY) {
      updates.niftyOptionChain = data.NIFTY;
    }
    
    if (data.BANKNIFTY) {
      updates.bankNiftyOptionChain = data.BANKNIFTY;
    }
    
    set(updates);
  },

  clearError: () => {
    set({ error: null });
  },

  subscribeToRealTimeUpdates: () => {
    wsService.on('marketData', (data: any) => {
      get().updateMarketData(data);
    });

    wsService.on('optionChain', (data: any) => {
      get().updateOptionChain(data);
    });

    wsService.subscribeToMarketData(['NIFTY', 'BANKNIFTY']);
    wsService.subscribeToOptionChain('NIFTY');
    wsService.subscribeToOptionChain('BANKNIFTY');
  },

  unsubscribeFromRealTimeUpdates: () => {
    wsService.off('marketData', get().updateMarketData);
    wsService.off('optionChain', get().updateOptionChain);
  }
}));