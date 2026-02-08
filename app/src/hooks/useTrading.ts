import { useState, useEffect, useCallback } from 'react';
import type { TradingStyle, TradeSignal, ChatMessage } from '@/types/trading';
import { generateSignals, updateSignalPrices } from '@/lib/tradingEngine';
import { generateAIResponse, getInitialGreeting, createMessage } from '@/lib/aiChat';

export const useTrading = () => {
  const [selectedStyle, setSelectedStyle] = useState<TradingStyle>('swing');
  const [signals, setSignals] = useState<TradeSignal[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  // Generate initial signals when style changes
  useEffect(() => {
    setIsLoading(true);
    const newSignals = generateSignals(selectedStyle, 6);
    setSignals(newSignals);
    setLastUpdated(new Date());
    
    // Add initial greeting to chat
    const greeting = createMessage('assistant', getInitialGreeting(selectedStyle));
    setChatMessages([greeting]);
    
    setTimeout(() => setIsLoading(false), 500);
  }, [selectedStyle]);

  // Real-time price updates for scalping/intraday
  useEffect(() => {
    if (selectedStyle !== 'scalping' && selectedStyle !== 'intraday') {
      return;
    }

    const interval = setInterval(() => {
      setSignals(prevSignals => 
        prevSignals.map(signal => updateSignalPrices(signal))
      );
      setLastUpdated(new Date());
    }, selectedStyle === 'scalping' ? 3000 : 8000);

    return () => clearInterval(interval);
  }, [selectedStyle]);

  // Refresh signals manually
  const refreshSignals = useCallback(() => {
    setIsLoading(true);
    const newSignals = generateSignals(selectedStyle, 6);
    setSignals(newSignals);
    setLastUpdated(new Date());
    setTimeout(() => setIsLoading(false), 400);
  }, [selectedStyle]);

  // Send chat message
  const sendChatMessage = useCallback((content: string) => {
    const userMessage = createMessage('user', content);
    setChatMessages(prev => [...prev, userMessage]);

    // Generate AI response
    setTimeout(() => {
      const response = generateAIResponse(content, selectedStyle, signals);
      const aiMessage = createMessage('assistant', response);
      setChatMessages(prev => [...prev, aiMessage]);
    }, 600);
  }, [selectedStyle, signals]);

  // Get top signals by confidence
  const topSignals = signals
    .filter(s => s.confidence >= 75)
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 3);

  return {
    selectedStyle,
    setSelectedStyle,
    signals,
    topSignals,
    chatMessages,
    isLoading,
    lastUpdated,
    refreshSignals,
    sendChatMessage
  };
};
