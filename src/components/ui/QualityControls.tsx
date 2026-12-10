import { motion } from 'framer-motion';
import { Images, LayoutGrid } from 'lucide-react';
import { useShowroomStore, type QualityTier } from '../../store/useShowroomStore';

export function QualityControls() {
  const qualityTier = useShowroomStore((s) => s.qualityTier);
  const setQualityTier = useShowroomStore((s) => s.setQualityTier);

  const modes: { id: QualityTier; label: string; shortLabel: string; icon: 'walk' | 'grid' }[] = [
    { id: 'photoreal', label: 'Photo Walkthrough', shortLabel: 'Walkthrough', icon: 'walk' },
    { id: '2d', label: 'Gallery & Catalogue', shortLabel: 'Gallery', icon: 'grid' },
  ];

  return (
    <div className="glass-alabaster fixed left-3 top-[calc(3.75rem+env(safe-area-inset-top))] z-30 flex items-center gap-1 rounded-full border border-[#133329]/15 px-1.5 py-1.5 shadow-lg sm:bottom-6 sm:left-auto sm:right-8 sm:top-auto sm:px-2.5">
      {modes.map((mode) => {
        const active =
          mode.id === '2d' ? qualityTier === '2d' : qualityTier !== '2d';
        return (
          <button
            key={mode.id}
            type="button"
            onClick={() => setQualityTier(mode.id)}
            className={`relative flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-medium uppercase tracking-wider transition-colors ${
              active
                ? 'text-[#f6f1e9]'
                : 'text-[#133329]/75 hover:text-[#133329]'
            }`}
          >
            {active && (
              <motion.span
                layoutId="quality-tier-pill"
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                className="absolute inset-0 -z-10 rounded-full bg-[#133329] shadow-sm"
              />
            )}
            {mode.icon === 'walk' ? (
              <Images className="h-3 w-3 text-[#d4b475]" />
            ) : (
              <LayoutGrid className="h-3 w-3 text-[#b9975b]" />
            )}
            <span className="sm:hidden">{mode.shortLabel}</span>
            <span className="hidden sm:inline">{mode.label}</span>
          </button>
        );
      })}
    </div>
  );
}
