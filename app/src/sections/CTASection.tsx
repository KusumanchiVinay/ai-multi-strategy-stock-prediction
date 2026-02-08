import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, BookOpen, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';

gsap.registerPlugin(ScrollTrigger);

export const CTASection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const cta = ctaRef.current;
    const footer = footerRef.current;

    if (!section || !cta || !footer) return;

    const ctx = gsap.context(() => {
      // CTA animation
      gsap.fromTo(cta,
        { scale: 0.98, opacity: 0, y: 30 },
        {
          scale: 1,
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            end: 'top 50%',
            scrub: true
          }
        }
      );

      // Footer animation
      gsap.fromTo(footer,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.6,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: footer,
            start: 'top 90%',
            end: 'top 70%',
            scrub: true
          }
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section 
      ref={sectionRef}
      className="relative w-full pt-[10vh] pb-0 bg-[#0B0F19]"
    >
      {/* Glow Vignette */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(34,211,238,0.05) 0%, transparent 60%)'
        }}
      />

      {/* CTA Block */}
      <div ref={ctaRef} className="relative max-w-2xl mx-auto px-6 text-center mb-16">
        <h2 className="text-[clamp(32px,4vw,48px)] font-bold text-[#F8FAFC] mb-4">
          Start with your next signal.
        </h2>
        <p className="text-lg text-[#94A3B8] mb-8">
          Free during early access. No credit card required.
        </p>
        
        <div className="flex flex-wrap justify-center gap-4">
          <Button 
            size="lg"
            className="bg-[#22D3EE] text-[#0B0F19] hover:bg-[#22D3EE]/90 font-semibold px-8"
            onClick={() => {
              document.getElementById('screener')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            Get Started
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
          <Button 
            size="lg"
            variant="outline"
            className="border-[#1F2937] text-[#F8FAFC] hover:bg-[#111827] px-8"
          >
            <BookOpen className="w-4 h-4 mr-2" />
            View Documentation
          </Button>
        </div>
      </div>

      {/* Footer */}
      <footer 
        ref={footerRef}
        className="relative border-t border-[#1F2937] py-8"
      >
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#22D3EE]/20 flex items-center justify-center">
                <TrendingUpIcon />
              </div>
              <span className="font-semibold text-[#F8FAFC]">TradeSignal Pro</span>
            </div>

            {/* Links */}
            <div className="flex items-center gap-6">
              {['Privacy', 'Terms', 'Contact'].map((link) => (
                <a 
                  key={link}
                  href="#"
                  className="text-sm text-[#94A3B8] hover:text-[#22D3EE] transition-colors"
                >
                  {link}
                </a>
              ))}
            </div>

            {/* Contact */}
            <a 
              href="mailto:support@tradesignal.pro"
              className="flex items-center gap-2 text-sm text-[#94A3B8] hover:text-[#22D3EE] transition-colors"
            >
              <Mail className="w-4 h-4" />
              support@tradesignal.pro
            </a>
          </div>

          {/* Disclaimer */}
          <div className="mt-8 pt-6 border-t border-[#1F2937]/50 text-center">
            <p className="text-xs text-[#94A3B8]/70 max-w-2xl mx-auto">
              TradeSignal Pro is for educational purposes only. Not investment advice. 
              Trading involves substantial risk of loss. Past performance does not guarantee future results. 
              Always consult a qualified financial advisor before making investment decisions.
            </p>
          </div>
        </div>
      </footer>
    </section>
  );
};

const TrendingUpIcon = () => (
  <svg 
    className="w-4 h-4 text-[#22D3EE]" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2"
  >
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <polyline points="17 6 23 6 23 12" />
  </svg>
);
