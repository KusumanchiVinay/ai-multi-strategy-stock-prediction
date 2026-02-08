import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Send, MessageSquare, BarChart3, GitCompare, Lightbulb, Bot, User } from 'lucide-react';
import type { ChatMessage } from '@/types/trading';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger);

interface AIAssistantSectionProps {
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
}

export const AIAssistantSection = ({ 
  messages, 
  onSendMessage
}: AIAssistantSectionProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const chatRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    const section = sectionRef.current;
    const copy = copyRef.current;
    const chat = chatRef.current;

    if (!section || !copy || !chat) return;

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

      const messageBubbles = chat.querySelectorAll('.message-bubble');

      // ENTRANCE (0-30%)
      scrollTl
        .fromTo(copy,
          { x: '-40vw', opacity: 0 },
          { x: 0, opacity: 1, ease: 'none' },
          0
        )
        .fromTo(chat,
          { x: '55vw', opacity: 0, scale: 0.98 },
          { x: 0, opacity: 1, scale: 1, ease: 'none' },
          0.05
        )
        .fromTo(messageBubbles,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, stagger: 0.02, ease: 'none' },
          0.14
        );

      // SETTLE (30-70%): Hold

      // EXIT (70-100%)
      scrollTl
        .fromTo(chat,
          { x: 0, opacity: 1 },
          { x: '18vw', opacity: 0, ease: 'power2.in' },
          0.70
        )
        .fromTo(copy,
          { x: 0, opacity: 1 },
          { x: '-12vw', opacity: 0, ease: 'power2.in' },
          0.70
        );

    }, section);

    return () => ctx.revert();
  }, []);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (inputValue.trim()) {
      onSendMessage(inputValue.trim());
      setInputValue('');
    }
  };

  const quickQuestions = [
    { icon: <BarChart3 className="w-4 h-4" />, text: 'Explain the indicators' },
    { icon: <GitCompare className="w-4 h-4" />, text: 'Compare trading styles' },
    { icon: <Lightbulb className="w-4 h-4" />, text: 'Why is NVDA a signal?' }
  ];

  return (
    <section 
      ref={sectionRef}
      id="assistant"
      className="relative w-full h-screen overflow-hidden bg-[#0B0F19]"
    >
      {/* Left Copy Block */}
      <div 
        ref={copyRef}
        className="absolute"
        style={{ left: '7vw', top: '22vh', width: '34vw' }}
      >
        <h2 className="text-[clamp(28px,3vw,40px)] font-bold text-[#F8FAFC] mb-6">
          Ask before you act.
        </h2>
        
        <p className="text-[#94A3B8] leading-relaxed mb-8">
          Why this signal? What's the risk? Which stocks match my rules? 
          Get answers in plain language.
        </p>

        <div className="space-y-4">
          {[
            { icon: <MessageSquare className="w-5 h-5" />, text: 'Explain any indicator' },
            { icon: <GitCompare className="w-5 h-5" />, text: 'Compare two setups' },
            { icon: <Lightbulb className="w-5 h-5" />, text: 'Suggest alternatives' }
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3 text-[#F8FAFC]">
              <div className="w-10 h-10 rounded-lg bg-[#22D3EE]/10 flex items-center justify-center text-[#22D3EE]">
                {item.icon}
              </div>
              <span>{item.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right Chat Panel */}
      <div 
        ref={chatRef}
        className="absolute glass-panel flex flex-col"
        style={{ 
          left: '44vw', 
          top: '12vh', 
          width: '49vw', 
          height: '76vh',
          background: 'rgba(11, 15, 25, 0.85)',
          border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: '22px',
          backdropFilter: 'blur(12px)',
          overflow: 'hidden'
        }}
      >
        {/* Chat Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#22D3EE]/20 flex items-center justify-center">
              <Bot className="w-5 h-5 text-[#22D3EE]" />
            </div>
            <div>
              <h3 className="font-medium text-[#F8FAFC]">TradeSignal Assistant</h3>
              <p className="text-xs text-[#94A3B8]">Always here to explain</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse" />
            <span className="text-xs text-[#94A3B8]">Online</span>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((message) => (
            <div 
              key={message.id}
              className={cn(
                "message-bubble flex gap-3",
                message.role === 'user' ? "flex-row-reverse" : ""
              )}
            >
              <div 
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
                  message.role === 'user' 
                    ? "bg-[#22D3EE]/20" 
                    : "bg-[#22D3EE]/10"
                )}
              >
                {message.role === 'user' 
                  ? <User className="w-4 h-4 text-[#22D3EE]" />
                  : <Bot className="w-4 h-4 text-[#22D3EE]" />
                }
              </div>
              <div 
                className={cn(
                  "max-w-[70%] px-4 py-3 rounded-2xl text-sm leading-relaxed",
                  message.role === 'user'
                    ? "bg-[#22D3EE] text-[#0B0F19] rounded-br-md"
                    : "bg-[#111827] text-[#F8FAFC] rounded-bl-md border border-[#1F2937]"
                )}
              >
                {message.content}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Questions */}
        <div className="px-6 py-3 border-t border-white/10">
          <div className="flex flex-wrap gap-2">
            {quickQuestions.map((q, i) => (
              <button
                key={i}
                onClick={() => onSendMessage(q.text)}
                className="flex items-center gap-2 px-3 py-1.5 text-xs bg-[#111827] hover:bg-[#1F2937] text-[#94A3B8] hover:text-[#F8FAFC] rounded-full transition-colors border border-[#1F2937]"
              >
                {q.icon}
                {q.text}
              </button>
            ))}
          </div>
        </div>

        {/* Input */}
        <div className="p-4 border-t border-white/10">
          <div className="flex gap-3">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask anything..."
              className="flex-1 bg-[#111827] border-[#1F2937] text-[#F8FAFC] placeholder:text-[#94A3B8]/50 focus:border-[#22D3EE]"
            />
            <Button 
              onClick={handleSend}
              className="bg-[#22D3EE] text-[#0B0F19] hover:bg-[#22D3EE]/90"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
