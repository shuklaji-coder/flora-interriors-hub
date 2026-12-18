import { motion } from 'framer-motion';

interface LogoCutoutPreloaderProps {
  loadedProgress: number;
}

/**
 * Custom Flora Interiors Hub preloader featuring the bespoke emblem artwork,
 * warm pendant-lamp glow, brushed-gold shimmer sweep, and a house-silhouette
 * cutout portal exit into the live showroom.
 */
export function LogoCutoutPreloader({ loadedProgress }: LogoCutoutPreloaderProps) {
  const clampedProgress = Math.max(0, Math.min(100, Math.round(loadedProgress)));

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, pointerEvents: 'none' }}
      transition={{ duration: 0.35, delay: 0.72, ease: 'easeOut' }}
      className="fixed inset-0 z-50 overflow-hidden text-[#133329]"
    >
      {/* Seamless #FEF8EC Parchment Backdrop with Architectural House Portal Cutout Mask */}
      <svg
        viewBox="0 0 1000 1000"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id="flora-blueprint-grid"
            width="46"
            height="46"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 46 0 L 0 0 0 46"
              fill="none"
              stroke="rgba(185,151,91,0.08)"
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
            {/* White keeps the warm cream backdrop opaque; black punches the house portal hole on exit */}
            <rect x="0" y="0" width="1000" height="1000" fill="white" />
            <motion.g
              initial={{ scale: 0 }}
              animate={{ scale: 0 }}
              exit={{ scale: 34 }}
              transition={{
                duration: 0.98,
                ease: [0.76, 0, 0.24, 1],
              }}
              style={{ transformBox: 'view-box', transformOrigin: '500px 440px' }}
            >
              {/* Pitched House Roof & Portal Cutout Silhouette */}
              <path
                d="M424 524 V416 L500 356 L576 416 V524 Z"
                fill="black"
              />
            </motion.g>
          </mask>
        </defs>

        <g mask="url(#flora-logo-cutout-mask)">
          <rect x="0" y="0" width="1000" height="1000" fill="#FEF8EC" />
          <rect x="0" y="0" width="1000" height="1000" fill="url(#flora-blueprint-grid)" />
        </g>

        {/* Expanding Gold House Roofline Rim on Portal Exit */}
        <motion.g
          initial={{ scale: 0.45, opacity: 0 }}
          animate={{ scale: 0.45, opacity: 0 }}
          exit={{ scale: 34, opacity: [0, 0.95, 0] }}
          transition={{
            duration: 0.98,
            ease: [0.76, 0, 0.24, 1],
          }}
          style={{ transformBox: 'view-box', transformOrigin: '500px 440px' }}
        >
          <path
            d="M424 524 V416 L500 356 L576 416 V524 Z"
            fill="none"
            stroke="#b9975b"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
        </motion.g>
      </svg>

      {/* Subtle Corner Architectural Gold Brackets */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, scale: 1.05 }}
        transition={{ duration: 0.4 }}
        className="pointer-events-none absolute inset-0"
      >
        <div className="absolute left-4 top-4 h-12 w-12 border-l border-t border-[#b9975b]/55 sm:left-8 sm:top-8 sm:h-20 sm:w-20" />
        <div className="absolute right-4 top-4 h-12 w-12 border-r border-t border-[#b9975b]/55 sm:right-8 sm:top-8 sm:h-20 sm:w-20" />
        <div className="absolute bottom-4 left-4 h-12 w-12 border-b border-l border-[#b9975b]/55 sm:bottom-8 sm:left-8 sm:h-20 sm:w-20" />
        <div className="absolute bottom-4 right-4 h-12 w-12 border-b border-r border-[#b9975b]/55 sm:bottom-8 sm:right-8 sm:h-20 sm:w-20" />
      </motion.div>

      {/* Center Logo Stage */}
      <motion.div
        exit={{ opacity: 0, scale: 1.08 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex h-full flex-col items-center justify-center px-5 text-center"
      >
        {/* Top Architectural Roof Accent Draw-In */}
        <svg
          viewBox="0 0 180 34"
          className="mb-1 h-6 w-32 sm:h-7 sm:w-40"
          fill="none"
          aria-hidden="true"
        >
          <motion.path
            d="M12 28 L90 5 L168 28"
            pathLength={1}
            strokeDasharray="1"
            stroke="#b9975b"
            strokeOpacity="0.65"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ strokeDashoffset: 1 }}
            animate={{ strokeDashoffset: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>

        {/* Bespoke Brand Emblem Artwork with Cutout Wipe + Lamp Glow + Foil Shimmer */}
        <motion.div
          initial={{ clipPath: 'inset(100% 0% 0% 0%)', scale: 0.94, opacity: 0.25 }}
          animate={{ clipPath: 'inset(0% 0% 0% 0%)', scale: 1, opacity: 1 }}
          transition={{ duration: 0.92, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-[min(86vw,420px)] overflow-hidden sm:w-[460px]"
        >
          <img
            src="/flora-logo.jpg"
            alt="Flora Interiors Hub — Design, Decor, Live Better"
            className="block h-auto w-full select-none [mask-image:radial-gradient(ellipse_96%_94%_at_50%_50%,black_78%,transparent_100%)]"
            draggable={false}
          />

          {/* Warm Amber Pendant-Lamp Bulb Glow Inside the Logo Illustration */}
          <motion.div
            animate={{ opacity: [0.28, 0.85, 0.32], scale: [0.85, 1.2, 0.88] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute left-[57%] top-[34%] h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f5c76b]/55 blur-xl sm:h-14 sm:w-14"
          />

          {/* Brushed Gold Foil Shimmer Sweep Across the Logo */}
          <motion.div
            initial={{ x: '-120%' }}
            animate={{ x: '230%' }}
            transition={{
              duration: 1.35,
              delay: 0.72,
              repeat: Infinity,
              repeatDelay: 2.2,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="pointer-events-none absolute inset-y-0 left-0 w-[34%] -skew-x-12 bg-gradient-to-r from-transparent via-[#fffcf4]/60 to-transparent"
          />
        </motion.div>

        {/* Minimal Architectural Progress Bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.38 }}
          className="mt-5 w-[min(74vw,320px)]"
        >
          <div className="mb-2 flex items-center justify-between text-[9px] font-semibold uppercase tracking-[0.22em] text-[#133329]/75 sm:text-[10px]">
            <span>Entering Showroom</span>
            <span className="font-mono text-[#9b7a3d]">{clampedProgress}%</span>
          </div>
          <div className="relative h-[3px] w-full overflow-hidden rounded-full bg-[#133329]/12">
            <motion.div
              className="h-full origin-left rounded-full bg-gradient-to-r from-[#133329] via-[#b9975b] to-[#d4b475]"
              initial={{ width: '0%' }}
              animate={{ width: `${Math.max(8, clampedProgress)}%` }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
            />
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
