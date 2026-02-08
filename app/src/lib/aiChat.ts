import type { ChatMessage, TradingStyle, TradeSignal } from '@/types/trading';
import { STRATEGY_CONFIGS } from '@/types/trading';
import { getSignalExplanation, getRecommendations } from './tradingEngine';

// Generate AI response based on user message
export const generateAIResponse = (
  userMessage: string,
  currentStyle: TradingStyle,
  recentSignals: TradeSignal[]
): string => {
  const lowerMsg = userMessage.toLowerCase();
  
  // Check for recommendation requests
  if (lowerMsg.includes('recommend') || lowerMsg.includes('suggest') || lowerMsg.includes('what should')) {
    const recs = getRecommendations(currentStyle);
    const styleName = STRATEGY_CONFIGS[currentStyle].name;
    return `Based on ${styleName} criteria, here are stocks showing favorable setups: **${recs.join(', ')}**. These have strong technical alignment and meet our risk parameters. Would you like me to analyze any specific one?`;
  }
  
  // Check for risk/reward questions
  if (lowerMsg.includes('risk') || lowerMsg.includes('reward') || lowerMsg.includes('r:r')) {
    return `For ${STRATEGY_CONFIGS[currentStyle].name} trades, we target a minimum 1:2 risk-reward ratio. This means for every $1 risked, we aim to gain $2. Current signals show ratios between 1:2 and 1:3.5, which aligns with disciplined risk management.`;
  }
  
  // Check for confidence questions
  if (lowerMsg.includes('confidence') || lowerMsg.includes('how sure')) {
    return `Confidence scores (65-95%) combine multiple factors: trend alignment, volume confirmation, support/resistance quality, and historical pattern success. Higher confidence doesn't guarantee profit—it indicates stronger technical confluence. Always use stops.`;
  }
  
  // Check for specific stock questions
  const stockMatch = userMessage.match(/\b([A-Z]{2,5})\b/);
  if (stockMatch) {
    const symbol = stockMatch[1];
    const signal = recentSignals.find(s => s.stock.symbol === symbol);
    if (signal) {
      return getSignalExplanation(signal);
    }
    return `${symbol} isn't in our current active signals. Would you like me to run a fresh scan for ${symbol} using ${STRATEGY_CONFIGS[currentStyle].name} criteria?`;
  }
  
  // Check for indicator explanations
  if (lowerMsg.includes('indicator') || lowerMsg.includes('rsi') || lowerMsg.includes('macd') || lowerMsg.includes('ema')) {
    return `Our signals combine multiple indicators: EMA crossovers for trend, RSI for momentum extremes, MACD for divergence, and Volume for confirmation. No single indicator is perfect—that's why we require confluence before generating signals.`;
  }
  
  // Check for style comparison
  if (lowerMsg.includes('compare') || lowerMsg.includes('difference') || lowerMsg.includes('vs')) {
    return `**Scalping**: Seconds-minutes, high frequency, tight stops. **Intraday**: Hours, no overnight risk. **Swing**: Days-weeks, captures bigger moves. **Positional**: Weeks-months, fundamental + technical. Choose based on your time availability and risk tolerance.`;
  }
  
  // Check for why/explanation requests
  if (lowerMsg.includes('why') || lowerMsg.includes('explain')) {
    if (recentSignals.length > 0) {
      const topSignal = recentSignals[0];
      return getSignalExplanation(topSignal);
    }
    return `I can explain any active signal in detail. Which stock would you like me to analyze? I can break down the technical rationale, risk parameters, and confidence factors.`;
  }
  
  // Default response
  const defaultResponses = [
    `I can help you understand signals, compare setups, or explain indicators. What would you like to know about ${STRATEGY_CONFIGS[currentStyle].name} trading?`,
    `Ask me about specific stocks, risk management, or why a signal was generated. I'm here to make the analysis transparent.`,
    `Try asking: "Why is NVDA a signal?" or "Show me high confidence setups" or "Explain the risk-reward."`
  ];
  
  return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
};

// Generate initial greeting
export const getInitialGreeting = (style: TradingStyle): string => {
  return `Hello! I'm your trading assistant. I've loaded ${STRATEGY_CONFIGS[style].name} signals. Ask me about any stock, risk parameters, or why a signal was generated.`;
};

// Create a new chat message
export const createMessage = (
  role: 'user' | 'assistant',
  content: string
): ChatMessage => ({
  id: `${role}-${Date.now()}`,
  role,
  content,
  timestamp: new Date()
});
