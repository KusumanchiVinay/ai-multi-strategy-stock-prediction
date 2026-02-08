import { useEffect, useRef } from 'react';
import { TICKER_DATA } from '@/types/trading';

export const TickerTape = () => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scrollContainer = scrollRef.current;
    if (!scrollContainer) return;

    let animationId: number;
    let position = 0;
    const speed = 0.5;

    const animate = () => {
      position -= speed;
      if (position <= -scrollContainer.scrollWidth / 2) {
        position = 0;
      }
      scrollContainer.style.transform = `translateX(${position}px)`;
      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationId);
  }, []);

  const renderTickerItem = (item: typeof TICKER_DATA[0], index: number) => {
    const isPositive = item.change >= 0;
    return (
      <div 
        key={`${item.symbol}-${index}`}
        className="flex items-center gap-3 px-6 border-r border-white/10 whitespace-nowrap"
      >
        <span className="font-mono text-sm font-medium text-[#F8FAFC]">
          {item.symbol}
        </span>
        <span className="font-mono text-sm text-[#94A3B8]">
          ${item.price.toLocaleString()}
        </span>
        <span 
          className={`font-mono text-xs ${isPositive ? 'text-[#22C55E]' : 'text-[#EF4444]'}`}
        >
          {isPositive ? '+' : ''}{item.change}%
        </span>
        {/* Mini sparkline */}
        <svg className="w-8 h-4" viewBox="0 0 32 16">
          <path
            d={isPositive 
              ? 'M0 12 L8 10 L16 6 L24 8 L32 2' 
              : 'M0 4 L8 6 L16 10 L24 8 L32 14'}
            fill="none"
            stroke={isPositive ? '#22C55E' : '#EF4444'}
            strokeWidth="1.5"
          />
        </svg>
      </div>
    );
  };

  return (
    <div className="h-14 bg-[#0B0F19]/85 backdrop-blur-md border-t border-white/[0.08] overflow-hidden">
      <div 
        ref={scrollRef}
        className="flex items-center h-full"
      >
        {/* Duplicate for seamless loop */}
        {[...TICKER_DATA, ...TICKER_DATA].map((item, index) => 
          renderTickerItem(item, index)
        )}
      </div>
    </div>
  );
};
