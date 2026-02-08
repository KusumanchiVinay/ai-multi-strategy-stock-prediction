import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MousePointer2, LineChart, MessageCircle } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export const HowItWorksSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const stepsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const title = titleRef.current;
    const steps = stepsRef.current;

    if (!section || !title || !steps) return;

    const ctx = gsap.context(() => {
      // Title animation
      gsap.fromTo(title,
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            end: 'top 60%',
            scrub: true
          }
        }
      );

      // Steps animation
      const stepCards = steps.querySelectorAll('.step-card');
      gsap.fromTo(stepCards,
        { x: 80, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          stagger: 0.15,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: steps,
            start: 'top 85%',
            end: 'top 50%',
            scrub: true
          }
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  const steps = [
    {
      number: '01',
      icon: <MousePointer2 className="w-6 h-6" />,
      title: 'Select style',
      description: 'Choose between Scalping, Intraday, Swing, or Positional trading based on your time availability and risk tolerance.'
    },
    {
      number: '02',
      icon: <LineChart className="w-6 h-6" />,
      title: 'Review signals',
      description: 'Each signal includes entry price, stop loss, target, confidence score, and detailed technical rationale.'
    },
    {
      number: '03',
      icon: <MessageCircle className="w-6 h-6" />,
      title: 'Ask + execute',
      description: 'Query the AI assistant for deeper insights, then execute through your preferred broker with full context.'
    }
  ];

  return (
    <section 
      ref={sectionRef}
      className="relative w-full py-[10vh] bg-[#0B0F19]"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Left - Title */}
          <div ref={titleRef} className="lg:sticky lg:top-[20vh]">
            <h2 className="text-[clamp(28px,3vw,40px)] font-bold text-[#F8FAFC] mb-4">
              Three steps to clearer trades.
            </h2>
            <p className="text-lg text-[#94A3B8] leading-relaxed">
              No black boxes. Every signal includes context you can verify.
            </p>
          </div>

          {/* Right - Steps */}
          <div ref={stepsRef} className="space-y-6">
            {steps.map((step, index) => (
              <div 
                key={index}
                className="step-card flex gap-5 p-6 rounded-xl bg-[#111827]/50 border border-[#1F2937] hover:border-[#22D3EE]/30 transition-all group"
              >
                <div className="flex-shrink-0">
                  <div className="w-14 h-14 rounded-xl bg-[#22D3EE]/10 flex items-center justify-center text-[#22D3EE] group-hover:bg-[#22D3EE]/20 transition-colors">
                    {step.icon}
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-mono text-xs text-[#22D3EE]">
                      {step.number}
                    </span>
                    <h3 className="text-xl font-semibold text-[#F8FAFC]">
                      {step.title}
                    </h3>
                  </div>
                  <p className="text-[#94A3B8] leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
