import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Compass } from 'lucide-react';
import { shopMediaConfig } from '../../config/shopMedia';
import {
  registerViewportCapturer,
  scrollRuntime,
  tickScrollRuntime,
  useShowroomStore,
} from '../../store/useShowroomStore';

const SCENE_URLS = shopMediaConfig.walkthroughScenes;
const HOME_VIDEOS = shopMediaConfig.videos.filter((video) => Boolean(video.videoUrl));
const IMG_ASPECT = 4 / 3;

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

function computeCoverRect(
  viewW: number,
  viewH: number,
  imgW: number,
  imgH: number,
  scale: number,
  panX: number,
  panY: number
) {
  const imgRatio = imgW > 0 && imgH > 0 ? imgW / imgH : IMG_ASPECT;
  const viewRatio = viewW / Math.max(1, viewH);

  let baseW: number;
  let baseH: number;
  if (viewRatio < imgRatio) {
    baseH = viewH;
    baseW = viewH * imgRatio;
  } else {
    baseW = viewW;
    baseH = viewW / imgRatio;
  }

  const drawW = baseW * scale;
  const drawH = baseH * scale;
  const drawX = (viewW - drawW) * 0.5 + panX;
  const drawY = (viewH - drawH) * 0.5 + panY;

  return { drawX, drawY, drawW, drawH };
}

export function PhotorealShowroomCanvas() {
  const inEcommerceView = useShowroomStore((s) => s.inEcommerceView);
  const setLoadedProgress = useShowroomStore((s) => s.setLoadedProgress);
  const setSceneReady = useShowroomStore((s) => s.setSceneReady);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const imagesRef = useRef<(HTMLImageElement | null)[]>(
    Array.from({ length: SCENE_URLS.length }, () => null)
  );
  const dirtyRef = useRef(true);
  const [activeVideoIndex, setActiveVideoIndex] = useState<number | null>(null);

  const isTouchDevice = useMemo(
    () =>
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window),
    []
  );

  // Load Scene 01 immediately, then load remaining scenes in batches of 3 so decoding never blocks UI
  useEffect(() => {
    let cancelled = false;
    let loadedCount = 0;

    const loadOne = (idx: number): Promise<void> =>
      new Promise((resolve) => {
        if (cancelled) {
          resolve();
          return;
        }
        const img = new Image();
        img.decoding = 'async';
        if (idx === 0 && 'fetchPriority' in img) {
          (img as HTMLImageElement & { fetchPriority?: string }).fetchPriority = 'high';
        }
        const finish = () => {
          if (cancelled) {
            resolve();
            return;
          }
          loadedCount += 1;
          setLoadedProgress((loadedCount / SCENE_URLS.length) * 100);
          dirtyRef.current = true;
          if (idx === 0 || loadedCount >= 2) {
            setSceneReady(true);
          }
          resolve();
        };
        img.onload = () => {
          imagesRef.current[idx] = img;
          finish();
        };
        img.onerror = finish;
        img.src = SCENE_URLS[idx];
      });

    (async () => {
      await loadOne(0);
      for (let i = 1; i < SCENE_URLS.length; i += 3) {
        if (cancelled) break;
        const batch = [i, i + 1, i + 2]
          .filter((idx) => idx < SCENE_URLS.length)
          .map((idx) => loadOne(idx));
        await Promise.all(batch);
      }
    })();

    const safety = window.setTimeout(() => {
      if (!cancelled) setSceneReady(true);
    }, 2000);

    return () => {
      cancelled = true;
      window.clearTimeout(safety);
    };
  }, [setLoadedProgress, setSceneReady]);

  useEffect(() => {
    if (HOME_VIDEOS.length === 0) return;
    let slideIndex = 0;
    setActiveVideoIndex(0);

    const timer = window.setInterval(() => {
      if (
        document.visibilityState !== 'visible' ||
        useShowroomStore.getState().inEcommerceView
      ) {
        return;
      }
      slideIndex = (slideIndex + 1) % HOME_VIDEOS.length;
      setActiveVideoIndex(slideIndex);
    }, 2000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const syncHeroVideoPlayback = () => {
      const video = heroVideoRef.current;
      if (!video) return;

      if (inEcommerceView || document.visibilityState !== 'visible') {
        video.pause();
        return;
      }

      video.play().catch(() => {});
    };

    syncHeroVideoPlayback();
    document.addEventListener('visibilitychange', syncHeroVideoPlayback);
    return () => document.removeEventListener('visibilitychange', syncHeroVideoPlayback);
  }, [activeVideoIndex, inEcommerceView]);

  // Register viewport capturer for AI Studio
  useEffect(() => {
    registerViewportCapturer(() => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      try {
        return canvas.toDataURL('image/jpeg', 0.9);
      } catch {
        return null;
      }
    });
    return () => registerViewportCapturer(null);
  }, []);

  // Dirty-checked 2D Canvas photo slideshow
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let smoothProgress = scrollRuntime.targetProgress;
    let pointerX = 0;
    let pointerY = 0;
    let smoothPanX = 0;
    let smoothPanY = 0;
    let lastDrawnProgress = -1;
    let lastDrawnPanX = 9999;
    let lastDrawnPanY = 9999;
    let cachedW = 0;
    let cachedH = 0;
    let cachedVignette: CanvasGradient | null = null;
    let lastTime = performance.now();
    let rafId = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (isTouchDevice) return;
      pointerX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointerY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };

    const handleResize = () => {
      dirtyRef.current = true;
    };

    if (!isTouchDevice) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
    }
    window.addEventListener('resize', handleResize, { passive: true });

    const syncCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      const targetW = Math.round(w * dpr);
      const targetH = Math.round(h * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH || cachedW !== w || cachedH !== h) {
        canvas.width = targetW;
        canvas.height = targetH;
        cachedW = w;
        cachedH = h;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const grad = ctx.createRadialGradient(
          w * 0.5,
          h * 0.45,
          Math.min(w, h) * 0.35,
          w * 0.5,
          h * 0.5,
          Math.max(w, h) * 0.78
        );
        grad.addColorStop(0, 'rgba(19, 51, 41, 0)');
        grad.addColorStop(1, 'rgba(12, 24, 20, 0.24)');
        cachedVignette = grad;
        dirtyRef.current = true;
      }
      return { w, h };
    };

    const drawFrame = (now: number) => {
      rafId = window.requestAnimationFrame(drawFrame);

      if (useShowroomStore.getState().inEcommerceView) {
        lastTime = now;
        return;
      }

      tickScrollRuntime(now);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const targetPanX = -pointerX * (isTouchDevice ? 4 : 18);
      const targetPanY = -pointerY * (isTouchDevice ? 3 : 10);

      smoothProgress =
        Math.abs(scrollRuntime.targetProgress - smoothProgress) < 0.00015
          ? scrollRuntime.targetProgress
          : damp(smoothProgress, scrollRuntime.targetProgress, 20.0, dt);
      scrollRuntime.progress = smoothProgress;

      smoothPanX =
        Math.abs(targetPanX - smoothPanX) < 0.05
          ? targetPanX
          : damp(smoothPanX, targetPanX, 8.0, dt);
      smoothPanY =
        Math.abs(targetPanY - smoothPanY) < 0.05
          ? targetPanY
          : damp(smoothPanY, targetPanY, 8.0, dt);

      const { w, h } = syncCanvasSize();

      const progressChanged = Math.abs(smoothProgress - lastDrawnProgress) > 0.0001;
      const panChanged =
        Math.abs(smoothPanX - lastDrawnPanX) > 0.05 ||
        Math.abs(smoothPanY - lastDrawnPanY) > 0.05;

      if (!dirtyRef.current && !progressChanged && !panChanged) {
        return;
      }

      dirtyRef.current = false;
      lastDrawnProgress = smoothProgress;
      lastDrawnPanX = smoothPanX;
      lastDrawnPanY = smoothPanY;

      const total = SCENE_URLS.length;
      const clampedT = clamp(smoothProgress, 0, 1);
      const exact = clampedT * (total - 1);
      const idxA = Math.min(total - 1, Math.floor(exact));
      const idxB = Math.min(total - 1, idxA + 1);
      const frac = exact - idxA;
      const easeAlpha = frac * frac * (3 - 2 * frac);

      const imgA = imagesRef.current[idxA] ?? imagesRef.current.find(Boolean) ?? null;
      const imgB = imagesRef.current[idxB];

      if (imgA) {
        const rectA = computeCoverRect(
          w,
          h,
          imgA.naturalWidth,
          imgA.naturalHeight,
          1.04 + easeAlpha * 0.035,
          smoothPanX,
          smoothPanY
        );
        ctx.globalAlpha = 1;
        ctx.drawImage(imgA, rectA.drawX, rectA.drawY, rectA.drawW, rectA.drawH);
      } else {
        ctx.fillStyle = '#18221e';
        ctx.fillRect(0, 0, w, h);
      }

      if (imgB && idxB !== idxA && easeAlpha > 0.002) {
        const rectB = computeCoverRect(
          w,
          h,
          imgB.naturalWidth,
          imgB.naturalHeight,
          1.11 - easeAlpha * 0.035,
          smoothPanX,
          smoothPanY
        );
        ctx.globalAlpha = easeAlpha;
        ctx.drawImage(imgB, rectB.drawX, rectB.drawY, rectB.drawW, rectB.drawH);
        ctx.globalAlpha = 1;
      }

      if (cachedVignette) {
        ctx.fillStyle = cachedVignette;
        ctx.fillRect(0, 0, w, h);
      }
    };

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      if (!isTouchDevice) {
        window.removeEventListener('pointermove', handlePointerMove);
      }
    };
  }, [isTouchDevice]);


  return (
    <div
      className={`fixed inset-0 z-0 h-[100dvh] w-screen overflow-hidden transition-opacity duration-300 ${
        inEcommerceView ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="cinematic-grain pointer-events-none absolute inset-0 z-10 opacity-30" />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 hidden h-[clamp(8px,1.2vh,14px)] origin-top bg-[#090f0c] shadow-[0_8px_30px_rgba(0,0,0,.25)] sm:block" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 hidden h-[clamp(8px,1.2vh,14px)] origin-bottom bg-[#090f0c] shadow-[0_-8px_30px_rgba(0,0,0,.25)] sm:block" />
      <motion.div
        initial={{ opacity: 0, scale: 0.985 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute inset-3 z-10 hidden border border-white/[0.08] sm:block sm:inset-5"
      />
      <motion.div
        initial={{ opacity: 0, x: -10, y: -10 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute left-5 top-5 z-10 hidden h-10 w-10 border-l border-t border-[#d4b475]/50 sm:block sm:left-8 sm:top-8 sm:h-14 sm:w-14"
      />
      <motion.div
        initial={{ opacity: 0, x: 10, y: 10 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute bottom-5 right-5 z-10 hidden h-10 w-10 border-b border-r border-[#d4b475]/50 sm:block sm:bottom-8 sm:right-8 sm:h-14 sm:w-14"
      />

      {/* Ambient Floating Gold Dust Motes */}
      <div className="pointer-events-none absolute inset-0 z-[16] overflow-hidden">
        {[
          { left: '16%', top: '34%', size: 5, dur: 6.5, delay: 0 },
          { left: '38%', top: '22%', size: 4, dur: 7.5, delay: 1.2 },
          { left: '66%', top: '46%', size: 6, dur: 8.2, delay: 0.6 },
          { left: '82%', top: '28%', size: 4, dur: 6.8, delay: 1.8 },
        ].map((mote, i) => (
          <motion.span
            key={i}
            style={{
              left: mote.left,
              top: mote.top,
              width: mote.size,
              height: mote.size,
            }}
            animate={{
              y: [0, -22, 0],
              x: [0, 8, -4, 0],
              opacity: [0.15, 0.65, 0.15],
              scale: [0.9, 1.25, 0.9],
            }}
            transition={{
              duration: mote.dur,
              delay: mote.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute rounded-full bg-[#e8c985] blur-[1px]"
          />
        ))}
      </div>
      <canvas
        ref={canvasRef}
        className="block h-full w-full select-none opacity-0"
        aria-label="FLORA HUB INTERIORS Photo Walkthrough"
      />

      <AnimatePresence>
        {activeVideoIndex !== null && HOME_VIDEOS[activeVideoIndex]?.videoUrl && (
          <motion.video
            key={HOME_VIDEOS[activeVideoIndex].id}
            ref={heroVideoRef}
            src={HOME_VIDEOS[activeVideoIndex].videoUrl || undefined}
            poster={HOME_VIDEOS[activeVideoIndex].posterUrl}
            muted
            loop
            playsInline
            preload="metadata"
            initial={{ opacity: 0, scale: 1.025 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.015 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 z-[5] h-full w-full object-cover"
          />
        )}
      </AnimatePresence>

      <div className="pointer-events-none absolute inset-0 z-[15] bg-[linear-gradient(90deg,rgba(8,24,18,.72)_0%,rgba(8,24,18,.28)_45%,rgba(8,24,18,.05)_100%),linear-gradient(0deg,rgba(8,24,18,.62)_0%,transparent_48%)]" />

      <div className="absolute inset-x-0 top-0 z-[20] flex justify-between px-4 pt-[calc(4.75rem+env(safe-area-inset-top))] text-[#f6f1e9] sm:px-8 sm:pt-24 lg:px-12">
        <AnimatePresence mode="wait">
          {activeVideoIndex !== null && HOME_VIDEOS[activeVideoIndex] && (
            <motion.div
              key={`label-${HOME_VIDEOS[activeVideoIndex].id}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35 }}
              className="rounded-full border border-[#d4b475]/35 bg-[#133329]/45 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#d4b475] backdrop-blur-md sm:text-[10px]"
            >
              {HOME_VIDEOS[activeVideoIndex].categoryLabel}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Creative Editorial "Flora Interiors" Hero Lockup */}
      <div className="pointer-events-none absolute inset-x-4 bottom-16 z-[20] flex items-end justify-between gap-6 sm:inset-x-8 sm:bottom-24 lg:inset-x-12">
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="relative max-w-[92vw] text-white sm:max-w-2xl"
        >
          {/* Breathing Golden Halo */}
          <motion.div
            animate={{ opacity: [0.16, 0.32, 0.16], scale: [0.95, 1.06, 0.95] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -left-8 -top-10 -z-10 h-56 w-72 rounded-full bg-[#d4b475]/20 blur-[70px]"
          />

          {/* Botanical Architectural Crest + Eyebrow */}
          <div className="mb-3 flex items-center gap-3">
            <svg
              viewBox="0 0 42 42"
              className="h-9 w-9 shrink-0 sm:h-11 sm:w-11"
              fill="none"
              aria-hidden="true"
            >
              <motion.rect
                x="3"
                y="3"
                width="36"
                height="36"
                rx="18"
                pathLength={1}
                strokeDasharray="1"
                stroke="#d4b475"
                strokeOpacity="0.65"
                strokeWidth="1.2"
                initial={{ strokeDashoffset: 1, opacity: 0 }}
                animate={{ strokeDashoffset: 0, opacity: 1 }}
                transition={{ duration: 1.4, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              />
              <motion.path
                d="M14 29V18a7 7 0 0 1 14 0v11"
                pathLength={1}
                strokeDasharray="1"
                stroke="#f6f1e9"
                strokeWidth="1.4"
                strokeLinecap="round"
                initial={{ strokeDashoffset: 1, opacity: 0 }}
                animate={{ strokeDashoffset: 0, opacity: 1 }}
                transition={{ duration: 1.1, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
              />
              <motion.path
                d="M21 28c0-6 3.5-9.5 7.5-10.5C27.5 22 24.5 25.5 21 28Zm0 0c0-5-3-8.5-6.5-9.5C15.5 22 18 25.5 21 28Z"
                pathLength={1}
                strokeDasharray="1"
                stroke="#d4b475"
                strokeWidth="1.2"
                strokeLinejoin="round"
                initial={{ strokeDashoffset: 1, opacity: 0 }}
                animate={{ strokeDashoffset: 0, opacity: 1 }}
                transition={{ duration: 1.2, delay: 0.65, ease: [0.22, 1, 0.36, 1] }}
              />
            </svg>
            <div>
              <div className="flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.28em] text-[#d4b475] sm:text-[10px]">
                <span>Pune Flagship Showroom</span>
                <span className="h-1 w-1 rotate-45 bg-[#d4b475]" />
                <span>Est. Architectural Supply</span>
              </div>
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.9, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="mt-1.5 h-px w-40 origin-left bg-gradient-to-r from-[#d4b475] via-[#d4b475]/50 to-transparent sm:w-56"
              />
            </div>
          </div>

          {/* Creative Split-Typography "FLORA HUB Interiors" Title */}
          <h1 className="relative select-none drop-shadow-[0_14px_38px_rgba(0,0,0,0.55)]">
            <span className="flex flex-wrap items-baseline gap-x-1 font-serif text-[clamp(2.2rem,7.8vw,5.4rem)] font-semibold leading-[0.88] tracking-[0.12em]">
              {'FLORA HUB'.split('').map((char, idx) => (
                <motion.span
                  key={`${char}-${idx}`}
                  initial={{ opacity: 0, y: 26, filter: 'blur(8px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{
                    duration: 0.65,
                    delay: 0.25 + idx * 0.045,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={
                    char === ' '
                      ? 'inline-block w-3 sm:w-5'
                      : 'flora-gold-text-shimmer inline-block'
                  }
                >
                  {char === ' ' ? '\u00A0' : char}
                </motion.span>
              ))}
            </span>

            <span className="mt-0.5 flex items-center gap-3 sm:mt-1 sm:gap-4">
              <motion.span
                initial={{ opacity: 0, x: -18 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.75, delay: 0.62, ease: [0.22, 1, 0.36, 1] }}
                className="font-serif text-[clamp(2.05rem,6.5vw,4.35rem)] font-normal italic leading-[0.95] tracking-[0.04em] text-[#f6f1e9]"
              >
                Interiors
              </motion.span>
              <motion.span
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ duration: 0.85, delay: 0.78, ease: [0.22, 1, 0.36, 1] }}
                className="hidden h-px flex-1 max-w-[140px] origin-left bg-gradient-to-r from-[#d4b475] to-transparent sm:inline-block"
              />
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="mt-3 max-w-md text-[11px] leading-relaxed text-[#f6f1e9]/85 sm:text-sm"
          >
            <span className="font-medium text-[#e8c985]">Design Every Space Beautifully</span> — curated marble surfaces, modular kitchens, sculptural lighting, textiles &amp; bespoke furniture.
          </motion.p>

          {/* Interactive Hero Actions */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.98, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto mt-4 flex flex-wrap items-center gap-2.5 sm:mt-5"
          >
            <motion.button
              type="button"
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                const el = document.getElementById('ecommerce-catalogue');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="group inline-flex items-center gap-2 rounded-full bg-[#d4b475] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#133329] shadow-[0_12px_30px_rgba(212,180,117,0.3)] transition hover:bg-[#e8c985] sm:px-5 sm:py-2.5 sm:text-[11px]"
            >
              <span>Explore Store</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                window.scrollTo({
                  top: Math.round(window.innerHeight * 0.42),
                  behavior: 'smooth',
                });
              }}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#133329]/60 px-4 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#f6f1e9] backdrop-blur-md transition hover:border-[#d4b475] sm:px-5 sm:py-2.5 sm:text-[11px]"
            >
              <Compass className="h-3.5 w-3.5 text-[#d4b475]" />
              <span>Walk 6 Zones</span>
            </motion.button>
          </motion.div>
        </motion.div>

        {/* Rotating Circular Atelier Seal (Desktop) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.85, delay: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="relative hidden h-28 w-28 shrink-0 items-center justify-center md:flex lg:h-32 lg:w-32"
        >
          <motion.svg
            viewBox="0 0 120 120"
            animate={{ rotate: 360 }}
            transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
            className="h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <path
                id="floraSealPath"
                d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
              />
            </defs>
            <circle
              cx="60"
              cy="60"
              r="54"
              fill="rgba(19, 51, 41, 0.45)"
              stroke="#d4b475"
              strokeOpacity="0.35"
              strokeWidth="1"
            />
            <text
              fill="#e8c985"
              fontSize="8.5"
              fontWeight="600"
              letterSpacing="3.1"
            >
              <textPath href="#floraSealPath" startOffset="0%">
                FLORA HUB INTERIORS • PUNE SHOWROOM •
              </textPath>
            </text>
          </motion.svg>
          <div className="absolute flex h-12 w-12 items-center justify-center rounded-full border border-[#d4b475]/55 bg-[#133329]/85 font-serif text-base font-semibold tracking-[0.08em] text-[#e8c985] backdrop-blur-md">
            FH
          </div>
        </motion.div>
      </div>

    </div>
  );
}
