import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TrendingUp, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TickerTape } from '@/components/TickerTape';

gsap.registerPlugin(ScrollTrigger);

export const HeroSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const tickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const headline = headlineRef.current;
    const bg = bgRef.current;
    const ticker = tickerRef.current;

    if (!section || !headline || !bg || !ticker) return;

    const ctx = gsap.context(() => {
      // Load animation (auto-play on mount)
      const loadTl = gsap.timeline();
      
      loadTl
        .fromTo(bg, 
          { opacity: 0, scale: 1.06 },
          { opacity: 1, scale: 1, duration: 0.9, ease: 'power2.out' }
        )
        .fromTo(headline.querySelector('.eyebrow'),
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.5 },
          0.15
        )
        .fromTo(headline.querySelectorAll('.word'),
          { opacity: 0, y: 28, rotateX: -18 },
          { opacity: 1, y: 0, rotateX: 0, duration: 0.7, stagger: 0.04, ease: 'power3.out' },
          0.25
        )
        .fromTo(headline.querySelector('.subheadline'),
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.6 },
          0.55
        )
        .fromTo(headline.querySelector('.cta-row'),
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.6 },
          0.65
        )
        .fromTo(ticker,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 0.6 },
          0.7
        );

      // Scroll-driven exit animation
      const scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=130%',
          pin: true,
          scrub: 0.6,
          onLeaveBack: () => {
            // Reset all elements to visible when scrolling back to top
            gsap.set([headline, bg, ticker], { opacity: 1, x: 0, y: 0, scale: 1 });
          }
        }
      });

      // ENTRANCE (0-30%): Hold - already visible from load animation
      // SETTLE (30-70%): Static
      
      // EXIT (70-100%)
      scrollTl
        .fromTo(headline,
          { x: 0, opacity: 1 },
          { x: '-18vw', opacity: 0, ease: 'power2.in' },
          0.70
        )
        .fromTo(bg,
          { scale: 1, x: 0, opacity: 1 },
          { scale: 1.05, x: '-6vw', opacity: 0.6, ease: 'power2.in' },
          0.70
        )
        .fromTo(ticker,
          { y: 0, opacity: 1 },
          { y: 60, opacity: 0, ease: 'power2.in' },
          0.70
        );

    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section 
      ref={sectionRef}
      className="relative w-full h-screen overflow-hidden bg-[#0B0F19]"
    >
      {/* Background Image */}
      <div 
        ref={bgRef}
        className="absolute inset-0 z-[1]"
      >
        <img 
          src="/hero-market-tableau.jpg" 
          alt="Trading Desk"
          className="w-full h-full object-cover"
        />
        <div 
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(90deg, rgba(11,15,25,0.92) 0%, rgba(11,15,25,0.35) 55%, rgba(11,15,25,0.72) 100%)'
          }}
        />
      </div>

      {/* Headline Block */}
      <div 
        ref={headlineRef}
        className="absolute z-[4]"
        style={{ left: '7vw', top: '18vh', width: '44vw' }}
      >
        <p className="eyebrow font-mono text-xs tracking-[0.15em] text-[#22D3EE] mb-4">
          AI-POWERED DECISION SUPPORT
        </p>
        
        <h1 className="text-[clamp(44px,5vw,72px)] font-bold text-[#F8FAFC] leading-[1.05] tracking-[-0.02em] mb-6">
          <span className="word inline-block">Trade</span>{' '}
          <span className="word inline-block">signals</span>{' '}
          <span className="word inline-block">that</span>{' '}
          <span className="word inline-block text-[#22D3EE]">explain</span>{' '}
          <span className="word inline-block">themselves.</span>
        </h1>
        
        <p className="subheadline text-lg text-[#94A3B8] mb-8 max-w-md">
          Scalping to positional. Entry, stop, target—and why.
        </p>
        
        <div className="cta-row flex items-center gap-4">
          <Button 
            size="lg"
            className="bg-[#22D3EE] text-[#0B0F19] hover:bg-[#22D3EE]/90 font-semibold px-6"
            onClick={() => {
              document.getElementById('screener')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            <TrendingUp className="w-4 h-4 mr-2" />
            Open Screener
          </Button>
          <button 
            className="text-[#94A3B8] hover:text-[#22D3EE] flex items-center gap-1 transition-colors"
            onClick={() => {
              document.getElementById('signals')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            See example signals
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Ticker Tape */}
      <div 
        ref={tickerRef}
        className="absolute bottom-0 left-0 right-0 z-[5]"
      >
        <TickerTape />
      </div>

      {/* Grain Overlay */}
      <div 
        className="absolute inset-0 z-[6] pointer-events-none opacity-[0.06] mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`
        }}
      />
    </section>
  );
};
