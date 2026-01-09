
// types.ts

export enum TradeStatus {
  WIN = 'WIN',
  LOSS = 'LOSS',
  BREAK_EVEN = 'BE'
}

export enum TradeSide {
  LONG = 'LONG',
  SHORT = 'SHORT'
}

export interface Trade {
  id: string;
  symbol: string;
  side: TradeSide;
  entryPrice: number;
  exitPrice: number;
  quantity: number;
  pnl: number;
  status: TradeStatus;
  date: string;
  notes: string;
  stopLoss?: number;
  targetProfit?: number;
  lotSize?: number;
  imageUrl?: string; // Optional field for trade chart or setup screenshot
}

// Added BacktestTrade interface to resolve import error in BacktestPage.tsx
export interface BacktestTrade {
  id: string | number;
  type: TradeSide;
  entry: number;
  exit?: number;
  pnl?: number;
  result?: 'WIN' | 'LOSS';
  rr?: number;
}

export interface User {
  name: string;
  email: string;
  tradeCount: number;
  maxTrades: number;
  isPremium: boolean;
}

// Removed BACKTEST to satisfy removal request of the 'Intelligence' nav item
export type AppView = 'LANDING' | 'AUTH' | 'DASHBOARD';
