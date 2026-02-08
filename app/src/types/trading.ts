export type TradingStyle = 'scalping' | 'intraday' | 'swing' | 'positional';
export type SignalDirection = 'long' | 'short';
export type SignalStatus = 'active' | 'triggered' | 'expired' | 'closed';

export interface Stock {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap: string;
  sector: string;
}

export interface TradeSignal {
  id: string;
  stock: Stock;
  direction: SignalDirection;
  style: TradingStyle;
  entryPrice: number;
  stopLoss: number;
  targetPrice: number;
  confidence: number;
  riskRewardRatio: number;
  rationale: string[];
  timestamp: Date;
  status: SignalStatus;
  timeFrame: string;
}

export interface ScreenerFilter {
  style: TradingStyle;
  minConfidence: number;
  minRiskReward: number;
  sector?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface StrategyConfig {
  name: string;
  description: string;
  timeFrame: string;
  holdingPeriod: string;
  keyIndicators: string[];
  riskProfile: 'low' | 'medium' | 'high';
}

export const STRATEGY_CONFIGS: Record<TradingStyle, StrategyConfig> = {
  scalping: {
    name: 'Scalping',
    description: 'Quick trades capturing small price movements. High frequency, tight stops.',
    timeFrame: '1-5 minutes',
    holdingPeriod: 'Seconds to minutes',
    keyIndicators: ['EMA 9/21', 'RSI', 'Volume Spike', 'Order Flow'],
    riskProfile: 'high'
  },
  intraday: {
    name: 'Intraday',
    description: 'Day trading with no overnight positions. Captures intraday trends.',
    timeFrame: '15-60 minutes',
    holdingPeriod: 'Hours',
    keyIndicators: ['VWAP', 'Pivot Points', 'MACD', 'Support/Resistance'],
    riskProfile: 'medium'
  },
  swing: {
    name: 'Swing',
    description: 'Captures 3-10 day moves. Ranked by trend strength and pullback quality.',
    timeFrame: '4H - Daily',
    holdingPeriod: 'Days to weeks',
    keyIndicators: ['Trend Lines', 'Fibonacci', 'Volume Profile', 'Moving Averages'],
    riskProfile: 'medium'
  },
  positional: {
    name: 'Positional',
    description: 'Long-term positions based on fundamental and technical alignment.',
    timeFrame: 'Weekly - Monthly',
    holdingPeriod: 'Weeks to months',
    keyIndicators: ['Fundamental Trends', 'Long-term MA', 'Sector Rotation', 'Earnings'],
    riskProfile: 'low'
  }
};

export const MOCK_STOCKS: Stock[] = [
  { symbol: 'AAPL', name: 'Apple Inc.', price: 195.89, change: 2.45, changePercent: 1.27, volume: 45678000, marketCap: '3.02T', sector: 'Technology' },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', price: 878.35, change: 15.20, changePercent: 1.76, volume: 32145000, marketCap: '2.16T', sector: 'Technology' },
  { symbol: 'TSLA', name: 'Tesla Inc.', price: 175.34, change: -3.20, changePercent: -1.79, volume: 28934000, marketCap: '558B', sector: 'Automotive' },
  { symbol: 'META', name: 'Meta Platforms', price: 505.68, change: 8.90, changePercent: 1.79, volume: 15678000, marketCap: '1.29T', sector: 'Technology' },
  { symbol: 'MSFT', name: 'Microsoft Corp.', price: 420.55, change: 3.15, changePercent: 0.75, volume: 19876000, marketCap: '3.12T', sector: 'Technology' },
  { symbol: 'AMZN', name: 'Amazon.com', price: 178.92, change: 1.85, changePercent: 1.04, volume: 23456000, marketCap: '1.85T', sector: 'Consumer' },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', price: 165.42, change: 2.10, changePercent: 1.29, volume: 18765000, marketCap: '2.04T', sector: 'Technology' },
  { symbol: 'AMD', name: 'AMD Inc.', price: 165.78, change: 4.50, changePercent: 2.79, volume: 45678000, marketCap: '268B', sector: 'Technology' },
  { symbol: 'NFLX', name: 'Netflix Inc.', price: 625.40, change: -5.30, changePercent: -0.84, volume: 5678000, marketCap: '273B', sector: 'Entertainment' },
  { symbol: 'CRM', name: 'Salesforce Inc.', price: 285.60, change: 6.40, changePercent: 2.29, volume: 6789000, marketCap: '276B', sector: 'Technology' }
];

export const TICKER_DATA = [
  { symbol: 'SPY', price: 442.35, change: 0.85 },
  { symbol: 'QQQ', price: 378.92, change: 1.12 },
  { symbol: 'IWM', price: 198.45, change: -0.34 },
  { symbol: 'VIX', price: 14.25, change: -2.10 },
  { symbol: 'NVDA', price: 878.35, change: 1.76 },
  { symbol: 'AAPL', price: 195.89, change: 1.27 },
  { symbol: 'TSLA', price: 175.34, change: -1.79 },
  { symbol: 'META', price: 505.68, change: 1.79 },
  { symbol: 'BTC', price: 67540, change: 2.35 },
  { symbol: 'ETH', price: 3520, change: 1.89 }
];
