import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Navigation } from '@/components/Navigation';
import { HeroSection } from '@/sections/HeroSection';
import { ScreenerSection } from '@/sections/ScreenerSection';
import { SignalCardsSection } from '@/sections/SignalCardsSection';
import { AIAssistantSection } from '@/sections/AIAssistantSection';
import { RiskSection } from '@/sections/RiskSection';
import { HowItWorksSection } from '@/sections/HowItWorksSection';
import { CTASection } from '@/sections/CTASection';
import { useTrading } from '@/hooks/useTrading';
import './App.css';

gsap.registerPlugin(ScrollTrigger);

function App() {
  const { 
    selectedStyle, 
    setSelectedStyle, 
    signals, 
    chatMessages, 
    lastUpdated,
    sendChatMessage 
  } = useTrading();

  // Global scroll snap for pinned sections
  useEffect(() => {
    // Wait for all ScrollTriggers to be created
    const timeout = setTimeout(() => {
      const pinned = ScrollTrigger.getAll()
        .filter((st: ScrollTrigger) => st.vars.pin)
        .sort((a: ScrollTrigger, b: ScrollTrigger) => a.start - b.start);
      
      const maxScroll = ScrollTrigger.maxScroll(window);
      
      if (!maxScroll || pinned.length === 0) return;

      // Build ranges and snap targets from pinned sections
      const pinnedRanges = pinned.map((st: ScrollTrigger) => ({
        start: st.start / maxScroll,
        end: (st.end ?? st.start) / maxScroll,
        center: (st.start + ((st.end ?? st.start) - st.start) * 0.5) / maxScroll,
      }));

      // Create global snap
      ScrollTrigger.create({
        snap: {
          snapTo: (value: number) => {
            // Check if within any pinned range (with buffer)
            const inPinned = pinnedRanges.some(
              (r: {start: number, end: number, center: number}) => value >= r.start - 0.08 && value <= r.end + 0.08
            );
            
            if (!inPinned) return value; // Flowing section: free scroll

            // Find nearest pinned center
            const target = pinnedRanges.reduce(
              (closest: number, r: {start: number, end: number, center: number}) =>
                Math.abs(r.center - value) < Math.abs(closest - value)
                  ? r.center
                  : closest,
              pinnedRanges[0]?.center ?? 0
            );

            return target;
          },
          duration: { min: 0.15, max: 0.35 },
          delay: 0,
          ease: 'power2.out'
        }
      });
    }, 100);

    return () => {
      clearTimeout(timeout);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#0B0F19]">
      <Navigation />
      
      <main className="relative">
        <HeroSection />
        
        <ScreenerSection 
          selectedStyle={selectedStyle}
          onStyleChange={setSelectedStyle}
          signals={signals}
          lastUpdated={lastUpdated}
        />
        
        <SignalCardsSection signals={signals} />
        
        <AIAssistantSection 
          messages={chatMessages}
          onSendMessage={sendChatMessage}
        />
        
        <RiskSection />
        
        <HowItWorksSection />
        
        <CTASection />
      </main>
    </div>
  );
}

export default App;
