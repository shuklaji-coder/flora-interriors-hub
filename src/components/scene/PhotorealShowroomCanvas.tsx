import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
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
      <div className="pointer-events-none absolute inset-3 z-10 hidden border border-white/[0.06] sm:block sm:inset-5" />
      <div className="pointer-events-none absolute left-5 top-5 z-10 hidden h-10 w-10 border-l border-t border-[#d4b475]/35 sm:block sm:left-8 sm:top-8 sm:h-14 sm:w-14" />
      <div className="pointer-events-none absolute bottom-5 right-5 z-10 hidden h-10 w-10 border-b border-r border-[#d4b475]/35 sm:block sm:bottom-8 sm:right-8 sm:h-14 sm:w-14" />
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

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute bottom-20 left-4 z-[20] max-w-[88vw] text-white sm:bottom-28 sm:left-8 sm:max-w-xl lg:left-12"
      >
        <div className="mb-2 flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.24em] text-[#d4b475] sm:text-[10px]">
          <span className="h-px w-8 bg-[#d4b475]" />
          Flora Interiors
        </div>
        <h1 className="font-serif text-[clamp(2.25rem,8vw,5.5rem)] font-medium leading-[0.92] tracking-[0.01em] text-white drop-shadow-2xl">
          Design Every
          <br />
          <span className="text-[#d4b475]">Space Beautifully</span>
        </h1>
        <p className="mt-3 max-w-md text-[11px] leading-relaxed text-white/75 sm:text-sm">
          Explore our curated finishes, modular kitchens, lighting, furniture and bespoke interior collections.
        </p>
      </motion.div>

    </div>
  );
}
