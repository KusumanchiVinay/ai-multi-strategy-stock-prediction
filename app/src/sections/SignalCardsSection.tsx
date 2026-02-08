import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUp, ArrowDown, Target, Shield, TrendingUp, AlertCircle } from 'lucide-react';
import type { TradeSignal } from '@/types/trading';
import { cn } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger);

interface SignalCardsSectionProps {
  signals: TradeSignal[];
}

export const SignalCardsSection = ({ signals }: SignalCardsSectionProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const title = titleRef.current;
    const cards = cardsRef.current;

    if (!section || !title || !cards) return;

    const ctx = gsap.context(() => {
      const scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=140%',
          pin: true,
          scrub: 0.6,
        }
      });

      const cardElements = cards.querySelectorAll('.signal-card');

      // ENTRANCE (0-30%)
      scrollTl
        .fromTo(title,
          { y: '-10vh', opacity: 0 },
          { y: 0, opacity: 1, ease: 'none' },
          0
        )
        .fromTo(cardElements,
          { y: '90vh', opacity: 0, scale: 0.96 },
          { y: 0, opacity: 1, scale: 1, stagger: 0.03, ease: 'none' },
          0.08
        );

      // SETTLE (30-70%): Hold

      // EXIT (70-100%)
      scrollTl
        .fromTo(cardElements,
          { y: 0, opacity: 1 },
          { y: '-18vh', opacity: 0, ease: 'power2.in' },
          0.70
        )
        .fromTo(title,
          { opacity: 1 },
          { opacity: 0, ease: 'power2.in' },
          0.70
        );

    }, section);

    return () => ctx.revert();
  }, []);

  const topSignals = signals.slice(0, 3);

  return (
    <section 
      ref={sectionRef}
      id="signals"
      className="relative w-full h-screen overflow-hidden bg-[#0B0F19]"
    >
      {/* Grid Background */}
      <div 
        className="absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage: `
            linear-gradient(to right, #1F2937 1px, transparent 1px)
          `,
          backgroundSize: '80px 100%'
        }}
      />

      {/* Title */}
      <div 
        ref={titleRef}
        className="absolute"
        style={{ left: '7vw', top: '10vh' }}
      >
        <h2 className="text-[clamp(28px,3vw,40px)] font-bold text-[#F8FAFC] mb-2">
          Today's signals
        </h2>
        <p className="text-[#94A3B8] max-w-md">
          Ranked by confidence. Filtered by your chosen style.
        </p>
      </div>

      {/* Signal Cards */}
      <div 
        ref={cardsRef}
        className="absolute flex gap-[3vw]"
        style={{ left: '7vw', top: '24vh' }}
      >
        {topSignals.map((signal, index) => (
          <SignalCard key={signal.id} signal={signal} index={index} />
        ))}
      </div>
    </section>
  );
};

interface SignalCardProps {
  signal: TradeSignal;
  index: number;
}

const SignalCard = ({ signal, index }: SignalCardProps) => {
  const isLong = signal.direction === 'long';
  const directionColor = isLong ? '#22C55E' : '#EF4444';
  const DirectionIcon = isLong ? ArrowUp : ArrowDown;

  return (
    <div 
      className={cn(
        "signal-card w-[26vw] h-[62vh] rounded-[18px] p-6 flex flex-col",
        "backdrop-blur-[10px] saturate-[115%]"
      )}
      style={{
        background: 'rgba(17, 24, 39, 0.72)',
        border: '1px solid rgba(34, 211, 238, 0.22)',
        boxShadow: '0 18px 50px rgba(0,0,0,0.45)',
        animation: `cardGlow 3s ease-in-out ${index * 0.3}s infinite alternate`
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-2xl font-bold text-[#F8FAFC]">{signal.stock.symbol}</h3>
          <p className="text-sm text-[#94A3B8]">{signal.stock.name}</p>
        </div>
        <div 
          className="flex items-center gap-1 px-3 py-1 rounded-full"
          style={{ background: `${directionColor}20`, border: `1px solid ${directionColor}` }}
        >
          <DirectionIcon className="w-4 h-4" style={{ color: directionColor }} />
          <span className="text-sm font-medium" style={{ color: directionColor }}>
            {isLong ? 'Long' : 'Short'}
          </span>
        </div>
      </div>

      {/* Confidence */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-[#94A3B8]">Confidence</span>
          <span className="font-mono text-lg font-medium text-[#22D3EE]">
            {signal.confidence}%
          </span>
        </div>
        <div className="h-2 bg-[#1F2937] rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-[#22D3EE] to-[#22D3EE]/60 rounded-full transition-all duration-500"
            style={{ 
              width: `${signal.confidence}%`,
              animation: 'confidencePulse 2.5s ease-in-out infinite'
            }}
          />
        </div>
      </div>

      {/* Price Levels */}
      <div className="space-y-3 mb-5">
        <div className="flex items-center justify-between p-3 bg-[#0B0F19]/50 rounded-lg">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#94A3B8]" />
            <span className="text-sm text-[#94A3B8]">Entry</span>
          </div>
          <span className="font-mono text-[#F8FAFC]">${signal.entryPrice.toFixed(2)}</span>
        </div>
        
        <div className="flex items-center justify-between p-3 bg-[#0B0F19]/50 rounded-lg">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#EF4444]" />
            <span className="text-sm text-[#94A3B8]">Stop Loss</span>
          </div>
          <span className="font-mono text-[#EF4444]">${signal.stopLoss.toFixed(2)}</span>
        </div>
        
        <div className="flex items-center justify-between p-3 bg-[#0B0F19]/50 rounded-lg">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-[#22C55E]" />
            <span className="text-sm text-[#94A3B8]">Target</span>
          </div>
          <span className="font-mono text-[#22C55E]">${signal.targetPrice.toFixed(2)}</span>
        </div>
      </div>

      {/* Risk:Reward */}
      <div className="flex items-center justify-between p-3 bg-[#22D3EE]/10 rounded-lg mb-4">
        <span className="text-sm text-[#94A3B8]">Risk:Reward</span>
        <span className="font-mono text-lg font-medium text-[#22D3EE]">
          1:{signal.riskRewardRatio}
        </span>
      </div>

      {/* Rationale */}
      <div className="flex-1">
        <p className="text-xs text-[#94A3B8] mb-2 uppercase tracking-wider">Why this signal?</p>
        <ul className="space-y-2">
          {signal.rationale.map((reason, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-[#F8FAFC]">
              <span className="w-1 h-1 rounded-full bg-[#22D3EE] mt-2 flex-shrink-0" />
              {reason}
            </li>
          ))}
        </ul>
      </div>

      {/* Disclaimer */}
      <div className="flex items-start gap-2 mt-4 pt-4 border-t border-white/10">
        <AlertCircle className="w-3 h-3 text-[#94A3B8] flex-shrink-0 mt-0.5" />
        <p className="text-[10px] text-[#94A3B8] leading-tight">
          Educational context only. Not a recommendation to buy or sell.
        </p>
      </div>

      <style>{`
        @keyframes cardGlow {
          from { border-color: rgba(34, 211, 238, 0.22); }
          to { border-color: rgba(34, 211, 238, 0.4); }
        }
        @keyframes confidencePulse {
          0%, 100% { opacity: 0.8; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );
};
