import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquare, Send, X } from 'lucide-react';
import { showroomConfig } from '../../config/showroomConfig';
import { useShowroomStore } from '../../store/useShowroomStore';

interface ChatMessage {
  role: 'assistant' | 'user';
  text: string;
}

interface ConciergeChatbotProps {
  onJumpToProgress: (p: number) => void;
}

const QUICK_PROMPTS = [
  'Show Modular Kitchen',
  'Carrara Marble & Swatches',
  'Open Supply Store',
  'Open AI Studio',
];

export function ConciergeChatbot({ onJumpToProgress }: ConciergeChatbotProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [aiModeLabel, setAiModeLabel] = useState<'Catalog' | 'AI Live'>('Catalog');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: 'Welcome to FLORA INTERIORS HUB. Ask me about our Modular Kitchen essentials, Chandeliers, Carrara marble finishes, or jump directly to any showroom zone.',
    },
  ]);

  const setAiStudioOpen = useShowroomStore((s) => s.setAiStudioOpen);
  const products = useShowroomStore((s) => s.products);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping, open]);

  const localReplyFor = (query: string): string => {
    const q = query.toLowerCase();
    if (q.includes('kitchen') || q.includes('stove') || q.includes('pot') || q.includes('cook')) {
      onJumpToProgress(0.66);
      return 'Taking you to Zone 04 (Modular Kitchen & Essentials): featuring deep emerald lacquer cabinetry, Carrara marble waterfall island, integrated induction range, hammered brass cookware, island bar stools, and fresh prep staging.';
    }
    if (q.includes('reception') || q.includes('desk') || q.includes('entry')) {
      onJumpToProgress(0.09);
      return 'Moving along the showroom walkthrough to Reception & Concierge with the fluted walnut & marble counter and backlit logo wall.';
    }
    if (q.includes('living') || q.includes('sofa') || q.includes('rug')) {
      onJumpToProgress(0.3);
      return 'Moving camera to Zone 02 (The Living Gallery) featuring our Milanese sofa, mid-century lounge chair, and woven bouclé rug.';
    }
    if (q.includes('dining') || q.includes('chandelier')) {
      onJumpToProgress(0.5);
      return 'Moving camera to Zone 03 (The Dining Atelier) with turned oak table, leather chairs, and chandelier lighting.';
    }
    if (
      q.includes('material') ||
      q.includes('marble') ||
      q.includes('swatch') ||
      q.includes('tile') ||
      q.includes('floor') ||
      q.includes('oak') ||
      q.includes('walnut') ||
      q.includes('fabric') ||
      q.includes('decor')
    ) {
      onJumpToProgress(0.86);
      return 'Moving camera to Zone 05 (Décor Aisle & Material Library) showcasing Carrara marble, terrazzo tiles, herringbone oak, smoked walnut & bouclé. You can also build a physical Swatch Box in the Supply Store below!';
    }
    if (q.includes('shop') || q.includes('boq') || q.includes('estimate') || q.includes('buy')) {
      const el = document.getElementById('ecommerce-catalogue');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      return 'Scrolled to the FLORA INTERIORS HUB Supply Store where you can build a Custom Swatch Box, calculate room BOQ quantities, and add finishes or furniture to your bag.';
    }
    if (q.includes('higgsfield') || q.includes('render') || q.includes('video') || q.includes('ai')) {
      setAiStudioOpen(true);
      return 'Opened the Higgsfield AI Studio drawer so you can capture your live view and generate photorealistic stills or video reels.';
    }
    return `You can explore all 6 zones via the top navbar, tap any featured piece to view photos & specs, or browse our ${products.length} catalog SKUs below.`;
  };

  const sendPrompt = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isTyping) return;

    const nextHistory = [...messages, { role: 'user' as const, text: trimmed }];
    setMessages(nextHistory);
    setInput('');
    setIsTyping(true);

    try {
      const catalogSummary = products
        .slice(0, 24)
        .map((p) => `${p.sku}: ${p.name} (${p.category}, ${p.priceDisplay}, Stock ${p.stock})`)
        .join('\n');

      const res = await fetch('/api/concierge/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: messages,
          catalogSummary,
        }),
      });
      const data = await res.json().catch(() => ({ mode: 'local' }));
      if (res.ok && data.reply && data.mode !== 'local') {
        setAiModeLabel('AI Live');
        setMessages((prev) => [...prev, { role: 'assistant', text: data.reply }]);
      } else {
        setAiModeLabel('Catalog');
        const fallback = localReplyFor(trimmed);
        setMessages((prev) => [...prev, { role: 'assistant', text: fallback }]);
      }
    } catch {
      const fallback = localReplyFor(trimmed);
      setMessages((prev) => [...prev, { role: 'assistant', text: fallback }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendPrompt(input);
  };

  return (
    <div className="fixed bottom-[calc(.75rem+env(safe-area-inset-bottom))] right-3 z-30 sm:bottom-20 sm:right-8">
      <AnimatePresence mode="wait">
        {open ? (
          <motion.div
            key="concierge-panel"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-[26rem] w-[calc(100vw-1.5rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-[#133329]/20 bg-[#f6f1e9] shadow-2xl sm:w-96"
          >
            <div className="flex items-center justify-between bg-[linear-gradient(135deg,#133329_0%,#0e261e_100%)] px-4 py-3 text-[#f6f1e9]">
              <div className="flex items-center gap-2 text-xs font-medium tracking-wider uppercase">
                <img
                  src="/flora-logo.jpg"
                  alt="Flora"
                  className="h-6 w-7 rounded-md border border-[#d4b475]/40 bg-[#FEF8EC] p-0.5 object-contain"
                />
                Showroom Concierge
                <span className="rounded-full border border-[#d4b475]/30 bg-white/10 px-2 py-0.5 text-[9px] tracking-widest text-[#d4b475]">
                  {aiModeLabel}
                </span>
              </div>
              <button
                type="button"
                aria-label="Close chatbot"
                onClick={() => setOpen(false)}
                className="rounded-full p-1 text-white/75 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div ref={scrollRef} className="flex-1 space-y-2.5 overflow-y-auto p-3.5 text-xs">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.role === 'user'
                      ? 'ml-auto rounded-br-sm bg-[#133329] text-[#f6f1e9] shadow-sm'
                      : 'rounded-bl-sm border border-[#133329]/8 bg-white text-[#18221e] shadow-sm'
                  }`}
                >
                  {m.text}
                </div>
              ))}
              {isTyping && (
                <div className="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-2 text-[11px] text-[#133329]/60 shadow-sm">
                  <span className="animate-pulse">Thinking...</span>
                </div>
              )}
            </div>

            <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-[#133329]/8 bg-white/60 px-3 py-2">
              {QUICK_PROMPTS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => sendPrompt(chip)}
                  className="shrink-0 rounded-full border border-[#133329]/15 bg-white px-2.5 py-1 text-[10px] font-medium text-[#133329] transition hover:border-[#b9975b] hover:bg-[#b9975b]/10"
                >
                  {chip}
                </button>
              ))}
            </div>

            <form
              onSubmit={handleSend}
              className="flex items-center gap-2 border-t border-[#133329]/10 bg-white px-3 py-2.5"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Ask about ${showroomConfig.brand.name} products...`}
                className="flex-1 bg-transparent text-xs text-[#18221e] placeholder-[#18221e]/45 focus:outline-none"
              />
              <button
                type="submit"
                disabled={isTyping}
                aria-label="Send message"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#133329] text-[#d4b475] transition hover:bg-[#1e4a3b] disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.div>
        ) : (
          <motion.button
            key="concierge-fab"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            type="button"
            onClick={() => setOpen(true)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#d4b475]/55 bg-[#133329] text-[#f6f1e9] shadow-xl transition hover:-translate-y-0.5 hover:bg-[#1e4a3b] sm:h-auto sm:w-auto sm:gap-2 sm:px-4 sm:py-2.5 sm:text-xs"
          >
            <MessageSquare className="h-3.5 w-3.5 text-[#d4b475]" />
            <span className="hidden sm:inline">Concierge</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
