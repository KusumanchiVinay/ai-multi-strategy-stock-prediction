import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Shield, AlertTriangle, SlidersHorizontal } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export const RiskSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const content = contentRef.current;
    const cards = cardsRef.current;

    if (!section || !content || !cards) return;

    const ctx = gsap.context(() => {
      // Text block animation
      gsap.fromTo(content,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            end: 'top 55%',
            scrub: true
          }
        }
      );

      // Cards animation
      const cardElements = cards.querySelectorAll('.policy-card');
      gsap.fromTo(cardElements,
        { y: 60, opacity: 0, scale: 0.98 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          stagger: 0.12,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: cards,
            start: 'top 85%',
            end: 'top 50%',
            scrub: true
          }
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  const policies = [
    {
      icon: <AlertTriangle className="w-6 h-6 text-[#F59E0B]" />,
      title: 'Not financial advice',
      description: 'Educational and decision-support only. Always do your own research.',
      color: '#F59E0B'
    },
    {
      icon: <Shield className="w-6 h-6 text-[#22D3EE]" />,
      title: 'Confidence, not certainty',
      description: 'We show odds and reasoning, not predictions. Markets are probabilistic.',
      color: '#22D3EE'
    },
    {
      icon: <SlidersHorizontal className="w-6 h-6 text-[#22C55E]" />,
      title: 'Your controls',
      description: 'Set max risk per trade. Choose your style. Stay in charge of every decision.',
      color: '#22C55E'
    }
  ];

  return (
    <section 
      ref={sectionRef}
      className="relative w-full py-[10vh] bg-[#0B0F19]"
    >
      <div className="max-w-[860px] mx-auto px-6">
        {/* Main Content */}
        <div ref={contentRef} className="text-center mb-12">
          <h2 className="text-[clamp(28px,3vw,40px)] font-bold text-[#F8FAFC] mb-6">
            We explain. You decide.
          </h2>
          <p className="text-lg text-[#94A3B8] leading-relaxed">
            All signals are probabilistic. Past performance does not guarantee future results. 
            Risk controls are built in—position sizing, stop discipline, and clear rationale.
          </p>
        </div>

        {/* Policy Cards */}
        <div ref={cardsRef} className="grid md:grid-cols-3 gap-6">
          {policies.map((policy, index) => (
            <div 
              key={index}
              className="policy-card p-6 rounded-xl bg-[#111827]/50 border border-[#1F2937] hover:border-[#22D3EE]/30 transition-colors"
            >
              <div 
                className="w-12 h-12 rounded-lg flex items-center justify-center mb-4"
                style={{ background: `${policy.color}15` }}
              >
                {policy.icon}
              </div>
              <h3 className="text-lg font-semibold text-[#F8FAFC] mb-2">
                {policy.title}
              </h3>
              <p className="text-sm text-[#94A3B8] leading-relaxed">
                {policy.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
