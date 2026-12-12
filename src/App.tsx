import { Suspense, lazy, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { getRedirectResult, onAuthStateChanged } from 'firebase/auth';
import { auth } from './lib/firebase';
import {
  subscribeCatalogFromFirestore,
  subscribeEnquiriesFromFirestore,
  subscribeOrdersFromFirestore,
  subscribeReviewsFromFirestore,
  subscribeUserBagAndWishlist,
} from './services/firestoreShop';
import { useScrollCameraSync } from './hooks/useScrollCameraSync';
import { useShowroomStore } from './store/useShowroomStore';
import { Navbar } from './components/ui/Navbar';
import { QualityControls } from './components/ui/QualityControls';
import { EcommerceSection } from './components/ui/EcommerceSection';
import { ToastBanner } from './components/ui/ToastBanner';

const PhotorealShowroomCanvas = lazy(() =>
  import('./components/scene/PhotorealShowroomCanvas').then((m) => ({
    default: m.PhotorealShowroomCanvas,
  }))
);
const Fallback2DView = lazy(() =>
  import('./components/ui/Fallback2DView').then((m) => ({
    default: m.Fallback2DView,
  }))
);
const CheckoutPage = lazy(() =>
  import('./components/ui/CheckoutPage').then((m) => ({
    default: m.CheckoutPage,
  }))
);
const ProductQuickView = lazy(() =>
  import('./components/ui/ProductQuickView').then((m) => ({
    default: m.ProductQuickView,
  }))
);
const HiggsfieldStudioDrawer = lazy(() =>
  import('./components/ui/HiggsfieldStudioDrawer').then((m) => ({
    default: m.HiggsfieldStudioDrawer,
  }))
);
const AdminPanelModal = lazy(() =>
  import('./components/ui/AdminPanelModal').then((m) => ({
    default: m.AdminPanelModal,
  }))
);
const AuthModal = lazy(() =>
  import('./components/ui/AuthModal').then((m) => ({
    default: m.AuthModal,
  }))
);
const MyOrdersModal = lazy(() =>
  import('./components/ui/MyOrdersModal').then((m) => ({
    default: m.MyOrdersModal,
  }))
);
const ConciergeChatbot = lazy(() =>
  import('./components/ui/ConciergeChatbot').then((m) => ({
    default: m.ConciergeChatbot,
  }))
);

export function App() {
  const qualityTier = useShowroomStore((s) => s.qualityTier);
  const isSceneReady = useShowroomStore((s) => s.isSceneReady);
  const loadedProgress = useShowroomStore((s) => s.loadedProgress);
  const [showPreloader, setShowPreloader] = useState(true);
  const [preloaderMinTimeElapsed, setPreloaderMinTimeElapsed] = useState(false);

  const isWalkthrough = qualityTier !== '2d';
  const userUid = useShowroomStore((s) => s.userProfile?.uid);
  const authInitialized = useShowroomStore((s) => s.authInitialized);
  const isAdminAuthorized = useShowroomStore((s) => s.isAdminAuthorized);
  const { scrollToProgress } = useScrollCameraSync(isWalkthrough);

  useEffect(() => {
    const minimumDisplayTimer = window.setTimeout(() => {
      setPreloaderMinTimeElapsed(true);
    }, 1800);

    return () => window.clearTimeout(minimumDisplayTimer);
  }, []);

  useEffect(() => {
    if (!isSceneReady || !preloaderMinTimeElapsed) return;
    const revealTimer = window.setTimeout(() => setShowPreloader(false), 450);
    return () => window.clearTimeout(revealTimer);
  }, [isSceneReady, preloaderMinTimeElapsed]);

  // 1. Firebase Auth state listener
  useEffect(() => {
    if (!auth) return;
    getRedirectResult(auth).catch(() => {
      // Handled via onAuthStateChanged or inline error UI
    });
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      const store = useShowroomStore.getState();
      if (!firebaseUser) {
        store.setUserFromFirebase(null);
        return;
      }
      const hasGoogleProvider = firebaseUser.providerData.some(
        (p) => p?.providerId === 'google.com'
      );
      store.setUserFromFirebase({
        uid: firebaseUser.uid,
        name:
          firebaseUser.displayName ||
          firebaseUser.email?.split('@')[0] ||
          'Client',
        email: firebaseUser.email || '',
        photoUrl: firebaseUser.photoURL,
        provider: hasGoogleProvider ? 'google' : 'email',
      });
    });
    return () => unsubscribe();
  }, []);

  // 2. Live Firestore Products, Banners & Reviews subscription
  useEffect(() => {
    const store = useShowroomStore.getState();
    const unsubCatalog = subscribeCatalogFromFirestore(
      (products) => store.setCloudCatalog(products),
      (banners) => store.setCloudBanners(banners),
      (synced, note) => store.setFirestoreStatus(synced, note ?? null)
    );
    const unsubReviews = subscribeReviewsFromFirestore((reviews) =>
      store.setCloudReviews(reviews)
    );
    return () => {
      unsubCatalog();
      unsubReviews();
    };
  }, []);

  // 3. Per-user Cloud Cart, Wishlist, Orders & Admin Enquiries sync
  useEffect(() => {
    const store = useShowroomStore.getState();
    const unsubs: Array<() => void> = [];

    if (userUid && authInitialized) {
      unsubs.push(
        subscribeUserBagAndWishlist(userUid, ({ items, wishlistIds }) => {
          store.applyCloudUserBag(items, wishlistIds);
        })
      );
      unsubs.push(
        subscribeOrdersFromFirestore(
          userUid,
          isAdminAuthorized,
          (orders) => {
            store.setCloudOrders(orders);
          },
          (errorMsg) => {
            store.setOrdersSyncError(errorMsg);
          }
        )
      );
      if (isAdminAuthorized) {
        unsubs.push(
          subscribeEnquiriesFromFirestore(true, (enquiries) => {
            store.setCloudEnquiries(enquiries);
          })
        );
      }
    }

    return () => {
      unsubs.forEach((fn) => fn());
    };
  }, [userUid, authInitialized, isAdminAuthorized]);

  // 4. Direct #admin / ?admin=1 URL & Alt+A shortcut for Admin Studio
  useEffect(() => {
    const syncAdminFromUrl = () => {
      const hash = window.location.hash.toLowerCase();
      const params = new URLSearchParams(window.location.search);
      if (hash === '#admin' || params.get('admin') === '1') {
        useShowroomStore.getState().setAdminOpen(true);
      }
    };
    const handleShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.altKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        const state = useShowroomStore.getState();
        state.setAdminOpen(!state.isAdminOpen);
      }
    };
    syncAdminFromUrl();
    window.addEventListener('hashchange', syncAdminFromUrl);
    window.addEventListener('keydown', handleShortcut);
    return () => {
      window.removeEventListener('hashchange', syncAdminFromUrl);
      window.removeEventListener('keydown', handleShortcut);
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#f6f1e9] text-[#18221e]">
      <Navbar onJumpToProgress={scrollToProgress} />
      <Suspense fallback={null}>
        <CheckoutPage />
      </Suspense>

      {/* Initial Showroom Loading Curtain */}
      <AnimatePresence>
        {isWalkthrough && showPreloader && (
          <motion.div
            initial={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 overflow-hidden bg-[#0d241d] px-5 text-[#f6f1e9]"
          >
            <motion.img
              src="/photos/IMG_4845.webp"
              alt=""
              initial={{ scale: 1.08, opacity: 0.45 }}
              animate={{ scale: 1.02, opacity: 0.34 }}
              transition={{ duration: 1.8, ease: 'easeOut' }}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(8,28,21,.96)_0%,rgba(19,51,41,.82)_48%,rgba(8,28,21,.94)_100%)]" />
            <div className="absolute inset-0 opacity-[0.08] [background-image:linear-gradient(rgba(255,255,255,.3)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.3)_1px,transparent_1px)] [background-size:42px_42px]" />

            <motion.div
              animate={{ x: ['-20%', '120%'], opacity: [0, 0.12, 0] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut', repeatDelay: 0.8 }}
              className="pointer-events-none absolute inset-y-0 left-0 w-[38%] -skew-x-12 bg-gradient-to-r from-transparent via-white to-transparent blur-2xl"
            />
            <motion.div
              animate={{ scale: [0.8, 1.25, 0.8], opacity: [0.08, 0.22, 0.08] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute left-1/2 top-[42%] h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#d4b475]/20 blur-[90px]"
            />
            <motion.div
              initial={{ y: '-100%' }}
              animate={{ y: 0 }}
              exit={{ y: '-100%' }}
              transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
              className="absolute left-0 top-0 h-1/2 w-full border-b border-[#d4b475]/25 bg-[#0d241d]"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
              className="absolute bottom-0 left-0 h-1/2 w-full border-t border-[#d4b475]/25 bg-[#0d241d]"
            />

            <div className="pointer-events-none absolute left-4 top-4 h-16 w-16 border-l border-t border-[#d4b475]/55 sm:left-8 sm:top-8 sm:h-24 sm:w-24" />
            <div className="pointer-events-none absolute bottom-4 right-4 h-16 w-16 border-b border-r border-[#d4b475]/55 sm:bottom-8 sm:right-8 sm:h-24 sm:w-24" />

            <div className="relative flex h-full flex-col items-center justify-center text-center">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.12 }}
                className="relative flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28"
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-0 rounded-full border border-dashed border-[#d4b475]/40"
                />
                <motion.div
                  animate={{ rotate: -360, scale: [0.92, 1.08, 0.92] }}
                  transition={{ rotate: { duration: 8, repeat: Infinity, ease: 'linear' }, scale: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' } }}
                  className="absolute inset-6 rounded-full border border-t-[#e8c985] border-r-transparent border-b-transparent border-l-[#d4b475]/30"
                />
                <div className="absolute inset-3 rounded-full border border-[#d4b475]/25" />
                <motion.div
                  animate={{ boxShadow: ['0 12px 40px rgba(0,0,0,.28)', '0 12px 55px rgba(212,180,117,.22)', '0 12px 40px rgba(0,0,0,.28)'] }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                  className="flex h-16 w-16 items-center justify-center rounded-full border border-[#d4b475]/70 bg-[#133329]/70 font-serif text-2xl font-semibold tracking-[0.08em] text-[#e8c985] backdrop-blur-sm sm:h-20 sm:w-20 sm:text-3xl"
                >
                  FH
                </motion.div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.24 }}
                className="mt-6"
              >
                <div className="text-[9px] font-medium uppercase tracking-[0.42em] text-[#d4b475] sm:text-[10px]">
                  Complete Interior Design Supply
                </div>
                <motion.h1
                  initial={{ clipPath: 'inset(0 100% 0 0)' }}
                  animate={{ clipPath: 'inset(0 0% 0 0)' }}
                  transition={{ duration: 1.1, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-3 font-serif text-[clamp(2.25rem,8vw,4.5rem)] font-medium leading-none tracking-[0.08em] text-white"
                >
                  FLORA <span className="text-[#d4b475]">HUB</span>
                </motion.h1>
                <p className="mt-3 font-serif text-lg tracking-[0.16em] text-[#ebe2d3]/85 sm:text-xl">
                  INTERIORS
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.38 }}
                className="mt-8 w-[min(78vw,360px)]"
              >
                <div className="mb-3 flex items-center justify-between text-[9px] font-semibold uppercase tracking-[0.18em] text-[#ebe2d3]/65">
                  <span>Opening Showroom</span>
                  <span className="text-[#e8c985]">{Math.round(loadedProgress)}%</span>
                </div>
                <div className="relative grid h-[4px] grid-cols-12 gap-1 overflow-hidden rounded-full">
                  {Array.from({ length: 12 }).map((_, index) => (
                    <motion.span
                      key={index}
                      animate={{ opacity: (loadedProgress / 100) * 12 > index ? 1 : 0.18 }}
                      transition={{ duration: 0.25 }}
                      className="rounded-full bg-[#d4b475]"
                    />
                  ))}
                  <motion.span
                    animate={{ x: ['-120%', '520%'] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute inset-y-0 left-0 w-[18%] bg-gradient-to-r from-transparent via-white/90 to-transparent"
                  />
                </div>
                <p className="mt-4 text-[10px] uppercase tracking-[0.22em] text-[#ebe2d3]/55">
                  Surfaces • Kitchens • Lighting • Living
                </p>
              </motion.div>
            </div>

            <div className="absolute bottom-5 left-0 right-0 text-center text-[8px] uppercase tracking-[0.28em] text-white/35 sm:bottom-7">
              Est. Flora Hub Interiors
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {isWalkthrough ? (
        <>
          <Suspense fallback={null}>
            <PhotorealShowroomCanvas />
          </Suspense>
          <div className="relative z-10 h-[100dvh] w-full" aria-hidden="true" />
        </>
      ) : (
        <Suspense fallback={null}>
          <Fallback2DView />
        </Suspense>
      )}

      {/* E-Commerce Product Grid, Consultation Form & Luxury Footer */}
      <EcommerceSection onJumpToZone={scrollToProgress} />

      <QualityControls />
      <Suspense fallback={null}>
        <ConciergeChatbot onJumpToProgress={scrollToProgress} />
        <ProductQuickView />
        <HiggsfieldStudioDrawer />
        <AdminPanelModal />
        <AuthModal />
        <MyOrdersModal />
      </Suspense>
      <ToastBanner />
      </div>
    </MotionConfig>
  );
}

export default App;
