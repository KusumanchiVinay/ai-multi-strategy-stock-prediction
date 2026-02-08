# TradeSignal Pro - Technical Architecture & System Design

## Executive Summary

This document outlines the comprehensive architecture for TradeSignal Pro, an AI-driven stock trading decision-support platform supporting four distinct trading styles: Scalping, Intraday, Swing, and Positional trading. The system prioritizes risk management, transparency, and explainability over guaranteed returns.

---

## 1. System Architecture Overview

### 1.1 High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           CLIENT LAYER (React + TypeScript)                  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │   Hero UI   │  │  Screener   │  │Signal Cards │  │   AI Assistant      │ │
│  │   Section   │  │   Panel     │  │   Grid      │  │   Chat Interface    │ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼ WebSocket / REST
┌─────────────────────────────────────────────────────────────────────────────┐
│                          API GATEWAY (Kong/AWS API GW)                       │
│     Rate Limiting │ Authentication │ Request Routing │ Load Balancing        │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
        ┌─────────────────────────────┼─────────────────────────────┐
        ▼                             ▼                             ▼
┌───────────────┐           ┌─────────────────┐           ┌─────────────────┐
│  SIGNAL       │           │   AI ASSISTANT  │           │  MARKET DATA    │
│  ENGINE       │           │   SERVICE       │           │  SERVICE        │
│  (FastAPI)    │           │   (Python/LLM)  │           │  (Node.js)      │
└───────────────┘           └─────────────────┘           └─────────────────┘
        │                             │                             │
        ▼                             ▼                             ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         STRATEGY ORCHESTRATION LAYER                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │  SCALPING   │  │  INTRADAY   │  │   SWING     │  │    POSITIONAL       │ │
│  │   ENGINE    │  │   ENGINE    │  │   ENGINE    │  │     ENGINE          │ │
│  │  (1-5min)   │  │  (15-60min) │  │  (4H-Daily) │  │  (Weekly-Monthly)   │ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
        ┌─────────────────────────────┼─────────────────────────────┐
        ▼                             ▼                             ▼
┌───────────────┐           ┌─────────────────┐           ┌─────────────────┐
│  ML MODEL     │           │   FEATURE       │           │  RISK           │
│  REPOSITORY   │           │   ENGINEERING   │           │  CALCULATOR     │
│  (MLflow)     │           │   (Spark/Flink) │           │  (Python)       │
└───────────────┘           └─────────────────┘           └─────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              DATA LAYER                                      │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │  Real-Time  │  │  Historical │  │   Signal    │  │    User             │ │
│  │   Cache     │  │   Database  │  │   Store     │  │   Profiles          │ │
│  │  (Redis)    │  │ (TimescaleDB)│  │ (PostgreSQL)│  │  (PostgreSQL)       │ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         MARKET DATA SOURCES                                  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │  WebSocket  │  │   REST      │  │   News      │  │   Alternative       │ │
│  │   Feeds     │  │   APIs      │  │   Feeds     │  │    Data             │ │
│  │(Polygon.io) │  │(AlphaVantage)│  │(Benzinga)   │  │  (Quandl, etc.)     │ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 1.2 Microservices Architecture

| Service | Technology | Responsibility |
|---------|------------|----------------|
| Signal Engine | Python/FastAPI | Core signal generation, strategy execution |
| AI Assistant | Python/LangChain | Natural language processing, explanations |
| Market Data | Node.js/WebSocket | Real-time data ingestion, distribution |
| Risk Manager | Python | Position sizing, portfolio risk calculation |
| Feature Engineering | Apache Spark | Technical indicator computation |
| User Service | Node.js/Express | Authentication, preferences, history |

---

## 2. Data Pipeline Architecture

### 2.1 Real-Time Data Flow (Scalping/Intraday)

```
Market Data Source
       │
       ▼
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Kafka      │────▶│   Flink      │────▶│   Redis      │
│   Stream     │     │  Processing  │     │   Cache      │
│  (Raw Ticks) │     │ (Indicators) │     │ (Hot Data)   │
└──────────────┘     └──────────────┘     └──────────────┘
                                                  │
                          ┌───────────────────────┼───────────────────────┐
                          ▼                       ▼                       ▼
                   ┌──────────────┐      ┌──────────────┐      ┌──────────────┐
                   │   Signal     │      │   WebSocket  │      │   ML         │
                   │   Engine     │      │   Broadcast  │      │   Inference  │
                   └──────────────┘      └──────────────┘      └──────────────┘
```

### 2.2 Update Frequencies by Trading Style

| Trading Style | Data Refresh | Signal Recalculation | WebSocket Push |
|---------------|--------------|---------------------|----------------|
| Scalping | 1-5 seconds | Every tick/batch | Real-time |
| Intraday | 15-60 seconds | Every minute | Sub-second |
| Swing | 4 hours | On close | On signal change |
| Positional | Daily | End of day | Daily digest |

### 2.3 Data Schema

#### Market Data (Time-Series)
```sql
CREATE TABLE market_data (
    symbol VARCHAR(10) NOT NULL,
    timestamp TIMESTAMPTZ NOT NULL,
    open DECIMAL(12,4),
    high DECIMAL(12,4),
    low DECIMAL(12,4),
    close DECIMAL(12,4),
    volume BIGINT,
    vwap DECIMAL(12,4),
    PRIMARY KEY (symbol, timestamp)
) PARTITION BY RANGE (timestamp);

-- Hypertable for TimescaleDB
SELECT create_hypertable('market_data', 'timestamp', chunk_time_interval => INTERVAL '1 day');
```

#### Signal Store
```sql
CREATE TABLE trade_signals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    symbol VARCHAR(10) NOT NULL,
    trading_style VARCHAR(20) NOT NULL,
    direction VARCHAR(10) CHECK (direction IN ('long', 'short')),
    entry_price DECIMAL(12,4) NOT NULL,
    stop_loss DECIMAL(12,4) NOT NULL,
    target_price DECIMAL(12,4) NOT NULL,
    confidence_score DECIMAL(5,2) CHECK (confidence_score BETWEEN 0 AND 100),
    risk_reward_ratio DECIMAL(4,2),
    rationale JSONB,
    technical_indicators JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ,
    status VARCHAR(20) DEFAULT 'active'
);

CREATE INDEX idx_signals_active ON trade_signals(status, trading_style, confidence_score DESC);
```

---

## 3. Strategy Engine Design

### 3.1 Strategy Interface

```python
from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import List, Dict, Optional
from enum import Enum

class TradingStyle(Enum):
    SCALPING = "scalping"
    INTRADAY = "intraday"
    SWING = "swing"
    POSITIONAL = "positional"

class SignalDirection(Enum):
    LONG = "long"
    SHORT = "short"
    NEUTRAL = "neutral"

@dataclass
class Signal:
    symbol: str
    direction: SignalDirection
    entry_price: float
    stop_loss: float
    target_price: float
    confidence: float  # 0-100
    risk_reward: float
    timeframe: str
    rationale: List[str]
    indicators: Dict[str, float]
    timestamp: datetime
    expires_at: datetime

class BaseStrategy(ABC):
    """Abstract base class for all trading strategies"""
    
    def __init__(self, style: TradingStyle, config: Dict):
        self.style = style
        self.config = config
        self.indicators = self._initialize_indicators()
    
    @abstractmethod
    def _initialize_indicators(self) -> Dict:
        """Initialize technical indicators for this strategy"""
        pass
    
    @abstractmethod
    def generate_signal(self, data: pd.DataFrame) -> Optional[Signal]:
        """Generate trading signal from market data"""
        pass
    
    @abstractmethod
    def calculate_confidence(self, data: pd.DataFrame, signal: Signal) -> float:
        """Calculate confidence score for the signal"""
        pass
    
    @abstractmethod
    def validate_signal(self, signal: Signal, portfolio: Dict) -> bool:
        """Validate signal against risk management rules"""
        pass
```

### 3.2 Scalping Strategy Implementation

```python
class ScalpingStrategy(BaseStrategy):
    """
    High-frequency scalping strategy optimized for 1-5 minute timeframes.
    Focuses on microstructure, order flow, and rapid momentum shifts.
    """
    
    def __init__(self, config: Dict = None):
        default_config = {
            'ema_fast': 9,
            'ema_slow': 21,
            'rsi_period': 7,
            'rsi_overbought': 70,
            'rsi_oversold': 30,
            'volume_threshold': 1.5,  # 1.5x average volume
            'atr_multiplier_sl': 0.5,
            'atr_multiplier_tp': 1.0,
            'min_confidence': 75,
            'max_hold_time': 300,  # 5 minutes in seconds
        }
        super().__init__(TradingStyle.SCALPING, {**default_config, **(config or {})})
    
    def _initialize_indicators(self) -> Dict:
        return {
            'ema_fast': EMAIndicator(period=self.config['ema_fast']),
            'ema_slow': EMAIndicator(period=self.config['ema_slow']),
            'rsi': RSIIndicator(period=self.config['rsi_period']),
            'atr': ATRIndicator(period=14),
            'volume_sma': SMAIndicator(period=20, field='volume'),
            'bollinger': BollingerBandsIndicator(period=20, std_dev=2),
        }
    
    def generate_signal(self, data: pd.DataFrame) -> Optional[Signal]:
        """
        Generate scalping signal based on:
        1. EMA crossover (fast > slow for long, vice versa for short)
        2. RSI confirmation (not overbought/oversold)
        3. Volume confirmation (above average)
        4. Price action near Bollinger Bands
        """
        if len(data) < 30:
            return None
        
        current = data.iloc[-1]
        prev = data.iloc[-2]
        
        # Calculate indicators
        ema_fast = self.indicators['ema_fast'].calculate(data['close'])
        ema_slow = self.indicators['ema_slow'].calculate(data['close'])
        rsi = self.indicators['rsi'].calculate(data['close'])
        atr = self.indicators['atr'].calculate(data)
        volume_sma = self.indicators['volume_sma'].calculate(data['volume'])
        bb = self.indicators['bollinger'].calculate(data['close'])
        
        # Determine direction
        direction = None
        rationale = []
        
        # Long conditions
        if (ema_fast.iloc[-1] > ema_slow.iloc[-1] and 
            ema_fast.iloc[-2] <= ema_slow.iloc[-2]):  # Bullish crossover
            if rsi.iloc[-1] < self.config['rsi_overbought']:
                if current['volume'] > volume_sma.iloc[-1] * self.config['volume_threshold']:
                    direction = SignalDirection.LONG
                    rationale.extend([
                        f"EMA{self.config['ema_fast']} crossed above EMA{self.config['ema_slow']}",
                        f"RSI at {rsi.iloc[-1]:.1f} (not overbought)",
                        f"Volume {current['volume']/volume_sma.iloc[-1]:.1f}x above average",
                        "Momentum alignment bullish"
                    ])
        
        # Short conditions
        elif (ema_fast.iloc[-1] < ema_slow.iloc[-1] and 
              ema_fast.iloc[-2] >= ema_slow.iloc[-2]):  # Bearish crossover
            if rsi.iloc[-1] > self.config['rsi_oversold']:
                if current['volume'] > volume_sma.iloc[-1] * self.config['volume_threshold']:
                    direction = SignalDirection.SHORT
                    rationale.extend([
                        f"EMA{self.config['ema_fast']} crossed below EMA{self.config['ema_slow']}",
                        f"RSI at {rsi.iloc[-1]:.1f} (not oversold)",
                        f"Volume {current['volume']/volume_sma.iloc[-1]:.1f}x above average",
                        "Momentum alignment bearish"
                    ])
        
        if not direction:
            return None
        
        # Calculate price levels
        current_price = current['close']
        atr_value = atr.iloc[-1]
        
        if direction == SignalDirection.LONG:
            entry = current_price
            stop_loss = entry - (atr_value * self.config['atr_multiplier_sl'])
            target = entry + (atr_value * self.config['atr_multiplier_tp'])
        else:
            entry = current_price
            stop_loss = entry + (atr_value * self.config['atr_multiplier_sl'])
            target = entry - (atr_value * self.config['atr_multiplier_tp'])
        
        # Calculate risk-reward
        risk = abs(entry - stop_loss)
        reward = abs(target - entry)
        risk_reward = reward / risk if risk > 0 else 0
        
        # Build signal
        signal = Signal(
            symbol=current['symbol'],
            direction=direction,
            entry_price=round(entry, 2),
            stop_loss=round(stop_loss, 2),
            target_price=round(target, 2),
            confidence=0,  # Will be calculated
            risk_reward=round(risk_reward, 2),
            timeframe="1-5 min",
            rationale=rationale,
            indicators={
                'ema_fast': ema_fast.iloc[-1],
                'ema_slow': ema_slow.iloc[-1],
                'rsi': rsi.iloc[-1],
                'atr': atr_value,
                'volume_ratio': current['volume'] / volume_sma.iloc[-1]
            },
            timestamp=datetime.now(),
            expires_at=datetime.now() + timedelta(seconds=self.config['max_hold_time'])
        )
        
        # Calculate confidence
        signal.confidence = self.calculate_confidence(data, signal)
        
        return signal if signal.confidence >= self.config['min_confidence'] else None
    
    def calculate_confidence(self, data: pd.DataFrame, signal: Signal) -> float:
        """
        Confidence scoring based on:
        - Trend strength (ADX) (25%)
        - Volume confirmation (25%)
        - RSI position (20%)
        - Price action quality (20%)
        - Market regime alignment (10%)
        """
        scores = []
        
        # Trend strength (using ADX if available, else use EMA slope)
        ema_fast = self.indicators['ema_fast'].calculate(data['close'])
        ema_slope = (ema_fast.iloc[-1] - ema_fast.iloc[-5]) / ema_fast.iloc[-5] * 100
        trend_score = min(abs(ema_slope) * 10, 25)
        scores.append(trend_score)
        
        # Volume confirmation
        volume_sma = self.indicators['volume_sma'].calculate(data['volume'])
        volume_ratio = data['volume'].iloc[-1] / volume_sma.iloc[-1]
        volume_score = min((volume_ratio - 1) * 25, 25)
        scores.append(volume_score)
        
        # RSI position (optimal is 40-60 for long, 60-40 for short)
        rsi = self.indicators['rsi'].calculate(data['close']).iloc[-1]
        if signal.direction == SignalDirection.LONG:
            rsi_score = 20 - abs(rsi - 50) * 0.4 if rsi < 70 else 0
        else:
            rsi_score = 20 - abs(rsi - 50) * 0.4 if rsi > 30 else 0
        scores.append(max(rsi_score, 0))
        
        # Price action quality (distance from BB)
        bb = self.indicators['bollinger'].calculate(data['close'])
        current_price = data['close'].iloc[-1]
        bb_position = (current_price - bb['lower'].iloc[-1]) / (bb['upper'].iloc[-1] - bb['lower'].iloc[-1])
        
        if signal.direction == SignalDirection.LONG:
            pa_score = (1 - bb_position) * 20 if bb_position < 0.5 else (1 - bb_position) * 10
        else:
            pa_score = bb_position * 20 if bb_position > 0.5 else bb_position * 10
        scores.append(max(pa_score, 0))
        
        # Market regime (simplified - would use volatility regime)
        atr = self.indicators['atr'].calculate(data).iloc[-1]
        atr_percent = atr / current_price * 100
        regime_score = 10 if 0.5 < atr_percent < 2.0 else 5
        scores.append(regime_score)
        
        return sum(scores)
```

### 3.3 Intraday Strategy Implementation

```python
class IntradayStrategy(BaseStrategy):
    """
    Intraday trading strategy for 15-60 minute timeframes.
    Uses VWAP, pivot points, and session-based analysis.
    """
    
    def __init__(self, config: Dict = None):
        default_config = {
            'vwap_period': None,  # Session VWAP
            'pivot_lookback': 5,
            'macd_fast': 12,
            'macd_slow': 26,
            'macd_signal': 9,
            'atr_multiplier_sl': 1.0,
            'atr_multiplier_tp': 2.0,
            'min_confidence': 70,
            'session_start': time(9, 30),  # Market open
            'session_end': time(16, 0),     # Market close
        }
        super().__init__(TradingStyle.INTRADAY, {**default_config, **(config or {})})
    
    def _initialize_indicators(self) -> Dict:
        return {
            'vwap': VWAPIndicator(),
            'macd': MACDIndicator(
                fast=self.config['macd_fast'],
                slow=self.config['macd_slow'],
                signal=self.config['macd_signal']
            ),
            'atr': ATRIndicator(period=14),
            'pivots': PivotPointsIndicator(),
            'volume_profile': VolumeProfileIndicator(bins=24),
        }
    
    def generate_signal(self, data: pd.DataFrame) -> Optional[Signal]:
        """
        Generate intraday signal based on:
        1. VWAP position (price above/below VWAP)
        2. MACD momentum
        3. Pivot point levels
        4. Volume profile nodes
        """
        if len(data) < 50:
            return None
        
        current = data.iloc[-1]
        
        # Calculate indicators
        vwap = self.indicators['vwap'].calculate(data)
        macd = self.indicators['macd'].calculate(data['close'])
        atr = self.indicators['atr'].calculate(data)
        pivots = self.indicators['pivots'].calculate(data)
        
        current_price = current['close']
        vwap_value = vwap.iloc[-1]
        
        direction = None
        rationale = []
        
        # Long: Price above VWAP + MACD bullish + near support
        if (current_price > vwap_value and 
            macd['histogram'].iloc[-1] > 0 and
            macd['histogram'].iloc[-2] <= 0):  # MACD histogram turning positive
            
            # Check if near pivot support
            if current_price <= pivots['s1'] * 1.005:  # Within 0.5% of S1
                direction = SignalDirection.LONG
                rationale.extend([
                    f"Price ${current_price:.2f} above VWAP ${vwap_value:.2f}",
                    "MACD histogram turned positive",
                    f"Price near S1 pivot support at ${pivots['s1']:.2f}",
                    "Intraday trend alignment bullish"
                ])
        
        # Short: Price below VWAP + MACD bearish + near resistance
        elif (current_price < vwap_value and 
              macd['histogram'].iloc[-1] < 0 and
              macd['histogram'].iloc[-2] >= 0):
            
            if current_price >= pivots['r1'] * 0.995:
                direction = SignalDirection.SHORT
                rationale.extend([
                    f"Price ${current_price:.2f} below VWAP ${vwap_value:.2f}",
                    "MACD histogram turned negative",
                    f"Price near R1 pivot resistance at ${pivots['r1']:.2f}",
                    "Intraday trend alignment bearish"
                ])
        
        if not direction:
            return None
        
        # Calculate levels
        atr_value = atr.iloc[-1]
        
        if direction == SignalDirection.LONG:
            entry = current_price
            stop_loss = max(entry - (atr_value * self.config['atr_multiplier_sl']), pivots['s2'])
            target = min(entry + (atr_value * self.config['atr_multiplier_tp']), pivots['r1'])
        else:
            entry = current_price
            stop_loss = min(entry + (atr_value * self.config['atr_multiplier_sl']), pivots['r2'])
            target = max(entry - (atr_value * self.config['atr_multiplier_tp']), pivots['s1'])
        
        risk = abs(entry - stop_loss)
        reward = abs(target - entry)
        risk_reward = reward / risk if risk > 0 else 0
        
        signal = Signal(
            symbol=current['symbol'],
            direction=direction,
            entry_price=round(entry, 2),
            stop_loss=round(stop_loss, 2),
            target_price=round(target, 2),
            confidence=0,
            risk_reward=round(risk_reward, 2),
            timeframe="15-60 min",
            rationale=rationale,
            indicators={
                'vwap': vwap_value,
                'macd_line': macd['macd'].iloc[-1],
                'macd_signal': macd['signal'].iloc[-1],
                'macd_histogram': macd['histogram'].iloc[-1],
                'pivot_s1': pivots['s1'],
                'pivot_r1': pivots['r1'],
                'atr': atr_value
            },
            timestamp=datetime.now(),
            expires_at=datetime.combine(date.today(), self.config['session_end'])
        )
        
        signal.confidence = self.calculate_confidence(data, signal)
        return signal if signal.confidence >= self.config['min_confidence'] else None
```

### 3.4 Swing Strategy Implementation

```python
class SwingStrategy(BaseStrategy):
    """
    Swing trading strategy for 4H-Daily timeframes.
    Focuses on trend following, pullback entries, and multi-day holds.
    """
    
    def __init__(self, config: Dict = None):
        default_config = {
            'trend_ema': 50,
            'swing_ema': 20,
            'rsi_period': 14,
            'adx_period': 14,
            'min_adx': 25,  # Minimum trend strength
            'fib_levels': [0.382, 0.5, 0.618],
            'atr_multiplier_sl': 1.5,
            'atr_multiplier_tp': 3.0,
            'min_confidence': 65,
        }
        super().__init__(TradingStyle.SWING, {**default_config, **(config or {})})
    
    def _initialize_indicators(self) -> Dict:
        return {
            'ema_trend': EMAIndicator(period=self.config['trend_ema']),
            'ema_swing': EMAIndicator(period=self.config['swing_ema']),
            'rsi': RSIIndicator(period=self.config['rsi_period']),
            'adx': ADXIndicator(period=self.config['adx_period']),
            'atr': ATRIndicator(period=14),
            'volume_sma': SMAIndicator(period=20, field='volume'),
        }
    
    def generate_signal(self, data: pd.DataFrame) -> Optional[Signal]:
        """
        Generate swing signal based on:
        1. Trend direction (price vs 50 EMA)
        2. Pullback to 20 EMA or Fibonacci levels
        3. ADX > 25 (strong trend)
        4. RSI confirmation
        """
        if len(data) < 100:
            return None
        
        current = data.iloc[-1]
        current_price = current['close']
        
        # Calculate indicators
        ema_trend = self.indicators['ema_trend'].calculate(data['close'])
        ema_swing = self.indicators['ema_swing'].calculate(data['close'])
        rsi = self.indicators['rsi'].calculate(data['close'])
        adx = self.indicators['adx'].calculate(data)
        atr = self.indicators['atr'].calculate(data)
        volume_sma = self.indicators['volume_sma'].calculate(data['volume'])
        
        direction = None
        rationale = []
        
        # Strong uptrend + pullback to 20 EMA
        if (current_price > ema_trend.iloc[-1] and  # Above trend EMA
            adx['adx'].iloc[-1] > self.config['min_adx'] and  # Strong trend
            current_price < ema_swing.iloc[-1] * 1.02):  # Near or below swing EMA (pullback)
            
            if 40 < rsi.iloc[-1] < 60:  # RSI in neutral zone (not overbought)
                direction = SignalDirection.LONG
                rationale.extend([
                    f"Strong uptrend: Price above EMA{self.config['trend_ema']}",
                    f"ADX at {adx['adx'].iloc[-1]:.1f} (trend strength confirmed)",
                    f"Pullback to EMA{self.config['swing_ema']}",
                    f"RSI at {rsi.iloc[-1]:.1f} (neutral, room to move)",
                    "Volume profile supports continuation"
                ])
        
        # Strong downtrend + pullback to 20 EMA
        elif (current_price < ema_trend.iloc[-1] and
              adx['adx'].iloc[-1] > self.config['min_adx'] and
              current_price > ema_swing.iloc[-1] * 0.98):
            
            if 40 < rsi.iloc[-1] < 60:
                direction = SignalDirection.SHORT
                rationale.extend([
                    f"Strong downtrend: Price below EMA{self.config['trend_ema']}",
                    f"ADX at {adx['adx'].iloc[-1]:.1f} (trend strength confirmed)",
                    f"Pullback to EMA{self.config['swing_ema']}",
                    f"RSI at {rsi.iloc[-1]:.1f} (neutral, room to move)",
                    "Volume profile supports continuation"
                ])
        
        if not direction:
            return None
        
        # Calculate Fibonacci-based levels
        recent_high = data['high'].tail(20).max()
        recent_low = data['low'].tail(20).min()
        fib_range = recent_high - recent_low
        
        atr_value = atr.iloc[-1]
        
        if direction == SignalDirection.LONG:
            entry = current_price
            # Stop below recent low or ATR-based
            stop_loss = min(entry - (atr_value * self.config['atr_multiplier_sl']), 
                           recent_low - (atr_value * 0.5))
            # Target at 1.618 extension or ATR-based
            target = entry + (atr_value * self.config['atr_multiplier_tp'])
        else:
            entry = current_price
            stop_loss = max(entry + (atr_value * self.config['atr_multiplier_sl']),
                           recent_high + (atr_value * 0.5))
            target = entry - (atr_value * self.config['atr_multiplier_tp'])
        
        risk = abs(entry - stop_loss)
        reward = abs(target - entry)
        risk_reward = reward / risk if risk > 0 else 0
        
        signal = Signal(
            symbol=current['symbol'],
            direction=direction,
            entry_price=round(entry, 2),
            stop_loss=round(stop_loss, 2),
            target_price=round(target, 2),
            confidence=0,
            risk_reward=round(risk_reward, 2),
            timeframe="4H-Daily",
            rationale=rationale,
            indicators={
                f'ema_{self.config["trend_ema"]}': ema_trend.iloc[-1],
                f'ema_{self.config["swing_ema"]}': ema_swing.iloc[-1],
                'rsi': rsi.iloc[-1],
                'adx': adx['adx'].iloc[-1],
                'di_plus': adx['di_plus'].iloc[-1],
                'di_minus': adx['di_minus'].iloc[-1],
                'atr': atr_value,
                'recent_high': recent_high,
                'recent_low': recent_low
            },
            timestamp=datetime.now(),
            expires_at=datetime.now() + timedelta(days=10)
        )
        
        signal.confidence = self.calculate_confidence(data, signal)
        return signal if signal.confidence >= self.config['min_confidence'] else None
```

### 3.5 Positional Strategy Implementation

```python
class PositionalStrategy(BaseStrategy):
    """
    Positional trading strategy for Weekly-Monthly timeframes.
    Combines fundamental filtering with long-term technical analysis.
    """
    
    def __init__(self, config: Dict = None):
        default_config = {
            'long_term_ma': 200,
            'medium_term_ma': 50,
            'rsi_period': 14,
            'min_rsi': 40,
            'max_rsi': 70,
            'atr_multiplier_sl': 2.0,
            'atr_multiplier_tp': 5.0,
            'min_confidence': 60,
            'fundamental_filters': {
                'min_market_cap': 10e9,  # $10B
                'min_avg_volume': 1e6,   # 1M shares
            }
        }
        super().__init__(TradingStyle.POSITIONAL, {**default_config, **(config or {})})
    
    def _initialize_indicators(self) -> Dict:
        return {
            'sma_200': SMAIndicator(period=self.config['long_term_ma']),
            'sma_50': SMAIndicator(period=self.config['medium_term_ma']),
            'rsi': RSIIndicator(period=self.config['rsi_period']),
            'atr': ATRIndicator(period=14),
            'ichimoku': IchimokuIndicator(),
        }
    
    def generate_signal(self, data: pd.DataFrame, fundamentals: Dict = None) -> Optional[Signal]:
        """
        Generate positional signal based on:
        1. Long-term trend (200 SMA)
        2. Medium-term momentum (50 SMA)
        3. Ichimoku cloud analysis
        4. Fundamental filters (market cap, sector strength)
        """
        if len(data) < 250:
            return None
        
        current = data.iloc[-1]
        current_price = current['close']
        
        # Fundamental filter check
        if fundamentals:
            if fundamentals.get('market_cap', 0) < self.config['fundamental_filters']['min_market_cap']:
                return None
            if fundamentals.get('avg_volume', 0) < self.config['fundamental_filters']['min_avg_volume']:
                return None
        
        # Calculate indicators
        sma_200 = self.indicators['sma_200'].calculate(data['close'])
        sma_50 = self.indicators['sma_50'].calculate(data['close'])
        rsi = self.indicators['rsi'].calculate(data['close'])
        atr = self.indicators['atr'].calculate(data)
        ichimoku = self.indicators['ichimoku'].calculate(data)
        
        direction = None
        rationale = []
        
        # Golden Cross setup (50 SMA crossing above 200 SMA)
        if (sma_50.iloc[-1] > sma_200.iloc[-1] and
            current_price > sma_50.iloc[-1] and
            self.config['min_rsi'] < rsi.iloc[-1] < self.config['max_rsi'] and
            current_price > ichimoku['cloud_top'].iloc[-1]):  # Above Ichimoku cloud
            
            direction = SignalDirection.LONG
            rationale.extend([
                f"Golden Cross: SMA50 above SMA200",
                f"Price above both moving averages",
                f"RSI at {rsi.iloc[-1]:.1f} (healthy momentum)",
                "Price above Ichimoku cloud (bullish)",
                "Fundamental strength confirmed" if fundamentals else "Technical setup only"
            ])
        
        # Death Cross setup
        elif (sma_50.iloc[-1] < sma_200.iloc[-1] and
              current_price < sma_50.iloc[-1] and
              self.config['min_rsi'] < rsi.iloc[-1] < self.config['max_rsi'] and
              current_price < ichimoku['cloud_bottom'].iloc[-1]):
            
            direction = SignalDirection.SHORT
            rationale.extend([
                f"Death Cross: SMA50 below SMA200",
                f"Price below both moving averages",
                f"RSI at {rsi.iloc[-1]:.1f} (healthy momentum)",
                "Price below Ichimoku cloud (bearish)",
                "Fundamental weakness confirmed" if fundamentals else "Technical setup only"
            ])
        
        if not direction:
            return None
        
        atr_value = atr.iloc[-1]
        
        if direction == SignalDirection.LONG:
            entry = current_price
            stop_loss = max(sma_200.iloc[-1], entry - (atr_value * self.config['atr_multiplier_sl']))
            target = entry + (atr_value * self.config['atr_multiplier_tp'])
        else:
            entry = current_price
            stop_loss = min(sma_200.iloc[-1], entry + (atr_value * self.config['atr_multiplier_sl']))
            target = entry - (atr_value * self.config['atr_multiplier_tp'])
        
        risk = abs(entry - stop_loss)
        reward = abs(target - entry)
        risk_reward = reward / risk if risk > 0 else 0
        
        signal = Signal(
            symbol=current['symbol'],
            direction=direction,
            entry_price=round(entry, 2),
            stop_loss=round(stop_loss, 2),
            target_price=round(target, 2),
            confidence=0,
            risk_reward=round(risk_reward, 2),
            timeframe="Weekly-Monthly",
            rationale=rationale,
            indicators={
                'sma_200': sma_200.iloc[-1],
                'sma_50': sma_50.iloc[-1],
                'rsi': rsi.iloc[-1],
                'atr': atr_value,
                'ichimoku_tenkan': ichimoku['tenkan'].iloc[-1],
                'ichimoku_kijun': ichimoku['kijun'].iloc[-1],
                'ichimoku_cloud_top': ichimoku['cloud_top'].iloc[-1],
            },
            timestamp=datetime.now(),
            expires_at=datetime.now() + timedelta(days=90)
        )
        
        signal.confidence = self.calculate_confidence(data, signal)
        return signal if signal.confidence >= self.config['min_confidence'] else None
```

---

## 4. Confidence Scoring Framework

### 4.1 Multi-Factor Confidence Model

```python
@dataclass
class ConfidenceFactors:
    """Individual confidence factor weights and scores"""
    technical_confluence: float = 0.30  # Multiple indicators aligning
    trend_strength: float = 0.20        # ADX, slope analysis
    volume_confirmation: float = 0.15   # Volume vs average
    risk_reward_quality: float = 0.15   # R:R ratio
    market_regime: float = 0.10         # Volatility regime
    time_alignment: float = 0.10        # Time of day/week alignment

class ConfidenceCalculator:
    """Calculate overall confidence score from multiple factors"""
    
    def __init__(self, weights: ConfidenceFactors = None):
        self.weights = weights or ConfidenceFactors()
    
    def calculate(
        self, 
        signal: Signal, 
        market_data: pd.DataFrame,
        indicators: Dict[str, pd.Series]
    ) -> float:
        """
        Calculate confidence score (0-100) based on weighted factors
        """
        scores = {}
        
        # Technical Confluence (30%)
        scores['technical'] = self._score_technical_confluence(signal, indicators)
        
        # Trend Strength (20%)
        scores['trend'] = self._score_trend_strength(market_data, indicators)
        
        # Volume Confirmation (15%)
        scores['volume'] = self._score_volume_confirmation(market_data)
        
        # Risk-Reward Quality (15%)
        scores['risk_reward'] = self._score_risk_reward(signal)
        
        # Market Regime (10%)
        scores['regime'] = self._score_market_regime(market_data, indicators)
        
        # Time Alignment (10%)
        scores['time'] = self._score_time_alignment(signal)
        
        # Weighted sum
        total_score = (
            scores['technical'] * self.weights.technical_confluence +
            scores['trend'] * self.weights.trend_strength +
            scores['volume'] * self.weights.volume_confirmation +
            scores['risk_reward'] * self.weights.risk_reward_quality +
            scores['regime'] * self.weights.market_regime +
            scores['time'] * self.weights.time_alignment
        )
        
        return min(max(total_score * 100, 0), 100)
    
    def _score_technical_confluence(self, signal: Signal, indicators: Dict) -> float:
        """Score based on how many technical indicators align"""
        aligned = 0
        total = 0
        
        # EMA alignment
        if 'ema_fast' in indicators and 'ema_slow' in indicators:
            total += 1
            if signal.direction == SignalDirection.LONG:
                if indicators['ema_fast'].iloc[-1] > indicators['ema_slow'].iloc[-1]:
                    aligned += 1
            else:
                if indicators['ema_fast'].iloc[-1] < indicators['ema_slow'].iloc[-1]:
                    aligned += 1
        
        # RSI position
        if 'rsi' in indicators:
            total += 1
            rsi = indicators['rsi'].iloc[-1]
            if signal.direction == SignalDirection.LONG:
                if 30 < rsi < 70:
                    aligned += 1
            else:
                if 30 < rsi < 70:
                    aligned += 1
        
        # MACD
        if 'macd_histogram' in indicators:
            total += 1
            if signal.direction == SignalDirection.LONG:
                if indicators['macd_histogram'].iloc[-1] > 0:
                    aligned += 1
            else:
                if indicators['macd_histogram'].iloc[-1] < 0:
                    aligned += 1
        
        return aligned / total if total > 0 else 0.5
    
    def _score_trend_strength(self, data: pd.DataFrame, indicators: Dict) -> float:
        """Score based on trend strength (ADX)"""
        if 'adx' not in indicators:
            return 0.5
        
        adx_value = indicators['adx'].iloc[-1] if isinstance(indicators['adx'], pd.Series) else indicators['adx']
        
        # ADX > 25 is considered trending
        if adx_value > 40:
            return 1.0
        elif adx_value > 25:
            return 0.7 + (adx_value - 25) / 50
        else:
            return max(adx_value / 25, 0.1)
    
    def _score_volume_confirmation(self, data: pd.DataFrame) -> float:
        """Score based on volume vs average"""
        if len(data) < 20:
            return 0.5
        
        current_volume = data['volume'].iloc[-1]
        avg_volume = data['volume'].tail(20).mean()
        
        if avg_volume == 0:
            return 0.5
        
        ratio = current_volume / avg_volume
        
        if ratio > 2.0:
            return 1.0
        elif ratio > 1.0:
            return 0.5 + (ratio - 1) * 0.5
        else:
            return max(ratio * 0.5, 0.1)
    
    def _score_risk_reward(self, signal: Signal) -> float:
        """Score based on risk-reward ratio quality"""
        rr = signal.risk_reward
        
        if rr >= 3.0:
            return 1.0
        elif rr >= 2.0:
            return 0.8 + (rr - 2) * 0.2
        elif rr >= 1.5:
            return 0.6 + (rr - 1.5) * 0.4
        elif rr >= 1.0:
            return 0.3 + (rr - 1) * 0.6
        else:
            return max(rr * 0.3, 0.1)
    
    def _score_market_regime(self, data: pd.DataFrame, indicators: Dict) -> float:
        """Score based on current market volatility regime"""
        if 'atr' not in indicators:
            return 0.5
        
        atr_value = indicators['atr'].iloc[-1] if isinstance(indicators['atr'], pd.Series) else indicators['atr']
        current_price = data['close'].iloc[-1]
        
        atr_percent = (atr_value / current_price) * 100
        
        # Optimal regime: 1-3% daily ATR for most stocks
        if 1.0 <= atr_percent <= 3.0:
            return 1.0
        elif atr_percent < 1.0:
            return max(atr_percent, 0.3)
        else:
            return max(3.0 / atr_percent, 0.3)
    
    def _score_time_alignment(self, signal: Signal) -> float:
        """Score based on time of day/week alignment with strategy"""
        now = datetime.now()
        
        # Avoid signals near market close for intraday/scalping
        if signal.timeframe in ["1-5 min", "15-60 min"]:
            market_close = now.replace(hour=15, minute=30)
            if now > market_close:
                return 0.3
            elif now > market_close.replace(hour=15, minute=0):
                return 0.6
        
        # Friday afternoon caution for swing/positional
        if signal.timeframe in ["4H-Daily", "Weekly-Monthly"]:
            if now.weekday() == 4 and now.hour >= 14:
                return 0.7
        
        return 1.0
```

---

## 5. AI Assistant Architecture

### 5.1 LLM-Based Explanation Engine

```python
from langchain import OpenAI, LLMChain, PromptTemplate
from langchain.memory import ConversationBufferMemory

class AIAssistant:
    """
    AI Trading Assistant powered by LLM for natural language explanations
    and interactive support.
    """
    
    def __init__(self, api_key: str):
        self.llm = OpenAI(
            temperature=0.3,  # Lower temperature for more factual responses
            model_name="gpt-4",
            api_key=api_key
        )
        
        self.memory = ConversationBufferMemory(
            memory_key="chat_history",
            return_messages=True
        )
        
        self.explanation_prompt = PromptTemplate(
            input_variables=["signal", "indicators", "trading_style"],
            template="""
            You are an expert trading assistant. Explain the following trade signal in clear, 
            simple language that a non-expert can understand.
            
            Trading Style: {trading_style}
            
            Signal Details:
            {signal}
            
            Technical Indicators:
            {indicators}
            
            Provide:
            1. A brief summary of what this signal means
            2. Why the system generated this signal (key factors)
            3. What the confidence score represents
            4. Key risks to be aware of
            5. Any important caveats
            
            Keep it concise but informative. Avoid jargon where possible, or explain it simply.
            """
        )
        
        self.recommendation_prompt = PromptTemplate(
            input_variables=["trading_style", "market_conditions", "user_preferences"],
            template="""
            You are an expert trading assistant. Recommend stocks that match the user's 
            selected trading strategy.
            
            Trading Style: {trading_style}
            Current Market Conditions: {market_conditions}
            User Preferences: {user_preferences}
            
            Provide:
            1. 3-5 stock recommendations with brief rationale
            2. Why each fits the selected strategy
            3. Key technical factors supporting each recommendation
            4. Risk considerations for each
            
            Always include a disclaimer that these are educational recommendations only.
            """
        )
        
        self.qa_prompt = PromptTemplate(
            input_variables=["question", "context", "trading_style"],
            template="""
            You are an expert trading assistant. Answer the user's question accurately 
            and helpfully.
            
            Trading Style Context: {trading_style}
            Available Context: {context}
            
            User Question: {question}
            
            Provide a clear, accurate answer. If you don't have enough information, 
            say so honestly. Always prioritize risk awareness and educational value.
            """
        )
    
    def explain_signal(self, signal: Signal) -> str:
        """Generate natural language explanation for a trade signal"""
        chain = LLMChain(llm=self.llm, prompt=self.explanation_prompt)
        
        response = chain.run(
            signal=self._format_signal(signal),
            indicators=json.dumps(signal.indicators, indent=2),
            trading_style=signal.timeframe
        )
        
        return response
    
    def recommend_stocks(
        self, 
        trading_style: TradingStyle,
        market_conditions: Dict,
        user_preferences: Dict = None
    ) -> List[Dict]:
        """Generate stock recommendations based on strategy"""
        chain = LLMChain(llm=self.llm, prompt=self.recommendation_prompt)
        
        response = chain.run(
            trading_style=trading_style.value,
            market_conditions=json.dumps(market_conditions),
            user_preferences=json.dumps(user_preferences or {})
        )
        
        # Parse recommendations (would use more structured output in production)
        return self._parse_recommendations(response)
    
    def answer_question(
        self, 
        question: str, 
        context: Dict,
        trading_style: TradingStyle
    ) -> str:
        """Answer user questions about signals, indicators, and risks"""
        chain = LLMChain(
            llm=self.llm, 
            prompt=self.qa_prompt,
            memory=self.memory
        )
        
        response = chain.run(
            question=question,
            context=json.dumps(context),
            trading_style=trading_style.value
        )
        
        return response
    
    def _format_signal(self, signal: Signal) -> str:
        """Format signal for LLM consumption"""
        return f"""
        Symbol: {signal.symbol}
        Direction: {signal.direction.value.upper()}
        Entry Price: ${signal.entry_price:.2f}
        Stop Loss: ${signal.stop_loss:.2f}
        Target Price: ${signal.target_price:.2f}
        Confidence: {signal.confidence:.1f}%
        Risk-Reward: 1:{signal.risk_reward:.1f}
        Rationale: {', '.join(signal.rationale)}
        """
    
    def _parse_recommendations(self, response: str) -> List[Dict]:
        """Parse LLM response into structured recommendations"""
        # Simplified parsing - would use structured output in production
        recommendations = []
        # Implementation would parse the text response
        return recommendations
```

### 5.2 RAG-Based Knowledge System

```python
from langchain.embeddings import OpenAIEmbeddings
from langchain.vectorstores import Pinecone
from langchain.text_splitter import RecursiveCharacterTextSplitter

class TradingKnowledgeBase:
    """
    Retrieval-Augmented Generation system for trading knowledge.
    Provides context-aware answers based on technical analysis concepts,
    risk management principles, and platform documentation.
    """
    
    def __init__(self, pinecone_api_key: str, openai_api_key: str):
        self.embeddings = OpenAIEmbeddings(api_key=openai_api_key)
        self.vectorstore = Pinecone.from_existing_index(
            index_name="trading-knowledge",
            embedding=self.embeddings
        )
        
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=200
        )
    
    def add_documentation(self, documents: List[str]):
        """Add platform documentation to knowledge base"""
        chunks = self.text_splitter.split_documents(documents)
        self.vectorstore.add_documents(chunks)
    
    def query(self, question: str, trading_style: TradingStyle = None) -> Dict:
        """
        Query knowledge base for relevant context.
        Returns relevant documents and confidence score.
        """
        # Enhance query with trading style context
        enhanced_query = question
        if trading_style:
            enhanced_query = f"[{trading_style.value}] {question}"
        
        # Retrieve relevant documents
        docs = self.vectorstore.similarity_search(
            enhanced_query,
            k=5,
            filter={"category": trading_style.value} if trading_style else None
        )
        
        # Calculate retrieval confidence
        scores = [doc.metadata.get('score', 0.8) for doc in docs]
        avg_score = sum(scores) / len(scores) if scores else 0
        
        return {
            'documents': docs,
            'retrieval_confidence': avg_score,
            'context': '\n\n'.join([doc.page_content for doc in docs])
        }
```

---

## 6. Risk Management Framework

### 6.1 Position Sizing Calculator

```python
@dataclass
class RiskParameters:
    """User-defined risk parameters"""
    account_balance: float
    max_risk_per_trade: float = 0.02  # 2% of account
    max_risk_per_day: float = 0.06     # 6% daily limit
    max_open_positions: int = 5
    max_correlation: float = 0.7       # Maximum correlation between positions

class PositionSizer:
    """Calculate appropriate position sizes based on risk parameters"""
    
    def __init__(self, risk_params: RiskParameters):
        self.risk_params = risk_params
        self.daily_risk_used = 0.0
    
    def calculate_position_size(
        self, 
        signal: Signal, 
        current_positions: List[Dict] = None
    ) -> Dict:
        """
        Calculate position size based on:
        1. Account risk limits
        2. Signal stop-loss distance
        3. Current portfolio exposure
        """
        # Calculate dollar risk per trade
        max_dollar_risk = self.risk_params.account_balance * self.risk_params.max_risk_per_trade
        
        # Check daily risk limit
        remaining_daily_risk = (
            self.risk_params.account_balance * self.risk_params.max_risk_per_day - 
            self.daily_risk_used
        )
        
        if remaining_daily_risk <= 0:
            return {
                'valid': False,
                'reason': 'Daily risk limit reached',
                'position_size': 0,
                'dollar_risk': 0
            }
        
        dollar_risk = min(max_dollar_risk, remaining_daily_risk)
        
        # Calculate position size based on stop distance
        stop_distance = abs(signal.entry_price - signal.stop_loss)
        
        if stop_distance == 0:
            return {
                'valid': False,
                'reason': 'Invalid stop-loss distance',
                'position_size': 0,
                'dollar_risk': 0
            }
        
        position_size = dollar_risk / stop_distance
        
        # Check position count limit
        current_count = len(current_positions) if current_positions else 0
        if current_count >= self.risk_params.max_open_positions:
            return {
                'valid': False,
                'reason': 'Maximum open positions reached',
                'position_size': 0,
                'dollar_risk': 0
            }
        
        # Check correlation (simplified - would use actual correlation matrix)
        if current_positions:
            correlated = sum(1 for p in current_positions if p['symbol'] == signal.symbol)
            if correlated > 0:
                return {
                    'valid': False,
                    'reason': f'Already have position in {signal.symbol}',
                    'position_size': 0,
                    'dollar_risk': 0
                }
        
        return {
            'valid': True,
            'reason': None,
            'position_size': int(position_size),
            'dollar_risk': dollar_risk,
            'risk_percent': (dollar_risk / self.risk_params.account_balance) * 100
        }
    
    def update_daily_risk(self, realized_pnl: float):
        """Update daily risk usage based on realized P&L"""
        if realized_pnl < 0:
            self.daily_risk_used += abs(realized_pnl)
    
    def reset_daily_risk(self):
        """Reset daily risk counter (call at market open)"""
        self.daily_risk_used = 0.0
```

### 6.2 Risk Dashboard

```python
class RiskDashboard:
    """
    Real-time risk monitoring and alerting system.
    Tracks portfolio-level risk metrics and generates alerts.
    """
    
    def __init__(self):
        self.alerts = []
        self.risk_metrics = {}
    
    def calculate_portfolio_risk(
        self, 
        positions: List[Dict],
        market_data: Dict[str, pd.DataFrame]
    ) -> Dict:
        """
        Calculate portfolio-level risk metrics:
        - Total exposure
        - Beta to market
        - Sector concentration
        - Value at Risk (VaR)
        """
        metrics = {
            'total_exposure': 0,
            'total_risk': 0,
            'sector_exposure': defaultdict(float),
            'beta_adjusted_exposure': 0,
            'var_95': 0,
            'var_99': 0
        }
        
        for position in positions:
            symbol = position['symbol']
            size = position['size']
            entry = position['entry_price']
            
            exposure = size * entry
            metrics['total_exposure'] += exposure
            
            # Sector exposure
            sector = position.get('sector', 'Unknown')
            metrics['sector_exposure'][sector] += exposure
            
            # Calculate position VaR
            if symbol in market_data:
                returns = market_data[symbol]['close'].pct_change().dropna()
                if len(returns) > 30:
                    position_var = self._calculate_var(returns, size * entry)
                    metrics['var_95'] += position_var['var_95']
                    metrics['var_99'] += position_var['var_99']
        
        # Check concentration limits
        max_sector_exposure = max(metrics['sector_exposure'].values()) if metrics['sector_exposure'] else 0
        metrics['max_sector_concentration'] = (
            max_sector_exposure / metrics['total_exposure'] * 100 
            if metrics['total_exposure'] > 0 else 0
        )
        
        self.risk_metrics = metrics
        return metrics
    
    def _calculate_var(self, returns: pd.Series, position_value: float) -> Dict:
        """Calculate Value at Risk using historical simulation"""
        var_95 = np.percentile(returns, 5) * position_value
        var_99 = np.percentile(returns, 1) * position_value
        
        return {
            'var_95': abs(var_95),
            'var_99': abs(var_99)
        }
    
    def check_risk_limits(self, risk_params: RiskParameters) -> List[Dict]:
        """Check if current risk metrics exceed limits"""
        alerts = []
        
        # Check sector concentration
        if self.risk_metrics.get('max_sector_concentration', 0) > 30:
            alerts.append({
                'level': 'warning',
                'type': 'sector_concentration',
                'message': f"Sector concentration at {self.risk_metrics['max_sector_concentration']:.1f}% exceeds 30% limit"
            })
        
        # Check VaR limits
        var_limit = risk_params.account_balance * 0.05  # 5% VaR limit
        if self.risk_metrics.get('var_95', 0) > var_limit:
            alerts.append({
                'level': 'critical',
                'type': 'var_limit',
                'message': f"Portfolio VaR (95%) at ${self.risk_metrics['var_95']:,.2f} exceeds limit"
            })
        
        self.alerts = alerts
        return alerts
```

---

## 7. Real-Time Data Infrastructure

### 7.1 WebSocket Architecture

```python
import asyncio
import websockets
import json
from typing import Set, Dict

class MarketDataWebSocket:
    """
    WebSocket server for real-time market data distribution.
    Supports different update frequencies per trading style.
    """
    
    def __init__(self):
        self.clients: Dict[str, Set[websockets.WebSocketServerProtocol]] = {
            'scalping': set(),
            'intraday': set(),
            'swing': set(),
            'positional': set()
        }
        self.subscriptions: Dict[websockets.WebSocketServerProtocol, Set[str]] = {}
    
    async def register(self, websocket: websockets.WebSocketServerProtocol, trading_style: str):
        """Register a new client connection"""
        if trading_style in self.clients:
            self.clients[trading_style].add(websocket)
            self.subscriptions[websocket] = set()
    
    async def unregister(self, websocket: websockets.WebSocketServerProtocol):
        """Remove a client connection"""
        for style_clients in self.clients.values():
            style_clients.discard(websocket)
        self.subscriptions.pop(websocket, None)
    
    async def subscribe(self, websocket: websockets.WebSocketServerProtocol, symbols: List[str]):
        """Subscribe to symbols"""
        if websocket in self.subscriptions:
            self.subscriptions[websocket].update(symbols)
    
    async def broadcast(self, trading_style: str, message: Dict):
        """Broadcast message to all clients of a trading style"""
        if trading_style not in self.clients:
            return
        
        message_json = json.dumps(message)
        disconnected = set()
        
        for client in self.clients[trading_style]:
            try:
                await client.send(message_json)
            except websockets.exceptions.ConnectionClosed:
                disconnected.add(client)
        
        # Clean up disconnected clients
        for client in disconnected:
            await self.unregister(client)
    
    async def handle_client(
        self, 
        websocket: websockets.WebSocketServerProtocol, 
        path: str
    ):
        """Handle individual client connection"""
        try:
            # Wait for initial connection message with trading style
            message = await websocket.recv()
            data = json.loads(message)
            trading_style = data.get('trading_style', 'intraday')
            
            await self.register(websocket, trading_style)
            
            async for message in websocket:
                data = json.loads(message)
                
                if data.get('action') == 'subscribe':
                    await self.subscribe(websocket, data.get('symbols', []))
                
                elif data.get('action') == 'ping':
                    await websocket.send(json.dumps({'type': 'pong'}))
        
        except websockets.exceptions.ConnectionClosed:
            pass
        finally:
            await self.unregister(websocket)
```

### 7.2 Update Scheduler

```python
import asyncio
from dataclasses import dataclass
from typing import Callable

@dataclass
class UpdateSchedule:
    """Schedule configuration for different trading styles"""
    trading_style: TradingStyle
    interval_seconds: float
    priority: int

class UpdateScheduler:
    """
    Manages update frequencies for different trading styles.
    Ensures scalping/intraday get high-frequency updates.
    """
    
    SCHEDULES = {
        TradingStyle.SCALPING: UpdateSchedule(TradingStyle.SCALPING, 3.0, 1),
        TradingStyle.INTRADAY: UpdateSchedule(TradingStyle.INTRADAY, 15.0, 2),
        TradingStyle.SWING: UpdateSchedule(TradingStyle.SWING, 14400.0, 3),  # 4 hours
        TradingStyle.POSITIONAL: UpdateSchedule(TradingStyle.POSITIONAL, 86400.0, 4)  # Daily
    }
    
    def __init__(self):
        self.tasks = {}
        self.callbacks = {}
    
    def register_callback(
        self, 
        trading_style: TradingStyle, 
        callback: Callable
    ):
        """Register a callback for a trading style"""
        self.callbacks[trading_style] = callback
    
    async def start(self):
        """Start all scheduled updates"""
        for style, schedule in self.SCHEDULES.items():
            if style in self.callbacks:
                self.tasks[style] = asyncio.create_task(
                    self._run_schedule(schedule, self.callbacks[style])
                )
    
    async def _run_schedule(self, schedule: UpdateSchedule, callback: Callable):
        """Run update loop for a schedule"""
        while True:
            try:
                await callback()
            except Exception as e:
                print(f"Error in {schedule.trading_style.value} update: {e}")
            
            await asyncio.sleep(schedule.interval_seconds)
    
    async def stop(self):
        """Stop all scheduled updates"""
        for task in self.tasks.values():
            task.cancel()
        
        await asyncio.gather(*self.tasks.values(), return_exceptions=True)
```

---

## 8. Technology Stack Recommendations

### 8.1 Backend Stack

| Component | Technology | Justification |
|-----------|------------|---------------|
| API Framework | FastAPI (Python) | High performance, async support, excellent for ML integration |
| Real-Time Data | Node.js + WebSocket | Efficient event-driven architecture for streaming |
| ML/AI | Python + PyTorch/TensorFlow | Industry standard for quantitative finance |
| Database (Time-Series) | TimescaleDB | Optimized for financial time-series data |
| Cache | Redis | Sub-millisecond latency for hot data |
| Message Queue | Apache Kafka | High-throughput stream processing |
| Stream Processing | Apache Flink | Real-time indicator calculation |

### 8.2 Frontend Stack

| Component | Technology | Justification |
|-----------|------------|---------------|
| Framework | React + TypeScript | Type safety, component reusability |
| State Management | Zustand | Lightweight, excellent for real-time data |
| Charts | TradingView Lightweight Charts | Industry standard for financial charts |
| Styling | Tailwind CSS | Rapid development, consistent design |
| Animation | GSAP | Smooth, performant animations |
| WebSocket Client | Socket.io | Reliable real-time communication |

### 8.3 Infrastructure Stack

| Component | Technology | Justification |
|-----------|------------|---------------|
| Cloud Provider | AWS/GCP | Scalable, reliable infrastructure |
| Container Orchestration | Kubernetes | Auto-scaling, high availability |
| CI/CD | GitHub Actions | Integrated with codebase |
| Monitoring | Prometheus + Grafana | Real-time metrics and alerting |
| Logging | ELK Stack | Centralized log analysis |
| CDN | CloudFlare | Global content delivery |

---

## 9. Deployment Architecture

### 9.1 Kubernetes Deployment

```yaml
# signal-engine-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: signal-engine
  namespace: trading
spec:
  replicas: 3
  selector:
    matchLabels:
      app: signal-engine
  template:
    metadata:
      labels:
        app: signal-engine
    spec:
      containers:
      - name: signal-engine
        image: tradesignal/signal-engine:latest
        ports:
        - containerPort: 8000
        env:
        - name: REDIS_URL
          valueFrom:
            secretKeyRef:
              name: trading-secrets
              key: redis-url
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: trading-secrets
              key: database-url
        resources:
          requests:
            memory: "2Gi"
            cpu: "1000m"
          limits:
            memory: "4Gi"
            cpu: "2000m"
        livenessProbe:
          httpGet:
            path: /health
            port: 8000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /ready
            port: 8000
          initialDelaySeconds: 5
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: signal-engine
  namespace: trading
spec:
  selector:
    app: signal-engine
  ports:
  - port: 80
    targetPort: 8000
  type: ClusterIP
```

### 9.2 Auto-Scaling Configuration

```yaml
# hpa.yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: signal-engine-hpa
  namespace: trading
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: signal-engine
  minReplicas: 3
  maxReplicas: 20
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 80
  - type: Pods
    pods:
      metric:
        name: websocket_connections
      target:
        type: AverageValue
        averageValue: "1000"
  behavior:
    scaleUp:
      stabilizationWindowSeconds: 60
      policies:
      - type: Percent
        value: 100
        periodSeconds: 15
    scaleDown:
      stabilizationWindowSeconds: 300
      policies:
      - type: Percent
        value: 10
        periodSeconds: 60
```

---

## 10. Monitoring & Observability

### 10.1 Key Metrics

| Category | Metric | Threshold | Alert |
|----------|--------|-----------|-------|
| Performance | Signal Generation Latency | > 100ms | Warning |
| Performance | WebSocket Message Latency | > 50ms | Critical |
| Accuracy | Signal Win Rate | < 55% | Warning |
| Risk | Daily VaR Exceeded | > 6% | Critical |
| System | CPU Usage | > 80% | Warning |
| System | Memory Usage | > 85% | Warning |
| Business | Active Users | Spike > 200% | Info |

### 10.2 Distributed Tracing

```python
from opentelemetry import trace
from opentelemetry.exporter.jaeger.thrift import JaegerExporter
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor

# Configure tracing
trace.set_tracer_provider(TracerProvider())
tracer = trace.get_tracer(__name__)

jaeger_exporter = JaegerExporter(
    agent_host_name="jaeger-agent",
    agent_port=6831,
)

span_processor = BatchSpanProcessor(jaeger_exporter)
trace.get_tracer_provider().add_span_processor(span_processor)

# Usage in signal generation
@tracer.start_as_current_span("generate_signal")
def generate_signal(self, data: pd.DataFrame) -> Optional[Signal]:
    with tracer.start_as_current_span("calculate_indicators"):
        indicators = self._calculate_indicators(data)
    
    with tracer.start_as_current_span("evaluate_conditions"):
        direction = self._evaluate_conditions(indicators)
    
    # ... rest of implementation
```

---

## 11. Security Considerations

### 11.1 Data Security

- **Encryption at Rest**: All databases encrypted with AES-256
- **Encryption in Transit**: TLS 1.3 for all connections
- **API Authentication**: JWT with short expiry (15 minutes)
- **Rate Limiting**: 100 requests/minute per user, 1000/hour
- **Input Validation**: Strict schema validation on all inputs

### 11.2 Compliance

- **GDPR**: User data anonymization, right to deletion
- **SEC Regulations**: Clear disclaimers, no guaranteed returns
- **SOC 2**: Regular audits, access controls

---

## 12. Performance Benchmarks

| Metric | Target | Stress Test |
|--------|--------|-------------|
| Signal Generation | < 50ms | < 100ms @ 10k symbols |
| WebSocket Latency | < 20ms | < 50ms @ 100k connections |
| API Response Time | < 100ms | < 200ms @ 10k RPS |
| Database Queries | < 10ms | < 50ms @ 50k QPS |
| Frontend Load | < 2s | < 3s on 3G |

---

## 13. Future Enhancements

### 13.1 Machine Learning Roadmap

1. **Phase 1**: Rule-based strategies (current)
2. **Phase 2**: Supervised learning for signal classification
3. **Phase 3**: Reinforcement learning for position sizing
4. **Phase 4**: Unsupervised learning for regime detection
5. **Phase 5**: Multi-agent systems for portfolio optimization

### 13.2 Advanced Features

- **Backtesting Engine**: Historical strategy validation
- **Paper Trading**: Risk-free strategy testing
- **Social Features**: Signal sharing, leaderboards
- **Mobile App**: iOS/Android native apps
- **API Access**: Third-party integrations

---

## 14. Conclusion

This architecture provides a robust, scalable foundation for an AI-driven trading decision-support platform. The key design principles are:

1. **Risk-First**: Risk management is prioritized over returns
2. **Transparency**: All signals include clear rationale and confidence scores
3. **Explainability**: AI assistant provides human-readable explanations
4. **Scalability**: Microservices architecture supports horizontal scaling
5. **Reliability**: Comprehensive monitoring and fault tolerance

The system is designed to evolve with increasing sophistication while maintaining the core principles of responsible trading technology.

---

**Document Version**: 1.0  
**Last Updated**: 2024  
**Author**: Senior Quantitative Development Team