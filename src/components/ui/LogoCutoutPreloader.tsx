import { motion } from 'framer-motion';

interface LogoCutoutPreloaderProps {
  loadedProgress: number;
}

/**
 * Full-screen architectural logo cutout reveal curtain.
 * Punches an expanding Flora Arch + botanical crest cutout through the emerald
 * backdrop using an SVG mask so the live showroom emerges directly from inside the brand mark.
 */
export function LogoCutoutPreloader({ loadedProgress }: LogoCutoutPreloaderProps) {
  const clampedProgress = Math.max(0, Math.min(100, Math.round(loadedProgress)));

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, pointerEvents: 'none' }}
      transition={{ duration: 0.4, delay: 0.65, ease: 'easeOut' }}
      className="fixed inset-0 z-50 overflow-hidden text-[#f6f1e9]"
    >
      {/* Masked Deep Emerald Backdrop with Expanding Flora Arch Cutout */}
      <svg
        viewBox="0 0 1000 1000"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="flora-curtain-grad" cx="50%" cy="46%" r="70%">
            <stop offset="0%" stopColor="#133329" />
            <stop offset="55%" stopColor="#0d261e" />
            <stop offset="100%" stopColor="#071711" />
          </radialGradient>

          <pattern
            id="flora-arch-grid"
            width="42"
            height="42"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 42 0 L 0 0 0 42"
              fill="none"
              stroke="rgba(212,180,117,0.09)"
              strokeWidth="1"
            />
          </pattern>

          <mask
            id="flora-logo-cutout-mask"
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="1000"
            height="1000"
          >
            {/* White preserves emerald curtain; black punches transparent cutout portal */}
            <rect x="0" y="0" width="1000" height="1000" fill="white" />
            <motion.g
              initial={{ scale: 0 }}
              animate={{ scale: 0.56 }}
              exit={{ scale: 34 }}
              transition={{
                duration: 0.95,
                ease: [0.76, 0, 0.24, 1],
              }}
              style={{ transformBox: 'view-box', transformOrigin: '500px 430px' }}
            >
              {/* Architectural Arch Silhouette Cutout */}
              <path
                d="M436 512 V412 A64 64 0 0 1 564 412 V512 Z"
                fill="black"
              />
              {/* Outer Circular Halo Cutout Accent */}
              <circle cx="500" cy="416" r="96" fill="none" stroke="black" strokeWidth="6" />
            </motion.g>
          </mask>
        </defs>

        {/* Masked Curtain Layer */}
        <g mask="url(#flora-logo-cutout-mask)">
          <rect x="0" y="0" width="1000" height="1000" fill="url(#flora-curtain-grad)" />
          <rect x="0" y="0" width="1000" height="1000" fill="url(#flora-arch-grid)" />
        </g>

        {/* Synchronized Expanding Gold Rim Around the Cutout Portal */}
        <motion.g
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 0.56, opacity: 0.95 }}
          exit={{ scale: 34, opacity: 0 }}
          transition={{
            duration: 0.95,
            ease: [0.76, 0, 0.24, 1],
          }}
          style={{ transformBox: 'view-box', transformOrigin: '500px 430px' }}
        >
          <path
            d="M436 512 V412 A64 64 0 0 1 564 412 V512 Z"
            fill="none"
            stroke="#d4b475"
            strokeWidth="2.4"
          />
          <circle
            cx="500"
            cy="416"
            r="96"
            fill="none"
            stroke="#e8c985"
            strokeOpacity="0.65"
            strokeWidth="1.6"
          />
        </motion.g>
      </svg>

      {/* Corner Architectural Brackets */}
      <motion.div
        exit={{ opacity: 0, scale: 1.06 }}
        transition={{ duration: 0.35 }}
        className="pointer-events-none absolute inset-0"
      >
        <div className="absolute left-4 top-4 h-14 w-14 border-l border-t border-[#d4b475]/55 sm:left-8 sm:top-8 sm:h-24 sm:w-24" />
        <div className="absolute right-4 top-4 h-14 w-14 border-r border-t border-[#d4b475]/55 sm:right-8 sm:top-8 sm:h-24 sm:w-24" />
        <div className="absolute bottom-4 left-4 h-14 w-14 border-b border-l border-[#d4b475]/55 sm:bottom-8 sm:left-8 sm:h-24 sm:w-24" />
        <div className="absolute bottom-4 right-4 h-14 w-14 border-b border-r border-[#d4b475]/55 sm:bottom-8 sm:right-8 sm:h-24 sm:w-24" />
      </motion.div>

      {/* Center Monogram Draw-In + Stencil Cutout Typography */}
      <motion.div
        exit={{ opacity: 0, scale: 1.08 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex h-full flex-col items-center justify-center px-5 text-center"
      >
        {/* Botanical FH Architectural Crest */}
        <div className="relative -mt-10 flex h-28 w-28 items-center justify-center sm:h-32 sm:w-32">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-0 rounded-full border border-dashed border-[#d4b475]/45"
          />

          <svg
            viewBox="0 0 120 120"
            className="h-24 w-24 sm:h-28 sm:w-28"
            fill="none"
            aria-hidden="true"
          >
            {/* Outer Seal Circle */}
            <motion.circle
              cx="60"
              cy="60"
              r="52"
              pathLength={1}
              strokeDasharray="1"
              stroke="#d4b475"
              strokeOpacity="0.55"
              strokeWidth="1.2"
              initial={{ strokeDashoffset: 1 }}
              animate={{ strokeDashoffset: 0 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            />
            {/* Architectural Arch */}
            <motion.path
              d="M36 90 V50 A24 24 0 0 1 84 50 V90"
              pathLength={1}
              strokeDasharray="1"
              stroke="#f6f1e9"
              strokeWidth="1.8"
              strokeLinecap="round"
              initial={{ strokeDashoffset: 1 }}
              animate={{ strokeDashoffset: 0 }}
              transition={{ duration: 0.85, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            />
            {/* Botanical Symmetrical Leaves */}
            <motion.path
              d="M60 88 C60 71 71 61 81 58 C78 72 70 81 60 88 Z M60 88 C60 71 49 61 39 58 C42 72 50 81 60 88 Z"
              pathLength={1}
              strokeDasharray="1"
              stroke="#d4b475"
              strokeWidth="1.35"
              strokeLinejoin="round"
              initial={{ strokeDashoffset: 1, fillOpacity: 0 }}
              animate={{ strokeDashoffset: 0, fillOpacity: 0.18 }}
              fill="#d4b475"
              transition={{ duration: 0.95, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            />
            {/* Cutout Monogram Initials */}
            <motion.text
              x="60"
              y="55"
              textAnchor="middle"
              fill="#e8c985"
              fontFamily="serif"
              fontSize="22"
              fontWeight="600"
              letterSpacing="3"
              initial={{ opacity: 0, clipPath: 'inset(100% 0 0 0)' }}
              animate={{ opacity: 1, clipPath: 'inset(0% 0 0 0)' }}
              transition={{ duration: 0.65, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              FH
            </motion.text>
          </svg>
        </div>

        {/* Stencil Cutout Brand Lockup */}
        <div className="mt-7 overflow-hidden">
          <motion.div
            initial={{ opacity: 0, letterSpacing: '0.6em' }}
            animate={{ opacity: 1, letterSpacing: '0.38em' }}
            transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="text-[9px] font-medium uppercase text-[#d4b475] sm:text-[10px]"
          >
            Complete Interior Design Supply
          </motion.div>

          {/* Horizontal Gold Cutout Slit Line */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-3 h-[1px] w-48 origin-center bg-gradient-to-r from-transparent via-[#d4b475] to-transparent sm:w-72"
          />

          <motion.h1
            initial={{ clipPath: 'inset(50% 0 50% 0)', opacity: 0, letterSpacing: '0.22em' }}
            animate={{ clipPath: 'inset(0% 0 0% 0)', opacity: 1, letterSpacing: '0.09em' }}
            transition={{ duration: 0.95, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="mt-3 font-serif text-[clamp(2rem,7vw,4.3rem)] font-medium leading-none text-white drop-shadow-[0_10px_28px_rgba(0,0,0,0.65)]"
          >
            FLORA <span className="flora-gold-text-shimmer">INTERIORS</span>
          </motion.h1>

          <motion.p
            initial={{ clipPath: 'inset(0 50% 0 50%)', opacity: 0 }}
            animate={{ clipPath: 'inset(0 0% 0 0%)', opacity: 1 }}
            transition={{ duration: 0.75, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="mt-2.5 font-serif text-base uppercase tracking-[0.34em] text-[#ebe2d3]/90 sm:text-lg"
          >
            HUB
          </motion.p>
        </div>

        {/* Minimal Loading Gauge */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.35 }}
          className="mt-8 w-[min(76vw,340px)]"
        >
          <div className="mb-2.5 flex items-center justify-between text-[9px] font-semibold uppercase tracking-[0.2em] text-[#ebe2d3]/70">
            <span>Unveiling Showroom</span>
            <span className="text-[#e8c985]">{clampedProgress}%</span>
          </div>
          <div className="relative grid h-[3px] grid-cols-12 gap-1 overflow-hidden rounded-full">
            {Array.from({ length: 12 }).map((_, index) => (
              <motion.span
                key={index}
                animate={{
                  opacity: (clampedProgress / 100) * 12 > index ? 1 : 0.2,
                }}
                transition={{ duration: 0.25 }}
                className="rounded-full bg-[#e8c985]"
              />
            ))}
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
