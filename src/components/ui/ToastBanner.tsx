import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, X } from 'lucide-react';
import { useShowroomStore } from '../../store/useShowroomStore';

export function ToastBanner() {
  const toast = useShowroomStore((s) => s.toast);
  const dismissToast = useShowroomStore((s) => s.dismissToast);
  const setCartOpen = useShowroomStore((s) => s.setCartOpen);
  const setWishlistOpen = useShowroomStore((s) => s.setWishlistOpen);
  const setCompareOpen = useShowroomStore((s) => s.setCompareOpen);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      dismissToast();
    }, 3600);
    return () => window.clearTimeout(timer);
  }, [toast, dismissToast]);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[55] flex justify-center px-4">
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="glass-emerald pointer-events-auto flex max-w-md items-center gap-3 rounded-full border border-[#d4b475]/45 px-4 py-2.5 text-[#f6f1e9] shadow-2xl"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#d4b475]" />
            <div className="min-w-0 flex-1 text-left">
              <div className="text-xs font-medium text-white">{toast.title}</div>
              {toast.subtitle && (
                <div className="truncate text-[10px] text-[#ebe2d3]/75">
                  {toast.subtitle}
                </div>
              )}
            </div>
            {toast.actionType && (
              <button
                type="button"
                onClick={() => {
                  if (toast.actionType === 'open-cart') setCartOpen(true);
                  if (toast.actionType === 'open-wishlist') setWishlistOpen(true);
                  if (toast.actionType === 'open-compare') setCompareOpen(true);
                  dismissToast();
                }}
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#d4b475] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#133329] transition hover:bg-[#e1c489]"
              >
                {toast.actionType === 'open-cart'
                  ? 'View Bag'
                  : toast.actionType === 'open-compare'
                  ? 'Compare'
                  : 'Wishlist'}
                <ArrowRight className="h-3 w-3" />
              </button>
            )}
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={dismissToast}
              className="rounded-full p-1 text-white/60 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
