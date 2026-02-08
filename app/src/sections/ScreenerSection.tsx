import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TrendingUp, Zap, Clock, Calendar, RefreshCw } from 'lucide-react';
import type { TradingStyle } from '@/types/trading';
import { STRATEGY_CONFIGS } from '@/types/trading';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger);

interface ScreenerSectionProps {
  selectedStyle: TradingStyle;
  onStyleChange: (style: TradingStyle) => void;
  signals: { stock: { symbol: string; price: number; change: number }; confidence: number; direction: string }[];
  lastUpdated: Date;
}

const styleIcons: Record<TradingStyle, React.ReactNode> = {
  scalping: <Zap className="w-4 h-4" />,
  intraday: <Clock className="w-4 h-4" />,
  swing: <TrendingUp className="w-4 h-4" />,
  positional: <Calendar className="w-4 h-4" />
};

export const ScreenerSection = ({ 
  selectedStyle, 
  onStyleChange, 
  signals,
  lastUpdated 
}: ScreenerSectionProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const panel = panelRef.current;
    const controls = controlsRef.current;

    if (!section || !panel || !controls) return;

    const ctx = gsap.context(() => {
      const scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=130%',
          pin: true,
          scrub: 0.6,
        }
      });

      // ENTRANCE (0-30%)
      scrollTl
        .fromTo(panel,
          { x: '-50vw', opacity: 0 },
          { x: 0, opacity: 1, ease: 'none' },
          0
        )
        .fromTo(controls.querySelector('h2'),
          { x: '40vw', opacity: 0 },
          { x: 0, opacity: 1, ease: 'none' },
          0.05
        )
        .fromTo(controls.querySelectorAll('.style-chip'),
          { y: 24, scale: 0.96, opacity: 0 },
          { y: 0, scale: 1, opacity: 1, stagger: 0.02, ease: 'none' },
          0.12
        )
        .fromTo(panel.querySelectorAll('.screener-row'),
          { x: '-10vw', opacity: 0 },
          { x: 0, opacity: 1, stagger: 0.015, ease: 'none' },
          0.15
        );

      // SETTLE (30-70%): Hold

      // EXIT (70-100%)
      scrollTl
        .fromTo(panel,
          { x: 0, opacity: 1 },
          { x: '-18vw', opacity: 0, ease: 'power2.in' },
          0.70
        )
        .fromTo(controls,
          { x: 0, opacity: 1 },
          { x: '18vw', opacity: 0, ease: 'power2.in' },
          0.70
        );

    }, section);

    return () => ctx.revert();
  }, []);

  const styles: TradingStyle[] = ['scalping', 'intraday', 'swing', 'positional'];

  return (
    <section 
      ref={sectionRef}
      id="screener"
      className="relative w-full h-screen overflow-hidden bg-[#0B0F19]"
    >
      {/* Grid Background */}
      <div 
        className="absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage: `
            linear-gradient(to right, #1F2937 1px, transparent 1px),
            linear-gradient(to bottom, #1F2937 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px'
        }}
      />

      {/* Left Panel - Screener */}
      <div 
        ref={panelRef}
        className="absolute glass-panel"
        style={{ 
          left: '6vw', 
          top: '14vh', 
          width: '34vw', 
          height: '72vh',
          background: 'rgba(11, 15, 25, 0.85)',
          border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: '22px',
          backdropFilter: 'blur(12px)',
          padding: '24px'
        }}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-[#F8FAFC]">Screener</h3>
          <div className="flex gap-2">
            {['Trend', 'Momentum', 'Mean Reversion'].map((tab, i) => (
              <button
                key={tab}
                className={cn(
                  "px-3 py-1 text-xs font-medium rounded-full transition-colors",
                  i === 0 
                    ? "bg-[#22D3EE]/20 text-[#22D3EE]" 
                    : "text-[#94A3B8] hover:text-[#F8FAFC]"
                )}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Screener Header */}
        <div className="grid grid-cols-4 gap-3 px-3 py-2 text-xs font-mono text-[#94A3B8] border-b border-white/10 mb-2">
          <span>Stock</span>
          <span className="text-right">Price</span>
          <span className="text-right">Signal</span>
          <span className="text-right">Conf.</span>
        </div>

        {/* Screener Rows */}
        <div className="space-y-1 overflow-auto max-h-[calc(100%-100px)]">
          {signals.slice(0, 8).map((signal, index) => (
            <div 
              key={index}
              className="screener-row grid grid-cols-4 gap-3 px-3 py-3 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
            >
              <div>
                <span className="font-mono font-medium text-[#F8FAFC]">
                  {signal.stock.symbol}
                </span>
              </div>
              <div className="text-right">
                <span className="font-mono text-sm text-[#F8FAFC]">
                  ${signal.stock.price.toFixed(2)}
                </span>
              </div>
              <div className="text-right">
                <Badge 
                  variant="outline"
                  className={cn(
                    "text-xs",
                    signal.direction === 'long'
                      ? "border-[#22C55E] text-[#22C55E]"
                      : "border-[#EF4444] text-[#EF4444]"
                  )}
                >
                  {signal.direction === 'long' ? 'Long' : 'Short'}
                </Badge>
              </div>
              <div className="text-right">
                <span className="font-mono text-sm text-[#22D3EE]">
                  {signal.confidence}%
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Scanning highlight line */}
        <div 
          className="absolute left-0 right-0 h-8 pointer-events-none"
          style={{
            background: 'linear-gradient(90deg, transparent, rgba(34,211,238,0.1), transparent)',
            animation: 'scan 2.2s linear infinite'
          }}
        />
      </div>

      {/* Right Controls */}
      <div 
        ref={controlsRef}
        className="absolute"
        style={{ left: '46vw', top: '22vh', width: '48vw' }}
      >
        <h2 className="text-[clamp(28px,3vw,40px)] font-bold text-[#F8FAFC] mb-8">
          Pick your timeframe.
        </h2>

        {/* Style Chips */}
        <div className="flex flex-wrap gap-3 mb-8">
          {styles.map((style) => (
            <button
              key={style}
              onClick={() => onStyleChange(style)}
              className={cn(
                "style-chip flex items-center gap-2 px-5 py-3 rounded-xl font-medium transition-all",
                selectedStyle === style
                  ? "bg-[#22D3EE]/20 border border-[#22D3EE] text-[#22D3EE] shadow-[0_0_18px_rgba(34,211,238,0.18)]"
                  : "bg-[#111827] border border-[#1F2937] text-[#94A3B8] hover:border-[#22D3EE]/50 hover:text-[#F8FAFC]"
              )}
            >
              {styleIcons[style]}
              <span className="capitalize">{STRATEGY_CONFIGS[style].name}</span>
            </button>
          ))}
        </div>

        {/* Description */}
        <div className="bg-[#111827]/50 rounded-xl p-6 border border-[#1F2937] mb-6">
          <p className="text-[#94A3B8] leading-relaxed mb-4">
            {STRATEGY_CONFIGS[selectedStyle].description}
          </p>
          <div className="flex flex-wrap gap-4 text-sm">
            <div>
              <span className="text-[#94A3B8]">Timeframe: </span>
              <span className="text-[#F8FAFC] font-mono">{STRATEGY_CONFIGS[selectedStyle].timeFrame}</span>
            </div>
            <div>
              <span className="text-[#94A3B8]">Holding: </span>
              <span className="text-[#F8FAFC] font-mono">{STRATEGY_CONFIGS[selectedStyle].holdingPeriod}</span>
            </div>
            <div>
              <span className="text-[#94A3B8]">Risk: </span>
              <span 
                className={cn(
                  "font-mono capitalize",
                  STRATEGY_CONFIGS[selectedStyle].riskProfile === 'low' && "text-[#22C55E]",
                  STRATEGY_CONFIGS[selectedStyle].riskProfile === 'medium' && "text-[#F59E0B]",
                  STRATEGY_CONFIGS[selectedStyle].riskProfile === 'high' && "text-[#EF4444]"
                )}
              >
                {STRATEGY_CONFIGS[selectedStyle].riskProfile}
              </span>
            </div>
          </div>
        </div>

        {/* Last Updated */}
        <div className="flex items-center gap-2 text-sm text-[#94A3B8]">
          <RefreshCw className="w-4 h-4" />
          <span className="font-mono">
            Updated {Math.floor((Date.now() - lastUpdated.getTime()) / 60000)} min ago
          </span>
        </div>
      </div>

      <style>{`
        @keyframes scan {
          0% { transform: translateY(0); opacity: 0; }
          50% { opacity: 1; }
          100% { transform: translateY(300px); opacity: 0; }
        }
      `}</style>
    </section>
  );
};
