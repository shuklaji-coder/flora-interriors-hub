import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BadgePercent,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Package,
  Play,
  ShieldCheck,
  Truck,
  Users,
  Video,
} from 'lucide-react';
import type { ProductCategory, ProductItem } from '../../config/showroomConfig';
import type { BrowseCategoryIconKey } from '../../config/siteCmsConfig';
import { useShowroomStore } from '../../store/useShowroomStore';
import { ProductCard } from './ProductCard';

function DualToneCategoryIcon({ kind }: { kind: BrowseCategoryIconKey }) {
  const stroke = '#133329';
  const accent = '#d4b475';

  switch (kind) {
    case 'wallpapers':
      return (
        <svg viewBox="0 0 64 64" className="h-14 w-14" fill="none" aria-hidden="true">
          <rect x="14" y="12" width="28" height="40" rx="3" fill={accent} fillOpacity="0.35" stroke={stroke} strokeWidth="2.4" />
          <path d="M42 12h4a4 4 0 0 1 4 4v32a4 4 0 0 1-4 4h-4" stroke={stroke} strokeWidth="2.4" />
          <circle cx="46" cy="16" r="3" fill={accent} stroke={stroke} strokeWidth="2" />
          <path d="M24 23l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" fill={accent} stroke={stroke} strokeWidth="1.6" />
          <path d="M33 36l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1z" fill={accent} stroke={stroke} strokeWidth="1.4" />
        </svg>
      );
    case 'sanitaryware':
      return (
        <svg viewBox="0 0 64 64" className="h-14 w-14" fill="none" aria-hidden="true">
          <rect x="21" y="10" width="22" height="14" rx="2.5" stroke={stroke} strokeWidth="2.4" />
          <rect x="27" y="15" width="10" height="4" rx="2" fill={accent} stroke={stroke} strokeWidth="1.6" />
          <path d="M18 28h28a0 0 0 0 1 0 0c0 9-6 15-14 15s-14-6-14-15z" fill={accent} fillOpacity="0.3" stroke={stroke} strokeWidth="2.4" />
          <path d="M25 42l-2 12h18l-2-12" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M18 54h28" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'bath':
      return (
        <svg viewBox="0 0 64 64" className="h-14 w-14" fill="none" aria-hidden="true">
          <rect x="19" y="10" width="26" height="36" rx="7" fill={accent} fillOpacity="0.22" stroke={stroke} strokeWidth="2.4" />
          <circle cx="32" cy="25" r="7" fill="white" stroke={stroke} strokeWidth="2.2" />
          <path d="M32 25l3-3" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="27" cy="39" r="2.2" fill={accent} stroke={stroke} strokeWidth="1.6" />
          <circle cx="37" cy="39" r="2.2" fill={accent} stroke={stroke} strokeWidth="1.6" />
          <path d="M26 46v8M38 46v8" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'fans':
      return (
        <svg viewBox="0 0 64 64" className="h-14 w-14" fill="none" aria-hidden="true">
          <path d="M32 10v16M25 10h14" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="20" cy="32" rx="9" ry="4.5" transform="rotate(-18 20 32)" stroke={stroke} strokeWidth="2.2" />
          <ellipse cx="44" cy="32" rx="9" ry="4.5" transform="rotate(18 44 32)" stroke={stroke} strokeWidth="2.2" />
          <ellipse cx="32" cy="44" rx="4.5" ry="9" stroke={stroke} strokeWidth="2.2" />
          <circle cx="32" cy="32" r="5" fill={accent} stroke={stroke} strokeWidth="2.2" />
        </svg>
      );
    case 'lights':
      return (
        <svg viewBox="0 0 64 64" className="h-14 w-14" fill="none" aria-hidden="true">
          <path d="M32 17a12 12 0 0 0-8 21c1.5 1.4 2.5 3 2.8 5h10.4c.3-2 1.3-3.6 2.8-5a12 12 0 0 0-8-21z" fill={accent} fillOpacity="0.25" stroke={stroke} strokeWidth="2.4" />
          <rect x="26.5" y="43" width="11" height="7" rx="2" fill={accent} stroke={stroke} strokeWidth="2" />
          <path d="M32 25v11M28 29c0-2 2-3.5 4-3.5s4 1.5 4 3.5" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <path d="M32 8v4M16 14l3 3M48 14l-3 3M11 29h4M49 29h4" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'hinges':
      return (
        <svg viewBox="0 0 64 64" className="h-14 w-14" fill="none" aria-hidden="true">
          <rect x="14" y="14" width="15" height="36" rx="2" fill={accent} fillOpacity="0.22" stroke={stroke} strokeWidth="2.2" />
          <rect x="35" y="14" width="15" height="36" rx="2" fill={accent} fillOpacity="0.22" stroke={stroke} strokeWidth="2.2" />
          <rect x="29" y="10" width="6" height="44" rx="3" fill="white" stroke={stroke} strokeWidth="2.2" />
          {[22, 32, 42].map((cy) => (
            <g key={cy}>
              <circle cx="21.5" cy={cy} r="2.2" fill={accent} stroke={stroke} strokeWidth="1.4" />
              <circle cx="42.5" cy={cy} r="2.2" fill={accent} stroke={stroke} strokeWidth="1.4" />
            </g>
          ))}
        </svg>
      );
    case 'artefacts':
      return (
        <svg viewBox="0 0 64 64" className="h-14 w-14" fill="none" aria-hidden="true">
          <circle cx="32" cy="18" r="6" fill={accent} stroke={stroke} strokeWidth="2.2" />
          <circle cx="32" cy="18" r="2" fill={stroke} />
          <path d="M32 24v7" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M22 44c0-7 4.5-13 10-13s10 6 10 13" fill={accent} fillOpacity="0.28" stroke={stroke} strokeWidth="2.4" />
          <rect x="17" y="44" width="30" height="7" rx="3.5" stroke={stroke} strokeWidth="2.4" />
        </svg>
      );
    case 'kitchen':
      return (
        <svg viewBox="0 0 64 64" className="h-14 w-14" fill="none" aria-hidden="true">
          <rect x="11" y="14" width="42" height="14" rx="2" fill={accent} fillOpacity="0.28" stroke={stroke} strokeWidth="2.2" />
          <path d="M25 14v14M39 14v14" stroke={stroke} strokeWidth="2" />
          <rect x="11" y="34" width="42" height="18" rx="2" stroke={stroke} strokeWidth="2.2" />
          <path d="M11 40h42M25 34v18M39 34v18" stroke={stroke} strokeWidth="2" />
          <circle cx="18" cy="46" r="1.6" fill={accent} />
          <circle cx="32" cy="46" r="1.6" fill={accent} />
          <circle cx="46" cy="46" r="1.6" fill={accent} />
        </svg>
      );
    case 'veneer':
      return (
        <svg viewBox="0 0 64 64" className="h-14 w-14" fill="none" aria-hidden="true">
          <rect x="14" y="12" width="36" height="40" rx="3" fill={accent} fillOpacity="0.28" stroke={stroke} strokeWidth="2.4" />
          <path d="M22 12v40M30 12v40M38 12v40M44 12v40" stroke={stroke} strokeWidth="1.8" strokeDasharray="3 2" />
          <path d="M14 26c8-3 14 3 22 0s8 2 14 0" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'laminate':
      return (
        <svg viewBox="0 0 64 64" className="h-14 w-14" fill="none" aria-hidden="true">
          <rect x="12" y="20" width="30" height="32" rx="3" fill="white" stroke={stroke} strokeWidth="2.2" />
          <rect x="20" y="14" width="30" height="32" rx="3" fill={accent} fillOpacity="0.35" stroke={stroke} strokeWidth="2.2" />
          <circle cx="35" cy="30" r="5" fill="white" stroke={stroke} strokeWidth="2" />
        </svg>
      );
    case 'plywood':
      return (
        <svg viewBox="0 0 64 64" className="h-14 w-14" fill="none" aria-hidden="true">
          <path d="M12 22l20-9 20 9-20 9-20-9z" fill={accent} fillOpacity="0.4" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M12 31l20 9 20-9M12 40l20 9 20-9" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'curtains':
      return (
        <svg viewBox="0 0 64 64" className="h-14 w-14" fill="none" aria-hidden="true">
          <path d="M10 14h44" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M14 14v38h14c0-10 4-16 4-24V14" fill={accent} fillOpacity="0.3" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M50 14v38H36c0-10-4-16-4-24V14" fill={accent} fillOpacity="0.3" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M14 34h12M38 34h12" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'mattress':
      return (
        <svg viewBox="0 0 64 64" className="h-14 w-14" fill="none" aria-hidden="true">
          <rect x="10" y="24" width="44" height="18" rx="4" fill={accent} fillOpacity="0.32" stroke={stroke} strokeWidth="2.4" />
          <rect x="14" y="17" width="15" height="7" rx="3" fill="white" stroke={stroke} strokeWidth="2" />
          <rect x="35" y="17" width="15" height="7" rx="3" fill="white" stroke={stroke} strokeWidth="2" />
          <path d="M14 42v6M50 42v6M10 33h44" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
  }
}

export function BrowseByCategoriesSection({
  selectedCategory,
  onSelectCategory,
}: {
  selectedCategory: 'All' | ProductCategory;
  onSelectCategory: (cat: ProductCategory) => void;
}) {
  const [isPaused, setIsPaused] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const halfRef = useRef<HTMLDivElement | null>(null);
  const offsetRef = useRef<number | null>(null);

  const categories = useShowroomStore((s) => s.siteCms.categories);
  const autoSlide = useShowroomStore((s) => s.siteCms.sections.categoriesAutoSlide);
  const speedSec = useShowroomStore((s) => s.siteCms.sections.categoriesSlideSpeedSec);

  const activeCategories = useMemo(
    () => categories.filter((c) => c.active),
    [categories]
  );

  useEffect(() => {
    if (!autoSlide || activeCategories.length === 0) {
      if (trackRef.current) {
        trackRef.current.style.transform = 'translate3d(0px, 0, 0)';
      }
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const halfWidth = halfRef.current?.offsetWidth || 0;
      if (halfWidth > 0 && trackRef.current) {
        if (offsetRef.current === null) {
          offsetRef.current = -halfWidth;
        }
        if (!isPaused) {
          const pxPerSec = halfWidth / Math.max(10, speedSec || 38);
          // Positive increment moves track from left (-halfWidth) toward right (0)
          offsetRef.current += pxPerSec * dt;
          if (offsetRef.current >= 0) {
            offsetRef.current -= halfWidth;
          } else if (offsetRef.current < -halfWidth) {
            offsetRef.current += halfWidth;
          }
          trackRef.current.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
        }
      }
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [autoSlide, isPaused, speedSec, activeCategories.length]);

  const nudgeSlide = (dir: -1 | 1) => {
    const halfWidth = halfRef.current?.offsetWidth || 0;
    if (!halfWidth || !trackRef.current) return;
    const current = offsetRef.current ?? -halfWidth;
    let next = current + dir * 220;
    while (next >= 0) next -= halfWidth;
    while (next < -halfWidth) next += halfWidth;
    offsetRef.current = next;
    trackRef.current.style.transform = `translate3d(${next}px, 0, 0)`;
  };

  if (activeCategories.length === 0) return null;

  return (
    <section
      id="browse-categories"
      aria-label="Shop by Category Browse by Categories"
      className="mt-12 sm:mt-16"
    >
      <div className="text-center">
        <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#b9975b]">
          Shop by Category
        </div>
        <h3 className="mt-1 font-serif text-3xl font-semibold text-[#133329] sm:text-4xl">
          Browse by <span className="italic text-[#b9975b]">Categories</span>
        </h3>
      </div>

      <div
        className="relative -mx-3 mt-6 overflow-hidden py-3 sm:-mx-2"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[#f6f1e9] to-transparent sm:w-14" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[#f6f1e9] to-transparent sm:w-14" />

        {autoSlide && (
          <>
            <button
              type="button"
              aria-label="Slide categories left"
              onClick={() => nudgeSlide(-1)}
              className="absolute left-1 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-[#133329]/15 bg-white/95 text-[#133329] shadow-md transition hover:border-[#b9975b] hover:bg-[#133329] hover:text-white sm:h-9 sm:w-9"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Slide categories right"
              onClick={() => nudgeSlide(1)}
              className="absolute right-1 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-[#133329]/15 bg-white/95 text-[#133329] shadow-md transition hover:border-[#b9975b] hover:bg-[#133329] hover:text-white sm:h-9 sm:w-9"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}

        <div
          ref={trackRef}
          className="flex w-max will-change-transform"
        >
          {(autoSlide ? [0, 1] : [0]).map((copyIdx) => (
            <div
              key={copyIdx}
              ref={copyIdx === 0 ? halfRef : undefined}
              aria-hidden={copyIdx === 1}
              className="flex shrink-0 gap-3.5 pr-3.5 sm:gap-4 sm:pr-4"
            >
              {activeCategories.map((item, idx) => {
                const active = selectedCategory === item.category;
                return (
                  <motion.button
                    key={`${item.id}-${copyIdx}`}
                    type="button"
                    whileHover={{ y: -6 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onSelectCategory(item.category)}
                    className={`group flex min-h-[152px] w-[144px] shrink-0 flex-col items-center justify-center gap-3 rounded-xl border p-4 text-center transition duration-200 sm:w-[168px] ${
                      active
                        ? 'border-[#b9975b] bg-white shadow-[0_14px_30px_rgba(19,51,41,0.14)] ring-1 ring-[#b9975b]'
                        : idx % 2 === 0
                        ? 'border-[#133329]/10 bg-white hover:border-[#b9975b] hover:shadow-[0_12px_26px_rgba(19,51,41,0.1)]'
                        : 'border-[#133329]/10 bg-[#ebe2d3]/45 hover:border-[#b9975b] hover:bg-white hover:shadow-[0_12px_26px_rgba(19,51,41,0.1)]'
                    }`}
                  >
                    <div className="transition-transform duration-200 group-hover:scale-105">
                      <DualToneCategoryIcon kind={item.icon} />
                    </div>
                    <span className="text-[12.5px] font-medium leading-tight text-[#133329]">
                      {item.label}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

type BestsellerTab = 'top-selling' | 'trending' | 'recent' | 'top-rated';

function SmoothVideoPlayer({
  src,
  poster,
  autoPlay = false,
  loop = false,
  muted = false,
  className = 'h-full w-full object-cover',
}: {
  src?: string;
  poster?: string;
  autoPlay?: boolean;
  loop?: boolean;
  muted?: boolean;
  className?: string;
}) {
  const [isBuffering, setIsBuffering] = useState(autoPlay);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    setIsBuffering(autoPlay);
    const vid = videoRef.current;
    if (autoPlay && vid) {
      vid.play().catch(() => {});
    }
  }, [src, autoPlay]);

  return (
    <div className="relative flex h-full w-full items-center justify-center bg-[#0e271f]">
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        controls
        autoPlay={autoPlay}
        loop={loop}
        muted={muted}
        playsInline
        preload={autoPlay ? 'auto' : 'metadata'}
        onLoadedData={() => setIsBuffering(false)}
        onCanPlay={() => setIsBuffering(false)}
        onPlaying={() => setIsBuffering(false)}
        onWaiting={() => setIsBuffering(true)}
        className={className}
      />
      {isBuffering && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/35 backdrop-blur-[1px]">
          <Loader2 className="h-7 w-7 animate-spin text-[#d4b475]" />
          <span className="rounded-full bg-[#133329]/85 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#f6f1e9]">
            Loading Stream...
          </span>
        </div>
      )}
    </div>
  );
}

export function TrustStripBar() {
  const trustBadges = useShowroomStore((s) => s.siteCms.brandInfo.trustBadges);
  const icons = [Users, Truck, ShieldCheck];
  return (
    <div className="border-b border-[#133329]/10 bg-white/80 px-3 py-2.5 sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-1.5 text-[11px] font-medium text-[#133329]/85 sm:text-xs">
        {trustBadges.map((badge, idx) => {
          const Icon = icons[idx % icons.length];
          return (
            <span key={`${badge}-${idx}`} className="inline-flex items-center gap-1.5">
              <Icon className="h-3.5 w-3.5 text-[#b9975b]" />
              {badge}
            </span>
          );
        })}
      </div>
    </div>
  );
}

export function WhatsNewBentoGrid({
  onSelectCategory,
}: {
  onSelectCategory: (cat: ProductCategory) => void;
}) {
  const bentoItems = useShowroomStore((s) => s.siteCms.bentoItems);
  if (bentoItems.length === 0) return null;
  const [lead, ...rest] = bentoItems;

  return (
    <section aria-label="Curated Collections Bento Grid" className="mt-12 sm:mt-16">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#133329]/12 pb-4">
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#b9975b]">
            Curated For You
          </div>
          <h3 className="mt-1 font-serif text-2xl font-semibold text-[#133329] sm:text-3xl lg:text-4xl">
            What&apos;s New at Flora{' '}
            <span className="italic text-[#b9975b]">Interiors Hub</span>
          </h3>
        </div>
        <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#133329]/65">
          Tap any look to shop the collection
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3.5 sm:gap-4 lg:grid-cols-12">
        {/* Large Tall Feature Tile (Left) */}
        <motion.button
          type="button"
          whileHover={{ y: -3 }}
          onClick={() => onSelectCategory(lead.category)}
          className="group relative min-h-[280px] overflow-hidden rounded-2xl border border-[#133329]/12 bg-[#133329] text-left shadow-sm lg:col-span-5 lg:min-h-[430px]"
        >
          <img
            src={lead.imageUrl}
            alt={lead.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
            <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#d4b475]">
              {lead.tag}
            </div>
            <h4 className="mt-1 font-serif text-2xl font-semibold text-white sm:text-3xl">
              {lead.title}
            </h4>
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#133329] transition group-hover:bg-[#d4b475]">
              {lead.cta}
              <ArrowRight className="h-3 w-3" />
            </span>
          </div>
        </motion.button>

        {/* 2x2 Grid (Right) */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 lg:col-span-7">
          {rest.map((tile) => (
            <motion.button
              key={tile.id}
              type="button"
              whileHover={{ y: -3 }}
              onClick={() => onSelectCategory(tile.category)}
              className="group relative aspect-[16/10] overflow-hidden rounded-2xl border border-[#133329]/12 bg-[#133329] text-left shadow-sm lg:aspect-auto lg:min-h-[205px]"
            >
              <img
                src={tile.imageUrl}
                alt={tile.title}
                loading="lazy"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                <div className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#d4b475]">
                  {tile.tag}
                </div>
                <h4 className="mt-0.5 font-serif text-xl font-semibold text-white">
                  {tile.title}
                </h4>
                <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#f6f1e9] transition group-hover:text-[#d4b475]">
                  {tile.cta}
                  <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function RealHomesReelsSection() {
  const reelTrackRef = useRef<HTMLDivElement | null>(null);
  const [activeReelId, setActiveReelId] = useState<string | null>(null);
  const videos = useShowroomStore((s) => s.siteCms.videos);
  const brandInfo = useShowroomStore((s) => s.siteCms.brandInfo);
  const reels = useMemo(
    () => videos.filter((v) => Boolean(v.videoUrl)),
    [videos]
  );

  const scrollReels = (dir: -1 | 1) => {
    reelTrackRef.current?.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  if (reels.length === 0) return null;

  return (
    <section
      aria-label="Real Homes Real Transformations Showroom Reels"
      className="mt-14 overflow-hidden rounded-2xl bg-[#133329] px-4 py-10 text-[#f6f1e9] shadow-lg sm:mt-20 sm:rounded-3xl sm:px-8 sm:py-14"
    >
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d4b475]/55 bg-[#d4b475]/10 px-4 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#d4b475]">
          <Video className="h-3 w-3" />
          Follow Our Journey
        </span>
        <h3 className="mt-3 font-serif text-3xl font-semibold text-white sm:text-4xl">
          Real Homes.{' '}
          <span className="italic text-[#d4b475]">Real Transformations.</span>
        </h3>
        <p className="mt-1 text-xs font-medium tracking-widest text-[#d4b475]">
          {brandInfo.instagramHashtag}
        </p>
      </div>

      <div className="relative mt-8">
        <button
          type="button"
          aria-label="Scroll reels left"
          onClick={() => scrollReels(-1)}
          className="absolute -left-1 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#133329]/90 text-white shadow-lg transition hover:border-[#d4b475] sm:flex"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          aria-label="Scroll reels right"
          onClick={() => scrollReels(1)}
          className="absolute -right-1 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#133329]/90 text-white shadow-lg transition hover:border-[#d4b475] sm:flex"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        <div
          ref={reelTrackRef}
          className="no-scrollbar flex gap-4 overflow-x-auto pb-2 sm:px-4"
        >
          {reels.map((reel) => {
            const isPlaying = activeReelId === reel.id;
            return (
              <div
                key={reel.id}
                className="group relative aspect-[9/14] w-[220px] shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-black shadow-md transition-transform duration-300 hover:-translate-y-1 sm:w-[250px]"
              >
                {isPlaying && reel.videoUrl ? (
                  <SmoothVideoPlayer
                    src={reel.videoUrl}
                    poster={reel.posterUrl}
                    autoPlay
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <>
                    <img
                      src={reel.posterUrl}
                      alt={reel.title}
                      loading="lazy"
                      className="h-full w-full object-cover opacity-90 transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/25" />
                    <button
                      type="button"
                      aria-label={`Play ${reel.title}`}
                      onClick={() => setActiveReelId(reel.id)}
                      className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-black/55 text-white backdrop-blur-sm transition group-hover:scale-110 group-hover:border-[#d4b475] group-hover:bg-[#d4b475] group-hover:text-[#133329]"
                    >
                      <Play className="ml-0.5 h-5 w-5 fill-current" />
                    </button>
                    <div className="absolute inset-x-0 bottom-0 p-3.5">
                      <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#d4b475] backdrop-blur-sm">
                        {reel.durationLabel}
                      </span>
                      <div className="mt-1.5 line-clamp-2 font-serif text-base font-medium leading-tight text-white">
                        {reel.title}
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-7 flex justify-center">
        <a
          href={`https://wa.me/${(brandInfo.whatsappNumber || '918655870090').replace(/\D/g, '')}?text=${encodeURIComponent(
            `Hello ${brandInfo.name}, please share live showroom videos and catalog details.`
          )}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-[#d4b475] px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#133329] transition hover:bg-[#e1c489]"
        >
          Request Live Showroom Video Tour
          <ArrowRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </section>
  );
}

export function ElevateLifestyleSection({
  onLaunchVirtualTour,
}: {
  onLaunchVirtualTour: () => void;
}) {
  const setActiveExperienceModal = useShowroomStore((s) => s.setActiveExperienceModal);

  const cards = [
    {
      id: 'exp-bouquet',
      title: 'BOUQUET OF PRODUCTS',
      subtitle: 'Curated Bath, Kitchen & Lighting Bundles',
      imageUrl: '/photos/IMG_4857.webp',
      onClick: () => setActiveExperienceModal('bouquet'),
    },
    {
      id: 'exp-associate',
      title: 'ASSOCIATE WITH US',
      subtitle: 'Architect, Designer & Trade Partner Program',
      imageUrl: '/photos/IMG_4853.webp',
      onClick: () => setActiveExperienceModal('associates'),
    },
    {
      id: 'exp-makeover',
      title: 'SMART MAKEOVER',
      subtitle: 'Room-by-Room Guided Interior Upgrades',
      imageUrl: '/photos/IMG_4862.webp',
      onClick: () => setActiveExperienceModal('makeover'),
    },
    {
      id: 'exp-virtual-tour',
      title: 'VIRTUAL SHOWROOM TOUR',
      subtitle: 'Explore All 6 Pune Showroom Zones Live',
      imageUrl: '/photos/IMG_4848.webp',
      onClick: onLaunchVirtualTour,
    },
  ];

  return (
    <section aria-label="Our Expertise Elevate Your Lifestyle" className="mt-14 sm:mt-20">
      <div className="text-center">
        <div className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#b9975b]">
          Our Expertise
        </div>
        <h3 className="mt-1 font-serif text-3xl font-semibold text-[#133329] sm:text-4xl">
          Elevate Your <span className="italic text-[#b9975b]">Lifestyle</span>
        </h3>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <motion.button
            key={card.id}
            type="button"
            whileHover={{ y: -6 }}
            whileTap={{ scale: 0.98 }}
            onClick={card.onClick}
            className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#133329]/12 bg-[#133329] text-left shadow-sm transition hover:border-[#b9975b] hover:shadow-xl"
          >
            <img
              src={card.imageUrl}
              alt={card.title}
              loading="lazy"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
              <div className="text-[10px] font-medium text-[#ebe2d3]/85">
                {card.subtitle}
              </div>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span className="text-sm font-bold uppercase tracking-[0.1em] text-white">
                  {card.title}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#d4b475] transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </section>
  );
}

export function ShopBestsellersTabs({
  onJumpToZone,
}: {
  onJumpToZone: (product: ProductItem) => void;
}) {
  const [activeTab, setActiveTab] = useState<BestsellerTab>('top-selling');
  const products = useShowroomStore((s) => s.products);
  const reviews = useShowroomStore((s) => s.reviews);
  const wishlistIds = useShowroomStore((s) => s.wishlistIds);
  const toggleWishlist = useShowroomStore((s) => s.toggleWishlist);
  const setSelectedProduct = useShowroomStore((s) => s.setSelectedProduct);
  const addToCart = useShowroomStore((s) => s.addToCart);

  const tabProducts = useMemo(() => {
    if (activeTab === 'top-selling') {
      const list = products.filter((p) => p.bestSeller);
      return (list.length >= 4 ? list : products).slice(0, 8);
    }
    if (activeTab === 'trending') {
      const list = products.filter((p) => p.featured);
      return (list.length >= 4 ? list : products).slice(0, 8);
    }
    if (activeTab === 'recent') {
      return [...products].slice(-8).reverse();
    }
    // top-rated
    const ratingMap = new Map<string, number>();
    for (const r of reviews) {
      ratingMap.set(r.productId, (ratingMap.get(r.productId) || 0) + r.rating);
    }
    return [...products]
      .sort((a, b) => (ratingMap.get(b.id) || 0) - (ratingMap.get(a.id) || 0))
      .slice(0, 8);
  }, [activeTab, products, reviews]);

  const tabs: { id: BestsellerTab; label: string }[] = [
    { id: 'top-selling', label: 'Top Selling' },
    { id: 'trending', label: 'Trending Products' },
    { id: 'recent', label: 'Recently Added' },
    { id: 'top-rated', label: 'Top Rated' },
  ];

  return (
    <section aria-label="Shop Our Bestsellers" className="mt-14 sm:mt-20">
      <div className="text-center">
        <div className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#b9975b]">
          Handpicked For You
        </div>
        <h3 className="mt-1 font-serif text-3xl font-semibold text-[#133329] sm:text-4xl">
          Shop Our <span className="italic text-[#b9975b]">Bestsellers</span>
        </h3>

        <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-[#133329]/15 bg-white/85 p-1.5 shadow-xs backdrop-blur-md">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative rounded-full px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] transition ${
                  active
                    ? 'bg-[#133329] text-[#f6f1e9] shadow-sm'
                    : 'text-[#133329]/75 hover:text-[#133329]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
        {tabProducts.map((product, idx) => (
          <ProductCard
            key={`${activeTab}-${product.id}`}
            product={product}
            isWished={wishlistIds.includes(product.id)}
            onSelect={setSelectedProduct}
            onToggleWishlist={toggleWishlist}
            onAddToCart={addToCart}
            onJumpToZone={onJumpToZone}
            index={idx}
          />
        ))}
      </div>
    </section>
  );
}

export function DigitalVideoShowcase() {
  const videos = useShowroomStore((s) => s.siteCms.videos);
  const featuredVideos = useMemo(() => {
    const landscape = videos.filter((v) => v.aspect === '16:9' && v.videoUrl);
    return (landscape.length > 0 ? landscape : videos.filter((v) => Boolean(v.videoUrl))).slice(0, 4);
  }, [videos]);
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const selectedVideo =
    featuredVideos.find((v) => v.id === selectedVideoId) || featuredVideos[0];

  if (!selectedVideo) return null;

  const isPortrait = selectedVideo.aspect === '9:16';

  return (
    <section aria-label="Product Showcase Digital Experience" className="mt-14 sm:mt-20">
      <div className="text-center">
        <div className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#b9975b]">
          Product Showcase
        </div>
        <h3 className="mt-1 font-serif text-3xl font-semibold text-[#133329] sm:text-4xl">
          See the Future of{' '}
          <span className="italic text-[#b9975b]">Digital Showroom</span>
        </h3>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-[#133329]/12 bg-white p-3 shadow-sm sm:rounded-3xl sm:p-5">
        <div className="relative flex aspect-[16/10] max-h-[540px] w-full items-center justify-center overflow-hidden rounded-xl bg-[#0e271f] sm:aspect-[16/9] sm:rounded-2xl">
          <SmoothVideoPlayer
            key={selectedVideo.id}
            src={selectedVideo.videoUrl || undefined}
            poster={selectedVideo.posterUrl}
            className={`h-full ${isPortrait ? 'w-auto max-w-full object-contain' : 'w-full object-cover'}`}
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {featuredVideos.map((vid) => {
            const active = vid.id === selectedVideo.id;
            return (
              <button
                key={vid.id}
                type="button"
                onClick={() => setSelectedVideoId(vid.id)}
                className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition ${
                  active
                    ? 'border-[#133329] bg-[#133329] text-[#f6f1e9] shadow-sm'
                    : 'border-[#133329]/12 bg-[#f6f1e9]/60 text-[#133329] hover:border-[#b9975b]'
                }`}
              >
                <img
                  src={vid.posterUrl}
                  alt={vid.title}
                  className="h-10 w-14 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0">
                  <div
                    className={`text-[9px] font-semibold uppercase tracking-wider ${
                      active ? 'text-[#d4b475]' : 'text-[#b9975b]'
                    }`}
                  >
                    {vid.categoryLabel}
                  </div>
                  <div className="truncate text-xs font-semibold">{vid.title}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function FooterUspStrip() {
  const cmsUsps = useShowroomStore((s) => s.siteCms.usps);
  const icons = [Truck, CheckCircle2, BadgePercent, Package, Award];

  return (
    <div className="border-t border-[#133329]/15 bg-[#133329] px-4 py-6 text-[#f6f1e9] sm:px-8">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {cmsUsps.map((usp, idx) => {
          const Icon = icons[idx % icons.length];
          return (
            <div
              key={usp.id}
              className="flex items-center gap-3 rounded-xl border border-white/12 bg-white/5 px-3.5 py-3"
            >
              <Icon className="h-5 w-5 shrink-0 text-[#d4b475]" />
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-white">
                  {usp.title}
                </div>
                <div className="truncate text-[10px] text-[#ebe2d3]/75">
                  {usp.desc}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function FloatingWhatsAppButton() {
  const brandInfo = useShowroomStore((s) => s.siteCms.brandInfo);
  const waNum = (brandInfo.whatsappNumber || brandInfo.phone || '918655870090').replace(/\D/g, '');
  const fullWa = waNum.length === 10 ? `91${waNum}` : waNum;
  return (
    <a
      href={`https://wa.me/${fullWa}?text=${encodeURIComponent(
        `Hello ${brandInfo.name}, I would like assistance with interior products & pricing.`
      )}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      title={`Chat with ${brandInfo.name} on WhatsApp`}
      className="fixed bottom-[calc(.75rem+env(safe-area-inset-bottom))] left-3 z-30 inline-flex h-11 items-center gap-2 rounded-full bg-[#25D366] px-3.5 text-xs font-semibold text-white shadow-lg transition hover:scale-105 hover:bg-[#1ebe57] sm:bottom-6 sm:left-8 sm:h-12 sm:px-4"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.12c-.24.68-1.41 1.31-1.95 1.39-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.26-4.79-4.18-4.94-4.37-.14-.19-1.18-1.57-1.18-3 0-1.43.75-2.13 1.01-2.42.26-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .89 2.15.07.15.12.32.02.51-.1.19-.15.31-.29.48-.15.17-.3.38-.43.51-.14.14-.29.29-.12.58.17.29.75 1.24 1.61 2.01 1.11.99 2.04 1.3 2.33 1.44.29.15.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.15.26.1 1.68.79 1.97.94.29.14.48.22.55.34.07.12.07.69-.17 1.37z" />
      </svg>
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
