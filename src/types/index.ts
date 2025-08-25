export interface User {
  id: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface Account {
  id: string;
  user_id: string;
  balance: number;
  unrealized_pnl: number;
  realized_pnl: number;
  created_at: string;
  updated_at: string;
}

export interface Position {
  id: string;
  user_id: string;
  symbol: string;
  strike_price: number;
  expiry_date: string;
  option_type: 'CALL' | 'PUT';
  quantity: number;
  entry_price: number;
  current_price: number;
  unrealized_pnl: number;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  user_id: string;
  symbol: string;
  strike_price: number;
  expiry_date: string;
  option_type: 'CALL' | 'PUT';
  order_type: 'MARKET' | 'LIMIT';
  side: 'BUY' | 'SELL';
  quantity: number;
  price?: number;
  status: 'PENDING' | 'FILLED' | 'CANCELLED' | 'REJECTED';
  filled_price?: number;
  filled_quantity?: number;
  created_at: string;
  updated_at: string;
}

export interface MarketData {
  symbol: string;
  price: number;
  change: number;
  change_percent: number;
  timestamp: string;
}

export interface OptionChainData {
  symbol: string;
  expiry_date: string;
  strike_price: number;
  option_type: 'CALL' | 'PUT';
  ltp: number;
  bid: number;
  ask: number;
  volume: number;
  open_interest: number;
  change: number;
  change_percent: number;
  iv: number;
  delta: number;
  gamma: number;
  theta: number;
  vega: number;
  timestamp: string;
}

export interface PortfolioSummary {
  total_value: number;
  available_balance: number;
  invested_amount: number;
  unrealized_pnl: number;
  realized_pnl: number;
  total_pnl: number;
  day_pnl: number;
}

export interface OrderRequest {
  symbol: string;
  strike_price: number;
  expiry_date: string;
  option_type: 'CALL' | 'PUT';
  order_type: 'MARKET' | 'LIMIT';
  side: 'BUY' | 'SELL';
  quantity: number;
  price?: number;
}

export interface WebSocketMessage {
  type: 'MARKET_DATA' | 'OPTION_CHAIN' | 'ORDER_UPDATE' | 'POSITION_UPDATE' | 'WELCOME' | 'SUBSCRIPTION_CONFIRMED' | 'PONG';
  data: any;
}

export interface ChartData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export const NIFTY_LOT_SIZE = 75;
export const BANK_NIFTY_LOT_SIZE = 35;
export const NIFTY_STRIKE_INTERVAL = 50;
export const BANK_NIFTY_STRIKE_INTERVAL = 100;