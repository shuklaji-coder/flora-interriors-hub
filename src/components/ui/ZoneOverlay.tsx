import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { showroomConfig } from '../../config/showroomConfig';
import { useShowroomStore } from '../../store/useShowroomStore';

interface ZoneOverlayProps {
  onJumpToProgress: (progress: number) => void;
}

export function ZoneOverlay({ onJumpToProgress }: ZoneOverlayProps) {
  const activeZoneId = useShowroomStore((s) => s.activeZoneId);
  const showScrollCue = useShowroomStore((s) => s.showScrollCue);
  const inEcommerceView = useShowroomStore((s) => s.inEcommerceView);

  if (inEcommerceView) return null;

  const zones = showroomConfig.zones;
  const activeZone =
    zones.find((z) => z.id === activeZoneId) || zones[0];

  return (
    <>
      {/* Cinematic zone title reveal */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeZone.id}
          initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -12, filter: 'blur(6px)' }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed left-3 top-28 z-20 hidden max-w-[210px] md:bottom-auto md:left-20 md:top-28 md:block md:max-w-sm lg:left-24 lg:top-32"
        >
          <div className="glass-emerald rounded-2xl border border-[#d4b475]/25 px-4 py-3 shadow-2xl backdrop-blur-xl md:px-5 md:py-4">
            <div className="flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#d4b475] md:text-[10px]">
              <span className="h-px w-5 bg-[#d4b475]/70" />
              Zone {activeZone.indexLabel}
            </div>
            <h2 className="mt-1 font-serif text-lg font-medium leading-tight text-white md:mt-1.5 md:text-3xl">
              {activeZone.title}
            </h2>
            <p className="mt-1 hidden max-w-xs text-[10px] leading-relaxed text-[#ebe2d3]/75 md:block md:text-xs">
              {activeZone.subtitle}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>

      <motion.div
        key={`mobile-zone-${activeZone.id}`}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="glass-emerald pointer-events-none fixed bottom-[calc(.75rem+env(safe-area-inset-bottom))] left-1/2 z-20 -translate-x-1/2 rounded-full border border-[#d4b475]/30 px-3 py-2 shadow-xl md:hidden"
      >
        <div className="whitespace-nowrap text-[9px] font-semibold uppercase tracking-[0.14em] text-[#f6f1e9]">
          <span className="mr-1.5 text-[#d4b475]">{activeZone.indexLabel}</span>
          {activeZone.title}
        </div>
      </motion.div>

      <motion.div
        key={`counter-${activeZone.id}`}
        initial={{ opacity: 0, x: 12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none fixed right-4 top-1/2 z-20 hidden -translate-y-1/2 items-center gap-2 md:flex lg:right-7"
      >
        <div className="h-16 w-px bg-gradient-to-b from-transparent via-[#d4b475]/55 to-transparent" />
        <div className="text-right">
          <div className="font-serif text-3xl leading-none text-[#f6f1e9]">
            {activeZone.indexLabel}
          </div>
          <div className="mt-1 text-[8px] font-semibold uppercase tracking-[0.24em] text-[#d4b475]/80">
            / 06
          </div>
        </div>
      </motion.div>

      {/* Vertical Architectural Zone Stepper (Desktop/Tablet) */}
      <motion.aside
        aria-label="Zone Waypoints"
        initial={{ x: -24, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
        className="pointer-events-auto fixed left-4 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-2 md:flex lg:left-7"
      >
        <div className="glass-emerald flex flex-col gap-1.5 rounded-full border border-[#d4b475]/25 px-2 py-2.5 shadow-xl">
          {zones.map((z) => {
            const isActive = z.id === activeZone.id;
            return (
              <motion.button
                key={z.id}
                type="button"
                title={`${z.indexLabel}. ${z.title}`}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => onJumpToProgress(z.focusProgress)}
                className="group relative flex items-center justify-center py-1"
              >
                <span className="relative flex h-6 w-6 items-center justify-center rounded-full text-[9px] font-semibold">
                  {isActive && (
                    <motion.span
                      layoutId="zone-stepper-active"
                      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-[#d4b475] shadow-sm"
                    />
                  )}
                  <span
                    className={`relative z-10 transition-colors ${
                      isActive
                        ? 'text-[#133329]'
                        : 'text-[#ebe2d3]/75 group-hover:text-white'
                    }`}
                  >
                    {z.indexLabel}
                  </span>
                </span>
                <span className="pointer-events-none absolute left-9 whitespace-nowrap rounded-full border border-[#d4b475]/30 bg-[#133329]/95 px-2.5 py-1 text-[10px] font-medium text-[#f6f1e9] opacity-0 shadow-lg transition group-hover:opacity-100">
                  {z.title}
                </span>
              </motion.button>
            );
          })}
        </div>
      </motion.aside>

      {/* Scroll Walkthrough Cue */}
      <AnimatePresence>
        {showScrollCue && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="glass-emerald ambient-pulse pointer-events-none fixed bottom-6 left-1/2 z-20 hidden -translate-x-1/2 items-center gap-2 rounded-full border border-[#d4b475]/35 px-4 py-2 text-xs tracking-[0.14em] text-[#f6f1e9] uppercase shadow-xl sm:flex"
          >
            <span>Scroll to Walk Showroom</span>
            <motion.span
              animate={{ y: [0, 3, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              className="inline-flex"
            >
              <ArrowDown className="h-3.5 w-3.5 text-[#d4b475]" />
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
