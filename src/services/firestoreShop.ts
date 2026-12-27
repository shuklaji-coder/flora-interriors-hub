import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import { showroomConfig, type ProductItem } from '../config/showroomConfig';
import {
  mergeSiteCmsConfig,
  type SiteCmsConfig,
} from '../config/siteCmsConfig';
import { db, storage } from '../lib/firebase';

const CMS_BANNER_DOC_ID = '__site_cms__';

export interface BannerRecord {
  id: string;
  title: string;
  subtitle: string;
  active: boolean;
}

export interface CloudCartItemRef {
  productId: string;
  quantity: number;
}

export type OrderStatus =
  | 'Payment Pending'
  | 'Payment Verified'
  | 'Confirmed'
  | 'In Fabrication'
  | 'Out for Delivery'
  | 'Dispatched'
  | 'Delivered'
  | 'Cancelled'
  | 'Confirmed (Placeholder)'
  | 'In Fabrication (Placeholder)';

export interface CloudOrderPayload {
  id: string;
  userId?: string | null;
  customerEmail: string;
  customerName?: string;
  customerPhone?: string;
  deliveryAddress?: string;
  deliveryCity?: string;
  deliveryPincode?: string;
  items: Array<{ product: ProductItem; quantity: number }>;
  couponCode?: string;
  subtotalValue: number;
  discountValue: number;
  totalValue: number;
  paymentProvider: 'cod' | 'razorpay';
  paymentId?: string;
  gatewayOrderId?: string;
  status: OrderStatus;
  createdAt: string;
  createdAtMs: number;
}

export type EnquiryStatus = 'New' | 'Quoted' | 'Scheduled' | 'Closed';

export interface ProductReview {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userRole?: 'Homeowner' | 'Interior Designer / Trade';
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  createdAtMs: number;
}

export interface EnquiryRecord {
  id: string;
  userId?: string | null;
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
  status: EnquiryStatus;
  createdAt: string;
  createdAtMs: number;
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): T {
  const clean: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(obj)) {
    if (val !== undefined) {
      clean[key] = val;
    }
  }
  return clean as T;
}

export function getWhatsAppShareUrl(message: string): string | null {
  const raw = import.meta.env.VITE_WHATSAPP_NUMBER || showroomConfig.brand.phone || '';
  const cleaned = raw.replace(/[^\d]/g, '');
  if (!cleaned) return null;
  const digits = cleaned.length === 10 ? `91${cleaned}` : cleaned;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

// ==================== STORAGE IMAGE UPLOAD ====================

export function uploadShowroomImage(
  file: File,
  folder: 'products' | 'banners' | 'showroom',
  onProgress?: (percent: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!storage) {
      reject(new Error('Firebase Storage is not initialized.'));
      return;
    }
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storageRef = ref(
      storage,
      `showroom-uploads/${folder}/${Date.now()}_${safeName}`
    );
    const task = uploadBytesResumable(storageRef, file, {
      contentType: file.type || 'image/jpeg',
    });

    task.on(
      'state_changed',
      (snap) => {
        if (onProgress && snap.totalBytes > 0) {
          onProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100));
        }
      },
      (err) => reject(err),
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve(url);
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}

// ==================== PRODUCTS & BANNERS CATALOG ====================

export function subscribeCatalogFromFirestore(
  onProducts: (items: ProductItem[]) => void,
  onBanners: (banners: BannerRecord[]) => void,
  onStatus?: (ready: boolean, note?: string) => void
): Unsubscribe {
  if (!db) {
    onStatus?.(false, 'Firestore unavailable; using local catalog');
    return () => {};
  }

  const unsubProducts = onSnapshot(
    collection(db, 'products'),
    (snap) => {
      const loaded = snap.docs
        .map((d) => d.data() as ProductItem)
        .filter((p) => Boolean(p?.id && (p?.name || p?.deleted)));
      onProducts(loaded);
      onStatus?.(true);
    },
    (err) => {
      onStatus?.(false, err.message);
    }
  );

  const unsubBanners = onSnapshot(
    collection(db, 'banners'),
    (snap) => {
      if (!snap.empty) {
        const loaded = snap.docs
          .map((d) => d.data() as BannerRecord)
          .filter(
            (b) => Boolean(b?.id && b?.title) && b.id !== CMS_BANNER_DOC_ID
          );
        if (loaded.length > 0) {
          onBanners(loaded);
        }
      }
    },
    () => {
      // Fall back silently to local banners if rules restrict read
    }
  );

  return () => {
    unsubProducts();
    unsubBanners();
  };
}

export async function seedCatalogToFirestore(
  products: ProductItem[],
  banners: BannerRecord[]
): Promise<void> {
  if (!db) throw new Error('Firestore not initialized');
  const batch = writeBatch(db);
  for (const product of products) {
    batch.set(
      doc(db, 'products', product.id),
      stripUndefined({
        ...product,
        updatedAt: serverTimestamp(),
      }),
      { merge: true }
    );
  }
  for (const banner of banners) {
    batch.set(
      doc(db, 'banners', banner.id),
      stripUndefined({
        ...banner,
        updatedAt: serverTimestamp(),
      }),
      { merge: true }
    );
  }
  await batch.commit();
}

export async function upsertProductInFirestore(product: ProductItem): Promise<void> {
  if (!db) return;
  await setDoc(
    doc(db, 'products', product.id),
    stripUndefined({
      ...product,
      updatedAt: serverTimestamp(),
    }),
    { merge: true }
  );
}

export async function bulkUpsertProductsInFirestore(
  products: ProductItem[]
): Promise<void> {
  if (!db || products.length === 0) return;
  const CHUNK_SIZE = 400;
  for (let i = 0; i < products.length; i += CHUNK_SIZE) {
    const chunk = products.slice(i, i + CHUNK_SIZE);
    const batch = writeBatch(db);
    for (const product of chunk) {
      batch.set(
        doc(db, 'products', product.id),
        stripUndefined({
          ...product,
          updatedAt: serverTimestamp(),
        }),
        { merge: true }
      );
    }
    await batch.commit();
  }
}

export async function deleteProductInFirestore(productId: string): Promise<void> {
  if (!db) return;
  await deleteDoc(doc(db, 'products', productId));
}

export async function upsertBannerInFirestore(banner: BannerRecord): Promise<void> {
  if (!db) return;
  await setDoc(
    doc(db, 'banners', banner.id),
    stripUndefined({
      ...banner,
      updatedAt: serverTimestamp(),
    }),
    { merge: true }
  );
}

export async function deleteBannerInFirestore(bannerId: string): Promise<void> {
  if (!db) return;
  await deleteDoc(doc(db, 'banners', bannerId));
}

// ==================== USER CART & WISHLIST SYNC ====================

export function subscribeUserBagAndWishlist(
  uid: string,
  onSync: (data: { items: CloudCartItemRef[]; wishlistIds: string[] }) => void
): Unsubscribe {
  if (!db || !uid) return () => {};
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      if (!snap.exists()) return;
      const data = snap.data() as {
        cartItems?: CloudCartItemRef[];
        wishlistIds?: string[];
      };
      onSync({
        items: Array.isArray(data.cartItems) ? data.cartItems : [],
        wishlistIds: Array.isArray(data.wishlistIds) ? data.wishlistIds : [],
      });
    },
    () => {
      // Keep local state if Firestore rules or offline block read
    }
  );
}

export async function saveUserBagAndWishlist(
  uid: string,
  cartItems: CloudCartItemRef[],
  wishlistIds: string[]
): Promise<void> {
  if (!db || !uid) return;
  await setDoc(
    doc(db, 'users', uid),
    {
      cartItems,
      wishlistIds,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

// ==================== ORDERS COLLECTION ====================

export function subscribeOrdersFromFirestore(
  uid: string | undefined,
  isAdmin: boolean,
  onOrders: (orders: CloudOrderPayload[]) => void,
  onError?: (message: string) => void
): Unsubscribe {
  if (!db || (!uid && !isAdmin)) return () => {};

  const ordersCol = collection(db, 'orders');
  const q = isAdmin
    ? ordersCol
    : query(ordersCol, where('userId', '==', uid));

  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => {
          const data = d.data() as Partial<CloudOrderPayload>;
          return {
            ...data,
            id: data.id || d.id,
            customerEmail: data.customerEmail || '',
            items: Array.isArray(data.items) ? data.items : [],
            subtotalValue: Number(data.subtotalValue) || 0,
            discountValue: Number(data.discountValue) || 0,
            totalValue: Number(data.totalValue) || 0,
            paymentProvider: data.paymentProvider || 'cod',
            status: data.status || 'Confirmed',
            createdAt: data.createdAt || '',
            createdAtMs: Number(data.createdAtMs) || 0,
          } as CloudOrderPayload;
        })
        .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
      onOrders(list);
    },
    (err) => {
      onError?.(err.message || 'Unable to load orders from Firestore.');
    }
  );
}

export async function updateOrderStatusInFirestore(
  orderId: string,
  status: OrderStatus
): Promise<void> {
  if (!db) return;
  await updateDoc(doc(db, 'orders', orderId), {
    status,
    updatedAt: serverTimestamp(),
  });
}

// ==================== ENQUIRIES COLLECTION ====================

export async function createEnquiryInFirestore(
  enquiry: EnquiryRecord
): Promise<void> {
  if (!db) return;
  await setDoc(
    doc(db, 'enquiries', enquiry.id),
    stripUndefined({
      ...enquiry,
      createdAtServer: serverTimestamp(),
    })
  );
}

export function subscribeEnquiriesFromFirestore(
  isAdmin: boolean,
  onEnquiries: (enquiries: EnquiryRecord[]) => void
): Unsubscribe {
  if (!db || !isAdmin) return () => {};
  return onSnapshot(
    collection(db, 'enquiries'),
    (snap) => {
      const list = snap.docs
        .map((d) => {
          const data = d.data() as Partial<EnquiryRecord>;
          return {
            ...data,
            id: data.id || d.id,
            createdAtMs: Number(data.createdAtMs) || 0,
          } as EnquiryRecord;
        })
        .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
      onEnquiries(list);
    },
    () => {
      // Ignore permission issues gracefully
    }
  );
}

export async function updateEnquiryStatusInFirestore(
  enquiryId: string,
  status: EnquiryStatus
): Promise<void> {
  if (!db) return;
  await updateDoc(doc(db, 'enquiries', enquiryId), {
    status,
    updatedAt: serverTimestamp(),
  });
}

// ==================== PRODUCT REVIEWS COLLECTION ====================

export function subscribeReviewsFromFirestore(
  onReviews: (reviews: ProductReview[]) => void
): Unsubscribe {
  if (!db) return () => {};
  const q = query(collection(db, 'reviews'), orderBy('createdAtMs', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as ProductReview)
        .filter((r) => Boolean(r?.id && r?.productId && r?.comment));
      onReviews(list);
    },
    () => {
      // Keep local reviews gracefully if offline or rules block read
    }
  );
}

export async function createReviewInFirestore(
  review: ProductReview
): Promise<void> {
  if (!db) return;
  await setDoc(
    doc(db, 'reviews', review.id),
    stripUndefined({
      ...review,
      createdAtServer: serverTimestamp(),
    })
  );
}

export async function deleteReviewInFirestore(reviewId: string): Promise<void> {
  if (!db) return;
  await deleteDoc(doc(db, 'reviews', reviewId));
}

// ==================== SITE CMS & THEME CONFIG ====================

export function subscribeSiteCmsFromFirestore(
  onCms: (config: SiteCmsConfig, synced: boolean) => void
): Unsubscribe {
  if (!db) return () => {};

  const unsubBannerCms = onSnapshot(
    doc(db, 'banners', CMS_BANNER_DOC_ID),
    (snap) => {
      if (!snap.exists()) return;
      const data = snap.data() as { payloadJson?: string };
      if (!data?.payloadJson) return;
      try {
        const parsed = JSON.parse(data.payloadJson) as Partial<SiteCmsConfig>;
        onCms(mergeSiteCmsConfig(parsed), true);
      } catch {
        // Ignore malformed JSON gracefully
      }
    },
    () => {
      // Fall back gracefully if offline
    }
  );

  const unsubSiteDoc = onSnapshot(
    doc(db, 'siteConfig', 'main'),
    (snap) => {
      if (!snap.exists()) return;
      const data = snap.data() as { payloadJson?: string };
      if (!data?.payloadJson) return;
      try {
        const parsed = JSON.parse(data.payloadJson) as Partial<SiteCmsConfig>;
        onCms(mergeSiteCmsConfig(parsed), true);
      } catch {
        // Ignore malformed JSON gracefully
      }
    },
    () => {
      // Ignore if siteConfig rule is not yet deployed
    }
  );

  return () => {
    unsubBannerCms();
    unsubSiteDoc();
  };
}

export async function saveSiteCmsToFirestore(
  config: SiteCmsConfig
): Promise<void> {
  if (!db) return;
  const payloadJson = JSON.stringify(config);

  // Mirror to banners/__site_cms__ (works immediately with existing Firestore rules)
  await setDoc(
    doc(db, 'banners', CMS_BANNER_DOC_ID),
    {
      id: CMS_BANNER_DOC_ID,
      title: CMS_BANNER_DOC_ID,
      subtitle: 'Site CMS & Theme Configuration',
      active: false,
      payloadJson,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  // Also write to dedicated siteConfig/main collection when permitted
  await setDoc(
    doc(db, 'siteConfig', 'main'),
    {
      payloadJson,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  ).catch(() => {});
}
