import { Suspense, lazy, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { getRedirectResult, onAuthStateChanged } from 'firebase/auth';
import { auth } from './lib/firebase';
import {
  subscribeCatalogFromFirestore,
  subscribeEnquiriesFromFirestore,
  subscribeOrdersFromFirestore,
  subscribeReviewsFromFirestore,
  subscribeSiteCmsFromFirestore,
  subscribeUserBagAndWishlist,
} from './services/firestoreShop';
import { useScrollCameraSync } from './hooks/useScrollCameraSync';
import { useDynamicSeo } from './hooks/useDynamicSeo';
import { useShowroomStore } from './store/useShowroomStore';
import { Navbar } from './components/ui/Navbar';
import { QualityControls } from './components/ui/QualityControls';
import { EcommerceSection } from './components/ui/EcommerceSection';
import { LogoCutoutPreloader } from './components/ui/LogoCutoutPreloader';
import { ToastBanner } from './components/ui/ToastBanner';
import { ThemeRuntime } from './components/ui/ThemeRuntime';
import { FloatingWhatsAppButton } from './components/ui/AvyuktaShowcaseSections';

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
const CompareModal = lazy(() =>
  import('./components/ui/CompareModal').then((m) => ({
    default: m.CompareModal,
  }))
);
const ExperienceModals = lazy(() =>
  import('./components/ui/ExperienceModals').then((m) => ({
    default: m.ExperienceModals,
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
  const showPhotoWalkthrough = useShowroomStore((s) => s.siteCms.sections.showPhotoWalkthrough);
  const showWhatsAppButton = useShowroomStore((s) => s.siteCms.sections.showWhatsAppButton);
  const [showPreloader, setShowPreloader] = useState(true);
  const [preloaderMinTimeElapsed, setPreloaderMinTimeElapsed] = useState(false);

  const isWalkthrough = showPhotoWalkthrough && qualityTier !== '2d';
  const userUid = useShowroomStore((s) => s.userProfile?.uid);
  const authInitialized = useShowroomStore((s) => s.authInitialized);
  const isAdminAuthorized = useShowroomStore((s) => s.isAdminAuthorized);
  const { scrollToProgress } = useScrollCameraSync(isWalkthrough);
  useDynamicSeo();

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
    const unsubSiteCms = subscribeSiteCmsFromFirestore((config, synced) =>
      store.applyCloudSiteCms(config, synced)
    );
    return () => {
      unsubCatalog();
      unsubReviews();
      unsubSiteCms();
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
      <ThemeRuntime />
      <div className="relative min-h-screen bg-[#f6f1e9] text-[#18221e]">
      <Navbar onJumpToProgress={scrollToProgress} />
      <Suspense fallback={null}>
        <CheckoutPage />
      </Suspense>

      {/* Initial Showroom Logo Cutout Reveal Curtain */}
      <AnimatePresence>
        {isWalkthrough && showPreloader && (
          <LogoCutoutPreloader loadedProgress={loadedProgress} />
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
      {showWhatsAppButton && <FloatingWhatsAppButton />}
      <Suspense fallback={null}>
        <ConciergeChatbot onJumpToProgress={scrollToProgress} />
        <ProductQuickView />
        <CompareModal />
        <ExperienceModals />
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
