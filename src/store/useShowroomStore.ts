import { create } from 'zustand';
import { signOut } from 'firebase/auth';
import { showroomConfig, type ProductCategory, type ProductItem, type ZoneConfig } from '../config/showroomConfig';
import {
  DEFAULT_SITE_CMS_CONFIG,
  mergeSiteCmsConfig,
  type SiteCmsConfig,
} from '../config/siteCmsConfig';
import { auth, isEmailAuthorizedAdmin } from '../lib/firebase';
import {
  bulkUpsertProductsInFirestore,
  createEnquiryInFirestore,
  createReviewInFirestore,
  deleteBannerInFirestore,
  deleteProductInFirestore,
  deleteReviewInFirestore,
  saveSiteCmsToFirestore,
  saveUserBagAndWishlist,
  seedCatalogToFirestore,
  upsertBannerInFirestore,
  upsertProductInFirestore,
  updateEnquiryStatusInFirestore,
  updateOrderStatusInFirestore,
  type BannerRecord,
  type CloudCartItemRef,
  type CloudOrderPayload,
  type EnquiryRecord,
  type EnquiryStatus,
  type OrderStatus,
  type ProductReview,
} from '../services/firestoreShop';

export interface CouponRecord {
  code: string;
  label: string;
  discountPercent: number;
}

export type QualityTier = 'photoreal' | '2d';
export type ExperienceModalType =
  | null
  | 'bouquet'
  | 'makeover'
  | 'associates'
  | 'about'
  | 'policies';

export interface CartEntry {
  product: ProductItem;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  userId?: string | null;
  customerEmail: string;
  customerName?: string;
  customerPhone?: string;
  deliveryAddress?: string;
  deliveryCity?: string;
  deliveryPincode?: string;
  items: CartEntry[];
  couponCode?: string;
  subtotalValue?: number;
  discountValue?: number;
  totalValue?: number;
  paymentProvider?: 'cod' | 'razorpay';
  paymentId?: string;
  gatewayOrderId?: string;
  status: OrderStatus;
  createdAt: string;
  createdAtMs?: number;
}

export const scrollRuntime = {
  progress: 0,
  targetProgress: 0,
  lastExternalTickMs: 0,
};

let scrollTicker: ((nowMs: number) => void) | null = null;

export function registerScrollTicker(fn: ((nowMs: number) => void) | null) {
  scrollTicker = fn;
}

export function tickScrollRuntime(nowMs: number) {
  if (scrollTicker) {
    scrollRuntime.lastExternalTickMs = nowMs;
    scrollTicker(nowMs);
  }
}

let viewportCapturer: (() => string | null) | null = null;

export function registerViewportCapturer(
  fn: (() => string | null) | null
) {
  viewportCapturer = fn;
}

export function captureShowroomViewport(): string | null {
  return viewportCapturer ? viewportCapturer() : null;
}

export interface UserProfile {
  uid?: string;
  name: string;
  email: string;
  role: 'Homeowner' | 'Interior Designer / Trade';
  provider: 'google' | 'email';
  avatarInitials: string;
  photoUrl?: string | null;
}

export type AuthMode = 'login' | 'signup';

const AUTH_STORAGE_KEY = 'flora_hub_user_session_v1';
const ROLE_STORAGE_KEY = 'flora_hub_user_roles_v1';
const CMS_STORAGE_KEY = 'flora_hub_site_cms_v1';

const loadStoredSiteCms = (): SiteCmsConfig => {
  if (typeof window === 'undefined') return DEFAULT_SITE_CMS_CONFIG;
  try {
    const raw = window.localStorage.getItem(CMS_STORAGE_KEY);
    if (!raw) return DEFAULT_SITE_CMS_CONFIG;
    return mergeSiteCmsConfig(JSON.parse(raw) as Partial<SiteCmsConfig>);
  } catch {
    return DEFAULT_SITE_CMS_CONFIG;
  }
};

const persistSiteCmsLocal = (config: SiteCmsConfig) => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors
  }
};

const getSavedRoleForEmail = (
  email: string
): 'Homeowner' | 'Interior Designer / Trade' | null => {
  if (typeof window === 'undefined' || !email) return null;
  try {
    const raw = window.localStorage.getItem(ROLE_STORAGE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, string>;
    const role = map[email.toLowerCase()];
    return role === 'Interior Designer / Trade'
      ? 'Interior Designer / Trade'
      : role === 'Homeowner'
      ? 'Homeowner'
      : null;
  } catch {
    return null;
  }
};

const saveRoleForEmail = (
  email: string,
  role: 'Homeowner' | 'Interior Designer / Trade'
) => {
  if (typeof window === 'undefined' || !email) return;
  try {
    const raw = window.localStorage.getItem(ROLE_STORAGE_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    map[email.toLowerCase()] = role;
    window.localStorage.setItem(ROLE_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota / private-browsing errors cleanly
  }
};

const computeInitials = (name: string, email: string): string => {
  const source = (name || email || 'FH').trim();
  const parts = source.split(/[\s.@_+-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
};

const loadStoredUserProfile = (): UserProfile | null => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    if (!parsed.email) return null;
    const name = parsed.name || parsed.email.split('@')[0] || 'Client';
    return {
      uid: parsed.uid,
      name,
      email: parsed.email,
      role: parsed.role === 'Interior Designer / Trade' ? 'Interior Designer / Trade' : 'Homeowner',
      provider: parsed.provider === 'google' ? 'google' : 'email',
      avatarInitials: parsed.avatarInitials || computeInitials(name, parsed.email),
      photoUrl: parsed.photoUrl || null,
    };
  } catch {
    return null;
  }
};

const persistUserProfile = (profile: UserProfile | null) => {
  if (typeof window === 'undefined') return;
  try {
    if (profile) {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(profile));
    } else {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota / private-browsing errors cleanly
  }
};

export interface HiggsfieldRenderRecord {
  id: string;
  mode: 'image' | 'video';
  prompt: string;
  modelId: string;
  sourceFrame: string | null;
  outputUrl: string;
  createdAt: string;
}

interface ShowroomState {
  activeZoneId: ZoneConfig['id'];
  showScrollCue: boolean;
  inEcommerceView: boolean;
  products: ProductItem[];
  banners: BannerRecord[];
  selectedProduct: ProductItem | null;
  hoveredProductId: string | null;
  cart: CartEntry[];
  wishlistIds: string[];
  compareIds: string[];
  orders: OrderRecord[];
  enquiries: EnquiryRecord[];
  reviews: ProductReview[];
  coupons: CouponRecord[];
  appliedCoupon: string | null;
  firestoreSynced: boolean;
  firestoreNote: string | null;
  ordersSyncError: string | null;
  isAdminAuthorized: boolean;
  userEmail: string | null;
  userProfile: UserProfile | null;
  authMode: AuthMode;
  authInitialized: boolean;
  isCartOpen: boolean;
  isCheckoutOpen: boolean;
  isOrdersOpen: boolean;
  isWishlistOpen: boolean;
  isCompareOpen: boolean;
  activeExperienceModal: ExperienceModalType;
  isAiStudioOpen: boolean;
  aiStudioPresetPrompt: string | null;
  aiStudioCapturedFrame: string | null;
  aiRenderHistory: HiggsfieldRenderRecord[];
  isAuthOpen: boolean;
  isAdminOpen: boolean;
  catalogueCategory: 'All' | ProductCategory;
  selectedBrandFilter: string | null;
  siteCms: SiteCmsConfig;
  siteCmsSynced: boolean;
  searchQuery: string;
  qualityTier: QualityTier;
  loadedProgress: number;
  isSceneReady: boolean;
  toast: {
    id: number;
    title: string;
    subtitle?: string;
    actionType?: 'open-cart' | 'open-wishlist' | 'open-compare';
  } | null;

  syncScrollMeta: (p: number, inShop?: boolean) => void;
  showToast: (payload: {
    title: string;
    subtitle?: string;
    actionType?: 'open-cart' | 'open-wishlist' | 'open-compare';
  }) => void;
  dismissToast: () => void;
  setSelectedProduct: (product: ProductItem | null) => void;
  setHoveredProductId: (id: string | null) => void;
  addToCart: (product: ProductItem, quantity?: number) => void;
  updateCartQuantity: (productId: string, delta: number) => void;
  removeFromCart: (productId: string) => void;
  toggleWishlist: (productId: string) => void;
  toggleCompare: (productId: string) => void;
  clearCompare: () => void;
  applyCoupon: (code: string) => boolean;
  placePlaceholderOrder: (email: string) => OrderRecord;
  acceptServerOrder: (order: OrderRecord) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  submitEnquiry: (payload: {
    name: string;
    email: string;
    phone?: string;
    deliveryAddress?: string;
    city?: string;
    pincode?: string;
    clientRole: 'Homeowner' | 'Interior Designer / Trade';
    interest: string;
    notes: string;
    swatches?: string[];
    type: 'quote' | 'swatch-box';
  }) => Promise<EnquiryRecord>;
  updateEnquiryStatus: (enquiryId: string, status: EnquiryStatus) => Promise<void>;
  upsertProduct: (product: ProductItem) => Promise<void>;
  bulkUpsertProducts: (products: ProductItem[]) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  upsertBanner: (banner: BannerRecord) => Promise<void>;
  deleteBanner: (bannerId: string) => Promise<void>;
  addCoupon: (coupon: CouponRecord) => void;
  deleteCoupon: (code: string) => void;
  setProductStock: (productId: string, stock: number) => void;
  seedCatalogToCloud: () => Promise<void>;
  setCloudCatalog: (products: ProductItem[], banners?: BannerRecord[]) => void;
  setCloudBanners: (banners: BannerRecord[]) => void;
  setCloudOrders: (orders: CloudOrderPayload[]) => void;
  setOrdersSyncError: (error: string | null) => void;
  setCloudEnquiries: (enquiries: EnquiryRecord[]) => void;
  setCloudReviews: (reviews: ProductReview[]) => void;
  submitProductReview: (payload: {
    productId: string;
    rating: number;
    title: string;
    comment: string;
  }) => Promise<ProductReview>;
  deleteProductReview: (reviewId: string) => Promise<void>;
  setFirestoreStatus: (synced: boolean, note?: string | null) => void;
  applyCloudUserBag: (items: CloudCartItemRef[], wishlistIds: string[]) => void;
  updateProductStock: (productId: string, delta: number) => void;
  toggleBannerActive: (bannerId: string) => void;
  loginPlaceholder: (email: string) => void;
  signupPlaceholder: (payload: {
    name: string;
    email: string;
    role: 'Homeowner' | 'Interior Designer / Trade';
  }) => void;
  loginWithGoogleDemo: (payload?: {
    name?: string;
    email?: string;
    role?: 'Homeowner' | 'Interior Designer / Trade';
  }) => void;
  logoutPlaceholder: () => void;
  setUserFromFirebase: (
    payload: {
      uid: string;
      name: string;
      email: string;
      photoUrl?: string | null;
      provider: 'google' | 'email';
      roleOverride?: 'Homeowner' | 'Interior Designer / Trade';
    } | null
  ) => void;
  setUserRole: (role: 'Homeowner' | 'Interior Designer / Trade') => void;
  setAuthInitialized: (ready: boolean) => void;
  setAuthMode: (mode: AuthMode) => void;
  openAuthModal: (mode?: AuthMode) => void;
  setCartOpen: (open: boolean) => void;
  setCheckoutOpen: (open: boolean) => void;
  setOrdersOpen: (open: boolean) => void;
  setWishlistOpen: (open: boolean) => void;
  setCompareOpen: (open: boolean) => void;
  setActiveExperienceModal: (modal: ExperienceModalType) => void;
  setAiStudioOpen: (open: boolean) => void;
  openAiStudioWithContext: (opts?: { prompt?: string; captureCurrent?: boolean }) => void;
  setAiStudioCapturedFrame: (frame: string | null) => void;
  addAiRenderRecord: (record: HiggsfieldRenderRecord) => void;
  setAuthOpen: (open: boolean) => void;
  setAdminOpen: (open: boolean) => void;
  setCatalogueCategory: (category: 'All' | ProductCategory) => void;
  setSelectedBrandFilter: (brand: string | null) => void;
  setSiteCms: (config: SiteCmsConfig, persistCloud?: boolean) => Promise<void>;
  applyCloudSiteCms: (config: SiteCmsConfig, synced: boolean) => void;
  resetSiteCms: () => Promise<void>;
  setSearchQuery: (q: string) => void;
  setQualityTier: (tier: QualityTier) => void;
  setLoadedProgress: (p: number) => void;
  setSceneReady: (ready: boolean) => void;
}

const getInitialQualityTier = (): QualityTier => {
  if (typeof window === 'undefined') return 'photoreal';
  // Default to high-res Photo Walkthrough (ready for real shop photos & videos),
  // with Gallery View ('2d') also available in ViewControls.
  return 'photoreal';
};

const initialUserProfile = loadStoredUserProfile();

const persistBagIfLoggedIn = (uid: string | undefined, cart: CartEntry[], wishlistIds: string[]) => {
  if (!uid) return;
  const compact: CloudCartItemRef[] = cart.map((entry) => ({
    productId: entry.product.id,
    quantity: entry.quantity,
  }));
  saveUserBagAndWishlist(uid, compact, wishlistIds).catch(() => {
    // Non-blocking sync
  });
};

export const useShowroomStore = create<ShowroomState>((set, get) => ({
  activeZoneId: 'reception',
  showScrollCue: true,
  inEcommerceView: false,
  products: showroomConfig.products,
  banners: showroomConfig.banners,
  selectedProduct: null,
  hoveredProductId: null,
  cart: [],
  wishlistIds: [],
  compareIds: [],
  orders: [],
  enquiries: [],
  reviews: [],
  coupons: showroomConfig.coupons,
  appliedCoupon: null,
  firestoreSynced: false,
  firestoreNote: null,
  ordersSyncError: null,
  isAdminAuthorized: isEmailAuthorizedAdmin(initialUserProfile?.email),
  userEmail: initialUserProfile?.email ?? null,
  userProfile: initialUserProfile,
  authMode: 'login',
  authInitialized: !auth,
  isCartOpen: false,
  isCheckoutOpen: false,
  isOrdersOpen: false,
  isWishlistOpen: false,
  isCompareOpen: false,
  activeExperienceModal: null,
  isAiStudioOpen: false,
  aiStudioPresetPrompt: null,
  aiStudioCapturedFrame: null,
  aiRenderHistory: [],
  isAuthOpen: false,
  isAdminOpen: false,
  catalogueCategory: 'All',
  selectedBrandFilter: null,
  siteCms: loadStoredSiteCms(),
  siteCmsSynced: false,
  searchQuery: '',
  qualityTier: getInitialQualityTier(),
  loadedProgress: 0,
  isSceneReady: false,
  toast: null,

  showToast: (payload) =>
    set({
      toast: {
        id: Date.now(),
        title: payload.title,
        subtitle: payload.subtitle,
        actionType: payload.actionType,
      },
    }),

  dismissToast: () => set({ toast: null }),

  syncScrollMeta: (p, inShop = false) => {
    const clamped = Math.max(0, Math.min(1, p));
    const zone =
      showroomConfig.zones.find(
        (z) => clamped >= z.scrollStart && clamped <= z.scrollEnd
      ) || showroomConfig.zones[0];
    const shouldShowCue = clamped < 0.06;
    const state = get();
    if (
      state.activeZoneId !== zone.id ||
      state.showScrollCue !== shouldShowCue ||
      state.inEcommerceView !== inShop
    ) {
      set({
        activeZoneId: zone.id,
        showScrollCue: shouldShowCue,
        inEcommerceView: inShop,
      });
    }
  },

  setSelectedProduct: (product) => set({ selectedProduct: product }),
  setHoveredProductId: (id) => set({ hoveredProductId: id }),

  addToCart: (product, quantity = 1) =>
    set((state) => {
      const addQty = Math.max(1, Math.floor(quantity));
      const existing = state.cart.find((item) => item.product.id === product.id);
      const nextCart = existing
        ? state.cart.map((item) =>
            item.product.id === product.id
              ? { ...item, quantity: item.quantity + addQty }
              : item
          )
        : [...state.cart, { product, quantity: addQty }];
      persistBagIfLoggedIn(state.userProfile?.uid, nextCart, state.wishlistIds);
      return {
        cart: nextCart,
        toast: {
          id: Date.now(),
          title: 'Added to Selection Bag',
          subtitle: addQty > 1 ? `${addQty} × ${product.name}` : product.name,
          actionType: 'open-cart',
        },
      };
    }),

  updateCartQuantity: (productId, delta) =>
    set((state) => {
      const nextCart = state.cart
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0);
      persistBagIfLoggedIn(state.userProfile?.uid, nextCart, state.wishlistIds);
      return { cart: nextCart };
    }),

  removeFromCart: (productId) =>
    set((state) => {
      const nextCart = state.cart.filter((item) => item.product.id !== productId);
      persistBagIfLoggedIn(state.userProfile?.uid, nextCart, state.wishlistIds);
      return { cart: nextCart };
    }),

  toggleWishlist: (productId) =>
    set((state) => {
      const wasSaved = state.wishlistIds.includes(productId);
      const nextWishlist = wasSaved
        ? state.wishlistIds.filter((id) => id !== productId)
        : [...state.wishlistIds, productId];
      persistBagIfLoggedIn(state.userProfile?.uid, state.cart, nextWishlist);
      const product = state.products.find((p) => p.id === productId);
      return {
        wishlistIds: nextWishlist,
        toast: {
          id: Date.now(),
          title: wasSaved ? 'Removed from Wishlist' : 'Saved to Wishlist',
          subtitle: product?.name,
          actionType: wasSaved ? undefined : 'open-wishlist',
        },
      };
    }),

  toggleCompare: (productId) =>
    set((state) => {
      const exists = state.compareIds.includes(productId);
      const product = state.products.find((p) => p.id === productId);
      if (exists) {
        return {
          compareIds: state.compareIds.filter((id) => id !== productId),
          toast: {
            id: Date.now(),
            title: 'Removed from Compare',
            subtitle: product?.name,
          },
        };
      }
      const nextCompare =
        state.compareIds.length >= 4
          ? [...state.compareIds.slice(1), productId]
          : [...state.compareIds, productId];
      return {
        compareIds: nextCompare,
        toast: {
          id: Date.now(),
          title: `Added to Compare (${nextCompare.length}/4)`,
          subtitle: product?.name,
          actionType: 'open-compare',
        },
      };
    }),

  clearCompare: () => set({ compareIds: [] }),

  applyCoupon: (code) => {
    const match = get().coupons.find(
      (c) => c.code.toLowerCase() === code.trim().toLowerCase()
    );
    if (!match) return false;
    set({ appliedCoupon: match.code });
    return true;
  },

  placePlaceholderOrder: (email) => {
    const { cart, appliedCoupon, orders, userProfile } = get();
    const order: OrderRecord = {
      id: `FH-ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      userId: userProfile?.uid ?? null,
      customerEmail: email || '[CLIENT_EMAIL_PLACEHOLDER]',
      items: cart,
      couponCode: appliedCoupon || undefined,
      status: 'Confirmed (Placeholder)',
      createdAt: new Date().toLocaleDateString(),
      createdAtMs: Date.now(),
    };
    set({ orders: [order, ...orders], cart: [], appliedCoupon: null });
    persistBagIfLoggedIn(userProfile?.uid, [], get().wishlistIds);
    return order;
  },

  acceptServerOrder: (order) => {
    const { orders, userProfile, wishlistIds } = get();
    const validPaymentStatus =
      (order.paymentProvider === 'cod' && order.status === 'Confirmed') ||
      (order.paymentProvider === 'razorpay' && order.status === 'Payment Verified');
    if (
      !userProfile?.uid ||
      order.userId !== userProfile.uid ||
      !validPaymentStatus
    ) {
      throw new Error('Server order does not match the signed-in account.');
    }

    set({
      orders: [order, ...orders.filter((existing) => existing.id !== order.id)],
      cart: [],
      appliedCoupon: null,
    });
    persistBagIfLoggedIn(userProfile.uid, [], wishlistIds);
  },

  updateOrderStatus: async (orderId, status) => {
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId ? { ...o, status } : o
      ),
    }));
    await updateOrderStatusInFirestore(orderId, status).catch(() => {});
  },

  submitEnquiry: async (payload) => {
    const now = Date.now();
    const record: EnquiryRecord = {
      id: `FH-ENQ-${Math.floor(10000 + Math.random() * 90000)}`,
      userId: get().userProfile?.uid ?? null,
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      deliveryAddress: payload.deliveryAddress,
      city: payload.city,
      pincode: payload.pincode,
      clientRole: payload.clientRole,
      interest: payload.interest,
      notes: payload.notes,
      swatches: payload.swatches,
      type: payload.type,
      status: 'New',
      createdAt: new Date(now).toLocaleDateString(),
      createdAtMs: now,
    };
    set((state) => ({ enquiries: [record, ...state.enquiries] }));
    await createEnquiryInFirestore(record).catch(() => {});

    fetch('/api/enquiries/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    }).catch(() => {});

    return record;
  },

  updateEnquiryStatus: async (enquiryId, status) => {
    set((state) => ({
      enquiries: state.enquiries.map((e) =>
        e.id === enquiryId ? { ...e, status } : e
      ),
    }));
    await updateEnquiryStatusInFirestore(enquiryId, status).catch(() => {});
  },

  upsertProduct: async (product) => {
    const cleanProduct: ProductItem = { ...product, deleted: false };
    set((state) => {
      const exists = state.products.some((p) => p.id === cleanProduct.id);
      return {
        products: exists
          ? state.products.map((p) => (p.id === cleanProduct.id ? cleanProduct : p))
          : [cleanProduct, ...state.products],
      };
    });
    await upsertProductInFirestore(cleanProduct);
  },

  bulkUpsertProducts: async (incomingProducts) => {
    if (incomingProducts.length === 0) return;
    const cleaned = incomingProducts.map((p) => ({ ...p, deleted: false }));
    set((state) => {
      const byId = new Map<string, ProductItem>();
      for (const existing of state.products) {
        byId.set(existing.id, existing);
      }
      const nextList = [...state.products];
      for (const item of cleaned) {
        if (byId.has(item.id)) {
          const idx = nextList.findIndex((p) => p.id === item.id);
          if (idx !== -1) nextList[idx] = item;
        } else {
          nextList.unshift(item);
        }
      }
      return { products: nextList };
    });
    await bulkUpsertProductsInFirestore(cleaned);
  },

  deleteProduct: async (productId) => {
    const targetProduct =
      get().products.find((p) => p.id === productId) ||
      showroomConfig.products.find((p) => p.id === productId);
    const isBaseProduct = showroomConfig.products.some((p) => p.id === productId);

    set((state) => ({
      products: state.products.filter((p) => p.id !== productId),
      cart: state.cart.filter((c) => c.product.id !== productId),
      wishlistIds: state.wishlistIds.filter((id) => id !== productId),
    }));

    if (isBaseProduct && targetProduct) {
      await upsertProductInFirestore({ ...targetProduct, deleted: true }).catch(() => {});
    } else {
      await deleteProductInFirestore(productId).catch(() => {});
    }
  },

  upsertBanner: async (banner) => {
    set((state) => {
      const exists = state.banners.some((b) => b.id === banner.id);
      return {
        banners: exists
          ? state.banners.map((b) => (b.id === banner.id ? banner : b))
          : [banner, ...state.banners],
      };
    });
    await upsertBannerInFirestore(banner).catch(() => {});
  },

  deleteBanner: async (bannerId) => {
    set((state) => ({
      banners: state.banners.filter((b) => b.id !== bannerId),
    }));
    await deleteBannerInFirestore(bannerId).catch(() => {});
  },

  addCoupon: (coupon) => {
    const cleanCode = coupon.code.trim().toUpperCase();
    if (!cleanCode) return;
    set((state) => ({
      coupons: [
        ...state.coupons.filter((c) => c.code.toUpperCase() !== cleanCode),
        {
          code: cleanCode,
          label: coupon.label.trim() || `${coupon.discountPercent}% Showroom Privilege`,
          discountPercent: Math.max(1, Math.min(90, Number(coupon.discountPercent) || 10)),
        },
      ],
    }));
  },

  deleteCoupon: (code) =>
    set((state) => ({
      coupons: state.coupons.filter((c) => c.code !== code),
      appliedCoupon: state.appliedCoupon === code ? null : state.appliedCoupon,
    })),

  setProductStock: (productId, stock) => {
    const current = get().products.find((p) => p.id === productId);
    if (!current) return;
    const updatedProduct: ProductItem = {
      ...current,
      stock: Math.max(0, Math.round(stock)),
    };
    set((state) => ({
      products: state.products.map((p) =>
        p.id === productId ? updatedProduct : p
      ),
    }));
    upsertProductInFirestore(updatedProduct).catch(() => {});
  },

  seedCatalogToCloud: async () => {
    const { products, banners } = get();
    await seedCatalogToFirestore(products, banners);
    set({ firestoreSynced: true, firestoreNote: 'Catalog synced to Firestore' });
  },

  setCloudCatalog: (products, banners) =>
    set((state) => {
      const cloudById = new Map<string, ProductItem>();
      for (const item of products) {
        if (item?.id) {
          cloudById.set(item.id, item);
        }
      }

      const baseIds = new Set(showroomConfig.products.map((p) => p.id));
      const customCloudProducts = products.filter(
        (p) => p?.id && !baseIds.has(p.id) && !p.deleted
      );
      const mergedBaseProducts = showroomConfig.products.flatMap((baseItem) => {
        const cloudItem = cloudById.get(baseItem.id);
        if (!cloudItem) return [baseItem];
        if (cloudItem.deleted) return [];
        return [{ ...baseItem, ...cloudItem }];
      });

      return {
        products:
          products.length > 0
            ? [...customCloudProducts, ...mergedBaseProducts]
            : showroomConfig.products,
        banners: banners && banners.length > 0 ? banners : state.banners,
        firestoreSynced: true,
      };
    }),

  setCloudBanners: (banners) =>
    set((state) => ({
      banners: banners.length > 0 ? banners : state.banners,
    })),

  setCloudOrders: (cloudOrders) =>
    set(() => ({
      orders: cloudOrders,
      ordersSyncError: null,
    })),

  setOrdersSyncError: (ordersSyncError) => set({ ordersSyncError }),

  setCloudEnquiries: (enquiries) => set({ enquiries }),

  setCloudReviews: (reviews) => set({ reviews }),

  submitProductReview: async ({ productId, rating, title, comment }) => {
    const profile = get().userProfile;
    const uid = auth?.currentUser?.uid || profile?.uid;
    if (!profile || !uid) {
      throw new Error('Sign in to post a review.');
    }
    const cleanComment = comment.trim();
    if (cleanComment.length < 5) {
      throw new Error('Please write at least 5 characters in your review.');
    }
    const clampedRating = Math.min(5, Math.max(1, Math.round(rating)));
    const now = Date.now();
    const record: ProductReview = {
      id: `FH-REV-${now}-${Math.random().toString(36).slice(2, 7)}`,
      productId,
      userId: uid,
      userName: profile.name.trim().slice(0, 80) || 'Client',
      userRole: profile.role,
      rating: clampedRating,
      title: title.trim().slice(0, 120),
      comment: cleanComment.slice(0, 1000),
      createdAt: new Date(now).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      createdAtMs: now,
    };
    await createReviewInFirestore(record);
    set((state) => ({
      reviews: [record, ...state.reviews.filter((r) => r.id !== record.id)],
    }));
    get().showToast({
      title: 'Review published',
      subtitle: 'Thank you for sharing your feedback.',
    });
    return record;
  },

  deleteProductReview: async (reviewId) => {
    await deleteReviewInFirestore(reviewId);
    set((state) => ({
      reviews: state.reviews.filter((r) => r.id !== reviewId),
    }));
  },

  setFirestoreStatus: (firestoreSynced, note = null) =>
    set({ firestoreSynced, firestoreNote: note }),

  applyCloudUserBag: (cloudItems, cloudWishlist) =>
    set((state) => {
      const productMap = new Map(state.products.map((p) => [p.id, p]));
      const mergedCartMap = new Map<string, CartEntry>();

      // Preserve any items added locally before login
      for (const entry of state.cart) {
        mergedCartMap.set(entry.product.id, entry);
      }
      for (const refItem of cloudItems) {
        const matched = productMap.get(refItem.productId);
        if (matched && refItem.quantity > 0) {
          const prev = mergedCartMap.get(matched.id);
          mergedCartMap.set(matched.id, {
            product: matched,
            quantity: prev ? Math.max(prev.quantity, refItem.quantity) : refItem.quantity,
          });
        }
      }

      const mergedWishlist = Array.from(
        new Set([...state.wishlistIds, ...cloudWishlist])
      );
      return {
        cart: Array.from(mergedCartMap.values()),
        wishlistIds: mergedWishlist,
      };
    }),

  updateProductStock: (productId, delta) => {
    const current = get().products.find((p) => p.id === productId);
    if (!current) return;
    const updatedProduct: ProductItem = {
      ...current,
      stock: Math.max(0, current.stock + delta),
    };
    set((state) => ({
      products: state.products.map((p) =>
        p.id === productId ? updatedProduct : p
      ),
    }));
    upsertProductInFirestore(updatedProduct).catch(() => {});
  },

  toggleBannerActive: (bannerId) => {
    const target = get().banners.find((b) => b.id === bannerId);
    if (!target) return;
    const updatedBanner: BannerRecord = { ...target, active: !target.active };
    set((state) => ({
      banners: state.banners.map((b) =>
        b.id === bannerId ? updatedBanner : b
      ),
    }));
    upsertBannerInFirestore(updatedBanner).catch(() => {});
  },

  loginPlaceholder: (email) => {
    const cleanEmail = email.trim();
    const derivedName =
      cleanEmail
        .split('@')[0]
        ?.replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase()) || 'Valued Client';
    const profile: UserProfile = {
      name: derivedName,
      email: cleanEmail,
      role: 'Homeowner',
      provider: 'email',
      avatarInitials: computeInitials(derivedName, cleanEmail),
    };
    persistUserProfile(profile);
    set({ userEmail: cleanEmail, userProfile: profile, isAuthOpen: false });
  },
  signupPlaceholder: ({ name, email, role }) => {
    const cleanEmail = email.trim();
    const cleanName = name.trim() || cleanEmail.split('@')[0] || 'Client';
    const profile: UserProfile = {
      name: cleanName,
      email: cleanEmail,
      role,
      provider: 'email',
      avatarInitials: computeInitials(cleanName, cleanEmail),
    };
    persistUserProfile(profile);
    set({ userEmail: cleanEmail, userProfile: profile, isAuthOpen: false });
  },
  loginWithGoogleDemo: (payload) => {
    const cleanEmail = payload?.email?.trim() || 'client.demo@example.com';
    const cleanName = payload?.name?.trim() || 'Showroom Guest';
    const role = payload?.role || 'Homeowner';
    const profile: UserProfile = {
      name: cleanName,
      email: cleanEmail,
      role,
      provider: 'google',
      avatarInitials: computeInitials(cleanName, cleanEmail),
    };
    persistUserProfile(profile);
    set({ userEmail: cleanEmail, userProfile: profile, isAuthOpen: false });
  },
  logoutPlaceholder: () => {
    persistUserProfile(null);
    set({
      userEmail: null,
      userProfile: null,
      isAdminAuthorized: false,
      orders: [],
      ordersSyncError: null,
      enquiries: [],
    });
    if (auth) {
      signOut(auth).catch(() => {
        // Already cleared client state
      });
    }
  },
  setUserFromFirebase: (payload) => {
    if (!payload) {
      persistUserProfile(null);
      set({
        userEmail: null,
        userProfile: null,
        authInitialized: true,
        isAdminAuthorized: false,
        orders: [],
        ordersSyncError: null,
        enquiries: [],
      });
      return;
    }
    const cleanEmail = payload.email.trim();
    const resolvedRole =
      payload.roleOverride ||
      getSavedRoleForEmail(cleanEmail) ||
      get().userProfile?.role ||
      'Homeowner';
    saveRoleForEmail(cleanEmail, resolvedRole);
    const cleanName =
      payload.name.trim() || cleanEmail.split('@')[0] || 'Valued Client';
    const profile: UserProfile = {
      uid: payload.uid,
      name: cleanName,
      email: cleanEmail,
      role: resolvedRole,
      provider: payload.provider,
      avatarInitials: computeInitials(cleanName, cleanEmail),
      photoUrl: payload.photoUrl || null,
    };
    persistUserProfile(profile);
    set({
      userEmail: cleanEmail,
      userProfile: profile,
      authInitialized: true,
      isAdminAuthorized: isEmailAuthorizedAdmin(cleanEmail),
    });
  },
  setUserRole: (role) => {
    const current = get().userProfile;
    if (!current) return;
    saveRoleForEmail(current.email, role);
    const updated: UserProfile = { ...current, role };
    persistUserProfile(updated);
    set({ userProfile: updated });
  },
  setAuthInitialized: (authInitialized) => set({ authInitialized }),
  setAuthMode: (authMode) => set({ authMode }),
  openAuthModal: (mode = 'login') =>
    set({
      isAuthOpen: true,
      authMode: mode,
      isAdminOpen: false,
      isCartOpen: false,
      isCheckoutOpen: false,
      isOrdersOpen: false,
      isWishlistOpen: false,
      isAiStudioOpen: false,
    }),

  setCartOpen: (open) =>
    set({
      isCartOpen: open,
      isCheckoutOpen: false,
      isOrdersOpen: false,
      isWishlistOpen: false,
      isAiStudioOpen: false,
    }),
  setCheckoutOpen: (open) =>
    set({
      isCheckoutOpen: open,
      isCartOpen: false,
      isOrdersOpen: false,
      isWishlistOpen: false,
      isAiStudioOpen: false,
    }),
  setOrdersOpen: (open) =>
    set({
      isOrdersOpen: open,
      isCartOpen: false,
      isCheckoutOpen: false,
      isWishlistOpen: false,
      isAiStudioOpen: false,
      isAuthOpen: false,
      isAdminOpen: false,
    }),
  setWishlistOpen: (open) =>
    set({
      isWishlistOpen: open,
      isCartOpen: false,
      isCheckoutOpen: false,
      isOrdersOpen: false,
      isCompareOpen: false,
      isAiStudioOpen: false,
    }),
  setCompareOpen: (open) =>
    set({
      isCompareOpen: open,
      isCartOpen: false,
      isCheckoutOpen: false,
      isOrdersOpen: false,
      isWishlistOpen: false,
      isAiStudioOpen: false,
    }),
  setActiveExperienceModal: (modal) =>
    set({
      activeExperienceModal: modal,
      isCartOpen: false,
      isCheckoutOpen: false,
      isOrdersOpen: false,
      isWishlistOpen: false,
      isCompareOpen: false,
    }),
  setAiStudioOpen: (open) =>
    set((state) => ({
      isAiStudioOpen: open,
      isCartOpen: false,
      isCheckoutOpen: false,
      isOrdersOpen: false,
      isWishlistOpen: false,
      aiStudioCapturedFrame:
        open && !state.aiStudioCapturedFrame
          ? captureShowroomViewport()
          : state.aiStudioCapturedFrame,
    })),
  openAiStudioWithContext: (opts) =>
    set(() => {
      const captured = opts?.captureCurrent !== false ? captureShowroomViewport() : null;
      return {
        isAiStudioOpen: true,
        isCartOpen: false,
        isCheckoutOpen: false,
        isOrdersOpen: false,
        isWishlistOpen: false,
        selectedProduct: null,
        aiStudioPresetPrompt: opts?.prompt || null,
        aiStudioCapturedFrame: captured,
      };
    }),
  setAiStudioCapturedFrame: (frame) => set({ aiStudioCapturedFrame: frame }),
  addAiRenderRecord: (record) =>
    set((state) => ({
      aiRenderHistory: [record, ...state.aiRenderHistory].slice(0, 12),
    })),
  setAuthOpen: (open) => set({ isAuthOpen: open }),
  setAdminOpen: (open) =>
    set((state) => ({
      isAdminOpen: open,
      ...(open
        ? {
            isAuthOpen: false,
            isCartOpen: false,
            isOrdersOpen: false,
            isWishlistOpen: false,
            isAiStudioOpen: false,
            selectedProduct: null,
          }
        : {}),
      qualityTier: state.qualityTier,
    })),
  setCatalogueCategory: (category) => set({ catalogueCategory: category }),
  setSelectedBrandFilter: (brand) => set({ selectedBrandFilter: brand }),
  setSiteCms: async (config, persistCloud = true) => {
    const merged = mergeSiteCmsConfig(config);
    persistSiteCmsLocal(merged);
    set({ siteCms: merged });
    if (persistCloud) {
      await saveSiteCmsToFirestore(merged);
      set({ siteCmsSynced: true });
    }
  },
  applyCloudSiteCms: (config, synced) => {
    const merged = mergeSiteCmsConfig(config);
    persistSiteCmsLocal(merged);
    set({ siteCms: merged, siteCmsSynced: synced });
  },
  resetSiteCms: async () => {
    persistSiteCmsLocal(DEFAULT_SITE_CMS_CONFIG);
    set({ siteCms: DEFAULT_SITE_CMS_CONFIG });
    await saveSiteCmsToFirestore(DEFAULT_SITE_CMS_CONFIG).catch(() => {});
  },
  setSearchQuery: (q) => set({ searchQuery: q }),
  setQualityTier: (tier) => set({ qualityTier: tier }),
  setLoadedProgress: (p) => set({ loadedProgress: p }),
  setSceneReady: (ready) => set({ isSceneReady: ready }),
}));
