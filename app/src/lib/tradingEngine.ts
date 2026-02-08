import type { TradingStyle, TradeSignal, Stock, SignalDirection } from '@/types/trading';
import { MOCK_STOCKS, STRATEGY_CONFIGS } from '@/types/trading';

// Generate a random number within range
const random = (min: number, max: number) => Math.random() * (max - min) + min;

// Generate random integer
const randomInt = (min: number, max: number) => Math.floor(random(min, max + 1));

// Calculate risk-reward ratio
const calculateRR = (entry: number, stop: number, target: number, _direction: SignalDirection): number => {
  const risk = Math.abs(entry - stop);
  const reward = Math.abs(target - entry);
  return risk > 0 ? Number((reward / risk).toFixed(1)) : 0;
};

// Generate rationale based on style and direction
const generateRationale = (style: TradingStyle, direction: SignalDirection): string[] => {
  const bullishPatterns = [
    'Breakout retest holding',
    'Volume expansion confirmed',
    'Trend alignment bullish',
    'Support bounce with momentum',
    'Higher lows pattern',
    'Moving average support',
    'RSI divergence resolved'
  ];
  
  const bearishPatterns = [
    'Resistance rejection',
    'Volume surge on decline',
    'Trend alignment bearish',
    'Lower highs pattern',
    'Moving average resistance',
    'Breakdown below support',
    'Momentum shifting negative'
  ];
  
  const styleSpecific: Record<TradingStyle, string[]> = {
    scalping: ['Quick momentum play', 'Tight risk control', 'Order flow aligned'],
    intraday: ['VWAP bounce', 'Pivot point test', 'Intraday trend intact'],
    swing: ['Pullback to support', 'Trend continuation', 'Volume profile bullish'],
    positional: ['Long-term trend', 'Fundamental alignment', 'Sector strength']
  };
  
  const patterns = direction === 'long' ? bullishPatterns : bearishPatterns;
  const specific = styleSpecific[style];
  
  // Pick 3 random items
  const selected = [
    patterns[randomInt(0, patterns.length - 1)],
    patterns[randomInt(0, patterns.length - 1)],
    specific[randomInt(0, specific.length - 1)]
  ];
  
  return [...new Set(selected)]; // Remove duplicates
};

// Generate a trade signal for a stock
export const generateSignal = (
  stock: Stock, 
  style: TradingStyle
): TradeSignal => {
  const direction: SignalDirection = Math.random() > 0.4 ? 'long' : 'short';
  const basePrice = stock.price;
  
  // Different parameters based on trading style
  const volatilityMap: Record<TradingStyle, { stopPct: number; targetMult: number }> = {
    scalping: { stopPct: 0.003, targetMult: 1.5 },
    intraday: { stopPct: 0.008, targetMult: 2.0 },
    swing: { stopPct: 0.025, targetMult: 2.5 },
    positional: { stopPct: 0.06, targetMult: 3.0 }
  };
  
  const { stopPct, targetMult } = volatilityMap[style];
  
  const stopDistance = basePrice * stopPct;
  const entryPrice = direction === 'long' 
    ? basePrice + random(-0.5, 0.5) 
    : basePrice - random(-0.5, 0.5);
    
  const stopLoss = direction === 'long' 
    ? entryPrice - stopDistance 
    : entryPrice + stopDistance;
    
  const targetPrice = direction === 'long'
    ? entryPrice + (stopDistance * targetMult)
    : entryPrice - (stopDistance * targetMult);
  
  const confidence = randomInt(65, 94);
  const riskReward = calculateRR(entryPrice, stopLoss, targetPrice, direction);
  
  return {
    id: `${stock.symbol}-${style}-${Date.now()}`,
    stock,
    direction,
    style,
    entryPrice: Number(entryPrice.toFixed(2)),
    stopLoss: Number(stopLoss.toFixed(2)),
    targetPrice: Number(targetPrice.toFixed(2)),
    confidence,
    riskRewardRatio: riskReward,
    rationale: generateRationale(style, direction),
    timestamp: new Date(),
    status: 'active',
    timeFrame: STRATEGY_CONFIGS[style].timeFrame
  };
};

// Generate multiple signals
export const generateSignals = (
  style: TradingStyle, 
  count: number = 5
): TradeSignal[] => {
  const shuffled = [...MOCK_STOCKS].sort(() => 0.5 - Math.random());
  const selected = shuffled.slice(0, count);
  
  return selected.map(stock => generateSignal(stock, style));
};

// Get signals filtered by minimum confidence
export const getFilteredSignals = (
  style: TradingStyle,
  minConfidence: number = 70,
  count: number = 5
): TradeSignal[] => {
  const signals = generateSignals(style, count * 2);
  return signals
    .filter(s => s.confidence >= minConfidence)
    .slice(0, count);
};

// Update signal prices (simulates real-time updates)
export const updateSignalPrices = (signal: TradeSignal): TradeSignal => {
  const priceChange = random(-0.3, 0.3);
  const updatedStock = {
    ...signal.stock,
    price: Number((signal.stock.price + priceChange).toFixed(2)),
    change: Number((signal.stock.change + priceChange).toFixed(2))
  };
  
  return {
    ...signal,
    stock: updatedStock
  };
};

// Check if signal is still valid
export const isSignalValid = (signal: TradeSignal): boolean => {
  const currentPrice = signal.stock.price;
  
  // Check if stop loss hit
  if (signal.direction === 'long' && currentPrice <= signal.stopLoss) {
    return false;
  }
  if (signal.direction === 'short' && currentPrice >= signal.stopLoss) {
    return false;
  }
  
  // Check if target hit
  if (signal.direction === 'long' && currentPrice >= signal.targetPrice) {
    return false;
  }
  if (signal.direction === 'short' && currentPrice <= signal.targetPrice) {
    return false;
  }
  
  return true;
};

// Get AI explanation for a signal
export const getSignalExplanation = (signal: TradeSignal): string => {
  const { stock, direction, style, confidence, riskRewardRatio } = signal;
  
  const explanations = [
    `${stock.symbol} is showing a ${direction === 'long' ? 'bullish' : 'bearish'} setup on the ${STRATEGY_CONFIGS[style].timeFrame} timeframe.`,
    `The ${confidence}% confidence score reflects strong ${signal.rationale[0].toLowerCase()} alignment.`,
    `Risk-reward of 1:${riskRewardRatio} meets our ${style} criteria for favorable setups.`,
    `Key technical factors: ${signal.rationale.join(', ')}.`
  ];
  
  return explanations.join(' ');
};

// Recommend stocks based on style
export const getRecommendations = (style: TradingStyle): string[] => {
  const recommendations: Record<TradingStyle, string[]> = {
    scalping: ['NVDA', 'AMD', 'TSLA'],
    intraday: ['AAPL', 'META', 'NVDA'],
    swing: ['MSFT', 'GOOGL', 'CRM'],
    positional: ['AAPL', 'MSFT', 'AMZN']
  };
  
  return recommendations[style];
};
