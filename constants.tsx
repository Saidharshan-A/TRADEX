
import { Trade, TradeStatus, TradeSide } from './types';

// Define the maximum number of trades allowed for the free/standard tier
export const MAX_FREE_TRADES = 100;

export const MOCK_TRADES: Trade[] = [
  {
    id: '1',
    symbol: 'BTC/USDT',
    side: TradeSide.LONG,
    entryPrice: 62450.50,
    exitPrice: 63800.00,
    quantity: 0.5,
    pnl: 674.75,
    status: TradeStatus.WIN,
    date: '2024-03-20',
    notes: 'Trend continuation after breakout.'
  },
  {
    id: '2',
    symbol: 'ETH/USDT',
    side: TradeSide.SHORT,
    entryPrice: 3450.20,
    exitPrice: 3465.00,
    quantity: 10,
    pnl: -148.00,
    status: TradeStatus.LOSS,
    date: '2024-03-21',
    notes: 'Stopped out during news volatility.'
  },
  {
    id: '3',
    symbol: 'SOL/USDT',
    side: TradeSide.LONG,
    entryPrice: 145.00,
    exitPrice: 152.50,
    quantity: 100,
    pnl: 750.00,
    status: TradeStatus.WIN,
    date: '2024-03-22',
    notes: 'Strong support bounce.'
  },
  {
    id: '4',
    symbol: 'NVDA',
    side: TradeSide.LONG,
    entryPrice: 890.00,
    exitPrice: 915.00,
    quantity: 20,
    pnl: 500.00,
    status: TradeStatus.WIN,
    date: '2024-03-23',
    notes: 'Pre-market momentum trade.'
  }
];
