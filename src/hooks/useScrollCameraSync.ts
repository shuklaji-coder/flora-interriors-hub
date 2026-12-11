import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import {
  registerScrollTicker,
  scrollRuntime,
  useShowroomStore,
} from '../store/useShowroomStore';

export function useScrollCameraSync(enabled: boolean) {
  const lenisRef = useRef<Lenis | null>(null);
  const syncScrollMeta = useShowroomStore((s) => s.syncScrollMeta);
  const isModalBlockingScroll = useShowroomStore(
    (s) =>
      s.isAdminOpen ||
      s.isAuthOpen ||
      s.isCartOpen ||
      s.isCheckoutOpen ||
      s.isWishlistOpen
  );

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (isModalBlockingScroll) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [isModalBlockingScroll]);

  useEffect(() => {
    if (!enabled) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const lenis = new Lenis({
      lerp: prefersReduced ? 1 : 0.095,
      smoothWheel: !prefersReduced,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.05,
    });
    lenisRef.current = lenis;

    const triggerEl = document.getElementById('showroom-scroll-track');
    const progressBar = document.getElementById('showroom-progress-bar');

    let cachedMaxScroll = 1;
    const measureLayout = () => {
      if (triggerEl) {
        const trackHeight = triggerEl.offsetHeight;
        cachedMaxScroll = Math.max(1, trackHeight - window.innerHeight);
      } else {
        cachedMaxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        );
      }
    };

    measureLayout();

    const resizeObserver =
      triggerEl && typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(measureLayout)
        : null;
    if (resizeObserver && triggerEl) {
      resizeObserver.observe(triggerEl);
    }
    window.addEventListener('resize', measureLayout, { passive: true });

    const updateFromScroll = (scrollY: number) => {
      const progress = Math.max(0, Math.min(1, scrollY / cachedMaxScroll));
      scrollRuntime.targetProgress = progress;

      if (progressBar) {
        progressBar.style.transform = `scaleX(${progress})`;
      }

      const shopEl = document.getElementById('ecommerce-catalogue');
      const shopReached = shopEl
        ? shopEl.getBoundingClientRect().top <= window.innerHeight * 0.55
        : false;
      syncScrollMeta(progress, shopReached);
    };

    lenis.on('scroll', ({ scroll }: { scroll: number }) => {
      updateFromScroll(scroll);
    });

    // Sync initial scroll position on mount
    updateFromScroll(window.scrollY);

    // Primary ticker driven in lockstep by R3F's useFrame (zero double-RAF jitter)
    registerScrollTicker((nowMs) => {
      lenis.raf(nowMs);
    });

    // Fallback ticker when Canvas is paused (e.g. inside E-Commerce section)
    let rafId = 0;
    const backupTick = (nowMs: number) => {
      if (nowMs - scrollRuntime.lastExternalTickMs > 28) {
        lenis.raf(nowMs);
      }
      rafId = window.requestAnimationFrame(backupTick);
    };
    rafId = window.requestAnimationFrame(backupTick);

    return () => {
      window.cancelAnimationFrame(rafId);
      registerScrollTicker(null);
      window.removeEventListener('resize', measureLayout);
      resizeObserver?.disconnect();
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [enabled, syncScrollMeta]);

  const scrollToProgress = (targetProgress: number) => {
    const track = document.getElementById('showroom-scroll-track');
    if (!track) {
      if (targetProgress >= 0.4) {
        document.getElementById('ecommerce-catalogue')?.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    if (!track) return;
    const maxScroll = Math.max(0, track.scrollHeight - window.innerHeight);
    const targetY = Math.max(0, Math.min(maxScroll, targetProgress * maxScroll));

    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { duration: 1.05 });
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  };

  return { scrollToProgress };
}
