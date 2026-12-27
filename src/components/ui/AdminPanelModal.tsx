import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  BarChart3,
  CreditCard,
  Database,
  Download,
  Edit3,
  ExternalLink,
  FileSpreadsheet,
  ImagePlus,
  Layers,
  LayoutGrid,
  Lock,
  Mail,
  MessageSquareText,
  Package,
  Palette,
  Plus,
  Search,
  Settings2,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Star,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import {
  type ProductCategory,
  type ProductItem,
  type ZoneId,
} from '../../config/showroomConfig';
import {
  auth,
  db,
  getConfiguredAdminEmails,
  isFirebaseConfigured,
  storage,
} from '../../lib/firebase';
import {
  getWhatsAppShareUrl,
  uploadShowroomImage,
  type EnquiryStatus,
  type OrderStatus,
} from '../../services/firestoreShop';
import { useShowroomStore } from '../../store/useShowroomStore';
import { downloadOrderBill } from '../../utils/orderBillPdf';
import { AdminAnalyticsView } from './AdminAnalyticsView';
import { AdminCmsManager } from './AdminCmsManager';
import { ExcelProductImporter } from './ExcelProductImporter';
import { ProductThumbnail } from './ProductThumbnail';

type AdminTab =
  | 'dashboard'
  | 'products'
  | 'orders'
  | 'enquiries'
  | 'banners'
  | 'theme'
  | 'brands'
  | 'content'
  | 'settings';

const CATEGORY_OPTIONS: ProductCategory[] = [
  'Sanitaryware',
  'Bath Fittings',
  'Modular Kitchen',
  'Fancy Hardware',
  'Mattress',
  'Curtains',
  'Pillows',
  'Fancy Lights',
  'Veneer',
  'Laminate',
  'Plywood',
  'Lighting',
  'Decor & Art',
  'Seating',
  'Dining',
  'Tables & Storage',
  'Kitchen Essentials',
  'Surface Finishes',
  'Architectural Fixtures',
  'Textiles & Rugs',
  'Botanicals',
];

const ZONE_OPTIONS: Array<{ id: ZoneId; label: string }> = [
  { id: 'reception', label: 'Zone 01 • Reception' },
  { id: 'living', label: 'Zone 02 • Living' },
  { id: 'dining', label: 'Zone 03 • Dining' },
  { id: 'kitchen', label: 'Zone 04 • Kitchen' },
  { id: 'decor', label: 'Zone 05 • Decor & Swatches' },
  { id: 'balcony', label: 'Zone 06 • Balcony & Desk' },
];

const ORDER_STATUSES: OrderStatus[] = [
  'Payment Pending',
  'Payment Verified',
  'Confirmed',
  'In Fabrication',
  'Out for Delivery',
  'Dispatched',
  'Delivered',
  'Cancelled',
];

const ENQUIRY_STATUSES: EnquiryStatus[] = ['New', 'Quoted', 'Scheduled', 'Closed'];

const EMPTY_PRODUCT_FORM = {
  id: '',
  sku: '',
  name: '',
  brand: '',
  category: 'Lighting' as ProductCategory,
  zoneId: 'living' as ZoneId,
  dimensions: '',
  material: '',
  pricePlaceholderValue: 0,
  priceDisplay: '',
  stock: 10,
  description: '',
  imageUrl: '',
  supplyUnit: 'Per Piece',
  featured: true,
  bestSeller: false,
};

function getOrderStageIndex(status: OrderStatus): number {
  if (status === 'Cancelled') return -1;
  if (status === 'Delivered') return 3;
  if (status === 'Dispatched' || status === 'Out for Delivery') return 2;
  if (status === 'In Fabrication' || status === 'In Fabrication (Placeholder)') {
    return 1;
  }
  return 0;
}

export function AdminPanelModal() {
  const prefersReducedMotion = useReducedMotion();

  const isAdminOpen = useShowroomStore((s) => s.isAdminOpen);
  const setAdminOpen = useShowroomStore((s) => s.setAdminOpen);
  const userProfile = useShowroomStore((s) => s.userProfile);
  const isAdminAuthorized = useShowroomStore((s) => s.isAdminAuthorized);
  const openAuthModal = useShowroomStore((s) => s.openAuthModal);

  const products = useShowroomStore((s) => s.products);
  const orders = useShowroomStore((s) => s.orders);
  const ordersSyncError = useShowroomStore((s) => s.ordersSyncError);
  const enquiries = useShowroomStore((s) => s.enquiries);
  const wishlistIds = useShowroomStore((s) => s.wishlistIds);
  const banners = useShowroomStore((s) => s.banners);
  const coupons = useShowroomStore((s) => s.coupons);
  const siteCmsBrands = useShowroomStore((s) => s.siteCms.brands);
  const firestoreSynced = useShowroomStore((s) => s.firestoreSynced);

  const updateProductStock = useShowroomStore((s) => s.updateProductStock);
  const upsertProduct = useShowroomStore((s) => s.upsertProduct);
  const deleteProduct = useShowroomStore((s) => s.deleteProduct);
  const updateOrderStatus = useShowroomStore((s) => s.updateOrderStatus);
  const updateEnquiryStatus = useShowroomStore((s) => s.updateEnquiryStatus);
  const toggleBannerActive = useShowroomStore((s) => s.toggleBannerActive);
  const upsertBanner = useShowroomStore((s) => s.upsertBanner);
  const deleteBanner = useShowroomStore((s) => s.deleteBanner);
  const addCoupon = useShowroomStore((s) => s.addCoupon);
  const deleteCoupon = useShowroomStore((s) => s.deleteCoupon);
  const seedCatalogToCloud = useShowroomStore((s) => s.seedCatalogToCloud);

  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [seedingState, setSeedingState] = useState<'idle' | 'saving' | 'done' | 'error'>('idle');
  const [seedError, setSeedError] = useState<string | null>(null);

  // Products tab state
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState<'All' | ProductCategory>('All');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);
  const [showExcelImporter, setShowExcelImporter] = useState(false);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [productSaveError, setProductSaveError] = useState<string | null>(null);
  const [isSavingProduct, setIsSavingProduct] = useState(false);

  // Orders & Enquiries filters
  const [orderFilter, setOrderFilter] = useState<'All' | OrderStatus>('All');
  const [orderSearch, setOrderSearch] = useState('');
  const [enquiryFilter, setEnquiryFilter] = useState<'All' | EnquiryStatus>('All');

  // Banners & Coupons forms
  const [newBannerTitle, setNewBannerTitle] = useState('');
  const [newBannerSubtitle, setNewBannerSubtitle] = useState('');
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponPercent, setNewCouponPercent] = useState<number>(15);
  const [newCouponLabel, setNewCouponLabel] = useState('');

  useEffect(() => {
    if (!isAdminOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showExcelImporter) setShowExcelImporter(false);
        else if (showProductForm) setShowProductForm(false);
        else setAdminOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isAdminOpen, showProductForm, showExcelImporter, setAdminOpen]);

  const lowStockProducts = useMemo(
    () => products.filter((p) => p.stock <= 5).sort((a, b) => a.stock - b.stock),
    [products]
  );

  const openEnquiryCount = useMemo(
    () => enquiries.filter((e) => e.status === 'New').length,
    [enquiries]
  );

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (productCategoryFilter !== 'All' && p.category !== productCategoryFilter) {
        return false;
      }
      if (lowStockOnly && p.stock > 5) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.material.toLowerCase().includes(q)
      );
    });
  }, [products, productSearch, productCategoryFilter, lowStockOnly]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderFilter !== 'All' && o.status !== orderFilter) return false;
      if (!q) return true;
      return (
        (o.id || '').toLowerCase().includes(q) ||
        (o.customerEmail || '').toLowerCase().includes(q) ||
        (o.customerName || '').toLowerCase().includes(q)
      );
    });
  }, [orders, orderFilter, orderSearch]);

  const filteredEnquiries = useMemo(
    () =>
      enquiries.filter((e) =>
        enquiryFilter === 'All' ? true : e.status === enquiryFilter
      ),
    [enquiries, enquiryFilter]
  );

  const configuredAllowlist = getConfiguredAdminEmails();

  const handleStartAddProduct = () => {
    setProductForm({
      ...EMPTY_PRODUCT_FORM,
      sku: `FH-NEW-${Math.floor(100 + Math.random() * 900)}`,
    });
    setProductSaveError(null);
    setShowProductForm(true);
  };

  const handleStartEditProduct = (product: ProductItem) => {
    setProductForm({
      id: product.id,
      sku: product.sku,
      name: product.name,
      brand: product.brand || '',
      category: product.category,
      zoneId: product.zoneId,
      dimensions: product.dimensions,
      material: product.material,
      pricePlaceholderValue: product.pricePlaceholderValue || 0,
      priceDisplay: product.priceDisplay,
      stock: product.stock,
      description: product.description,
      imageUrl: product.imageUrl || '',
      supplyUnit: product.supplyUnit || 'Per Piece',
      featured: Boolean(product.featured),
      bestSeller: Boolean(product.bestSeller),
    });
    setProductSaveError(null);
    setShowProductForm(true);
  };

  const handleToggleFeatured = async (product: ProductItem) => {
    await upsertProduct({ ...product, featured: !product.featured });
  };

  const handleImageFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProductSaveError(null);
    setUploadProgress(5);
    try {
      const url = await uploadShowroomImage(file, 'products', (pct) =>
        setUploadProgress(pct)
      );
      setProductForm((prev) => ({ ...prev, imageUrl: url }));
      setUploadProgress(null);
    } catch (err) {
      setUploadProgress(null);
      setProductSaveError(
        err instanceof Error
          ? err.message
          : 'Failed to upload image to Firebase Storage. Verify Storage is enabled in Firebase Console.'
      );
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.name.trim()) {
      setProductSaveError('Product name is required.');
      return;
    }
    setIsSavingProduct(true);
    setProductSaveError(null);

    try {
      const numericPrice = Number(productForm.pricePlaceholderValue) || 0;
      const computedPriceDisplay =
        productForm.priceDisplay.trim() ||
        (numericPrice > 0
          ? `₹${numericPrice.toLocaleString('en-IN')}`
          : 'Price on Request');

      const id =
        productForm.id ||
        productForm.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '') +
          '-' +
          Date.now().toString().slice(-4);

      const payload: ProductItem = {
        id,
        sku: productForm.sku.trim() || `FH-${Date.now().toString().slice(-4)}`,
        name: productForm.name.trim(),
        brand: productForm.brand.trim() || undefined,
        category: productForm.category,
        zoneId: productForm.zoneId,
        dimensions: productForm.dimensions.trim() || 'Standard Showroom Spec',
        material: productForm.material.trim() || 'Showroom Finish',
        pricePlaceholderValue: numericPrice,
        priceDisplay: computedPriceDisplay,
        stock: Math.max(0, Number(productForm.stock) || 0),
        featured: productForm.featured,
        bestSeller: productForm.bestSeller,
        description:
          productForm.description.trim() ||
          'Curated luxury showroom piece from FLORA INTERIORS HUB.',
        hotspotPosition: [0, 1.2, 6],
        modelId: 'modern_coffee_table_01',
        imageUrl: productForm.imageUrl.trim() || undefined,
        supplyUnit: productForm.supplyUnit.trim() || undefined,
        attributionSource: 'Showroom Admin Catalog',
      };

      await upsertProduct(payload);
      setShowProductForm(false);
    } catch (err) {
      setProductSaveError(
        err instanceof Error ? err.message : 'Could not save product to Firestore.'
      );
    } finally {
      setIsSavingProduct(false);
    }
  };

  const navItems: Array<{
    id: AdminTab;
    label: string;
    icon: typeof BarChart3;
    badge?: number | string;
  }> = [
    { id: 'dashboard', label: 'Sales & Analytics', icon: BarChart3 },
    { id: 'products', label: 'Products & Photos', icon: Package, badge: products.length },
    { id: 'orders', label: 'Orders', icon: ShoppingBag, badge: orders.length },
    {
      id: 'enquiries',
      label: 'Enquiries & Leads',
      icon: MessageSquareText,
      badge: openEnquiryCount > 0 ? `${openEnquiryCount} new` : enquiries.length,
    },
    { id: 'banners', label: 'Banners & Coupons', icon: Tag },
    { id: 'theme', label: 'Theme & Layout', icon: Palette },
    { id: 'brands', label: 'Brands & Categories', icon: LayoutGrid, badge: siteCmsBrands.filter((b) => b.active).length },
    { id: 'content', label: 'Sections & Content', icon: SlidersHorizontal },
    { id: 'settings', label: 'Cloud Status', icon: Settings2 },
  ];

  return (
    <AnimatePresence>
      {isAdminOpen && (
        <motion.div
          key="admin-backdrop"
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[80] flex h-screen w-screen bg-[#081712]"
        >
          <motion.div
            key="admin-shell"
            onClick={(e) => e.stopPropagation()}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 12 }
            }
            animate={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 10 }
            }
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex h-screen w-screen flex-col overflow-hidden bg-[#f6f1e9] text-[#18221e] lg:flex-row"
          >
            {/* Guarded State when not signed in or unauthorized */}
            {!userProfile || !isAdminAuthorized ? (
              <div className="flex flex-1 flex-col">
                <div className="flex items-center justify-between bg-[#133329] px-6 py-4 text-white">
                  <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#d4b475]">
                    <Sparkles className="h-4 w-4" />
                    FLORA INTERIORS HUB • Studio Admin
                  </div>
                  <button
                    type="button"
                    aria-label="Close admin panel"
                    onClick={() => setAdminOpen(false)}
                    className="rounded-full p-1.5 text-white/80 hover:bg-white/10"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {!userProfile ? (
                  <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#133329] text-[#d4b475] shadow-lg">
                      <Lock className="h-7 w-7" />
                    </div>
                    <h3 className="mt-5 font-serif text-3xl font-medium text-[#133329]">
                      Owner &amp; Admin Sign-In Required
                    </h3>
                    <p className="mt-2 max-w-md text-xs leading-relaxed text-[#18221e]/70">
                      Sign in with your Google or Email account to manage products, upload showroom photos, update live orders, and review client BOQ enquiries.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setAdminOpen(false);
                        openAuthModal('login');
                      }}
                      className="mt-6 rounded-full bg-[#133329] px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#f6f1e9] shadow-md transition hover:bg-[#1e4a3b]"
                    >
                      Sign In to Admin Studio
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-100 text-red-700">
                      <Lock className="h-7 w-7" />
                    </div>
                    <h3 className="mt-5 font-serif text-3xl font-medium text-[#133329]">
                      Admin Access Restricted
                    </h3>
                    <p className="mt-2 max-w-md text-xs leading-relaxed text-[#18221e]/70">
                      Signed in as <strong>{userProfile.email}</strong>, which is not in{' '}
                      <code>VITE_ADMIN_EMAILS</code>. Add this email to <code>.env</code> and restart the server to grant access.
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <>
                {/* Left Luxury Emerald Sidebar */}
                <aside className="flex shrink-0 flex-col justify-between bg-[#133329] text-[#f6f1e9] lg:w-64">
                  <div className="p-5">
                    <div className="flex items-center justify-between lg:block">
                      <div className="flex items-center gap-3 lg:block">
                        <div className="flex h-12 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#d4b475]/45 bg-[#FEF8EC] p-1 shadow-md lg:mb-3 lg:h-14 lg:w-16">
                          <img
                            src="/flora-logo.jpg"
                            alt="Flora Interiors Hub"
                            className="h-full w-full object-contain"
                          />
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#d4b475]">
                            <Sparkles className="h-3.5 w-3.5" />
                            Studio Admin
                          </div>
                          <h2 className="mt-1 font-serif text-xl font-medium text-white">
                            FLORA INTERIORS HUB
                          </h2>
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label="Close admin panel"
                        onClick={() => setAdminOpen(false)}
                        className="rounded-full p-2 text-white/75 hover:bg-white/10 lg:hidden"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </div>

                    {/* Signed-in Admin Card */}
                    <div className="mt-5 hidden items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3 lg:flex">
                      {userProfile.photoUrl ? (
                        <img
                          src={userProfile.photoUrl}
                          alt={userProfile.name}
                          referrerPolicy="no-referrer"
                          className="h-9 w-9 rounded-xl object-cover ring-1 ring-[#d4b475]/50"
                        />
                      ) : (
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#b9975b] text-xs font-semibold text-[#133329]">
                          {userProfile.avatarInitials}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-white">
                          {userProfile.name}
                        </p>
                        <p className="truncate text-[10px] text-[#f6f1e9]/65">
                          {userProfile.email}
                        </p>
                      </div>
                    </div>

                    {/* Sidebar Nav */}
                    <nav className="mt-4 flex gap-1.5 overflow-x-auto pb-1 lg:mt-6 lg:flex-col lg:overflow-visible lg:pb-0">
                      {navItems.map(({ id, label, icon: Icon, badge }) => {
                        const active = tab === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setTab(id)}
                            className={`relative flex shrink-0 items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-medium transition-colors ${
                              active
                                ? 'text-[#133329]'
                                : 'text-[#f6f1e9]/75 hover:bg-white/8 hover:text-white'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="admin-nav-pill"
                                transition={{
                                  type: 'spring',
                                  stiffness: 380,
                                  damping: 30,
                                }}
                                className="absolute inset-0 -z-0 rounded-xl bg-[#d4b475] shadow-sm"
                              />
                            )}
                            <span className="relative z-10 flex items-center gap-2.5">
                              <Icon className="h-4 w-4" />
                              {label}
                            </span>
                            {badge !== undefined && (
                              <span
                                className={`relative z-10 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                  active
                                    ? 'bg-[#133329]/15 text-[#133329]'
                                    : 'bg-white/10 text-[#d4b475]'
                                }`}
                              >
                                {badge}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </nav>
                  </div>

                  {/* Bottom Firestore Sync Pill */}
                  <div className="hidden border-t border-white/10 p-5 lg:block">
                    <div className="flex items-center gap-2 text-[11px]">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          firestoreSynced ? 'bg-emerald-400' : 'bg-[#d4b475]'
                        }`}
                      />
                      <span className="text-[#f6f1e9]/80">
                        {firestoreSynced ? 'Firestore Live Sync' : 'Local / Sync Ready'}
                      </span>
                    </div>
                    <p className="mt-1 text-[10px] text-[#f6f1e9]/50">
                      {configuredAllowlist.length > 0
                        ? `Protected (${configuredAllowlist.length} owner email)`
                        : 'Dev Open Allowlist'}
                    </p>
                  </div>
                </aside>

                {/* Main Workspace */}
                <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
                  {/* Top Bar */}
                  <header className="flex shrink-0 items-center justify-between border-b border-[#133329]/10 bg-white/85 px-6 py-4 backdrop-blur-sm">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#b9975b]">
                        Showroom Operations
                      </p>
                      <h3 className="font-serif text-2xl font-medium text-[#133329]">
                        {navItems.find((n) => n.id === tab)?.label}
                      </h3>
                    </div>
                    <div className="flex items-center gap-2.5">
                      {tab === 'products' && (
                        <>
                          <button
                            type="button"
                            onClick={() => setShowExcelImporter(true)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#b9975b]/50 bg-[#f6f1e9] px-3.5 py-2 text-xs font-semibold text-[#133329] shadow-xs transition hover:border-[#133329] hover:bg-white"
                          >
                            <FileSpreadsheet className="h-3.5 w-3.5 text-[#b9975b]" />
                            <span className="hidden sm:inline">Import Excel</span>
                            <span className="sm:hidden">Excel</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleStartAddProduct}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#133329] px-4 py-2 text-xs font-medium text-[#f6f1e9] shadow-sm transition hover:bg-[#1e4a3b]"
                          >
                            <Plus className="h-3.5 w-3.5 text-[#d4b475]" />
                            Add Product
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        aria-label="Exit full-screen admin panel"
                        onClick={() => setAdminOpen(false)}
                        className="hidden items-center gap-1.5 rounded-full border border-[#133329]/20 bg-white px-4 py-2 text-xs font-medium text-[#133329] transition hover:border-[#b9975b] hover:bg-[#f6f1e9] lg:inline-flex"
                      >
                        <X className="h-3.5 w-3.5" />
                        Back to Showroom
                      </button>
                    </div>
                  </header>

                  {/* Tab Body */}
                  <div
                    data-lenis-prevent
                    className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-7"
                  >
                    <AnimatePresence mode="wait">
                      {tab === 'dashboard' && (
                        <motion.div
                          key="tab-dashboard"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.2 }}
                        >
                          <AdminAnalyticsView
                            products={products}
                            orders={orders}
                            enquiries={enquiries}
                            wishlistCount={wishlistIds.length}
                            seedingState={seedingState}
                            seedError={seedError}
                            onSeedCatalog={async () => {
                              setSeedingState('saving');
                              setSeedError(null);
                              try {
                                await seedCatalogToCloud();
                                setSeedingState('done');
                              } catch (err) {
                                setSeedingState('error');
                                setSeedError(
                                  err instanceof Error
                                    ? err.message
                                    : 'Ensure Firestore Database is enabled & rules allow writes.'
                                );
                              }
                            }}
                            onRestockProduct={updateProductStock}
                            onJumpToTab={(targetTab) => setTab(targetTab)}
                          />
                        </motion.div>
                      )}

                      {tab === 'products' && (
                        <motion.div
                          key="tab-products"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.2 }}
                          className="space-y-4"
                        >
                          {/* Search & Filters */}
                          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#133329]/10 bg-white p-3.5 shadow-sm">
                            <div className="relative min-w-[200px] flex-1">
                              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#133329]/45" />
                              <input
                                type="text"
                                value={productSearch}
                                onChange={(e) => setProductSearch(e.target.value)}
                                placeholder="Search by product name, SKU, or material..."
                                className="w-full rounded-xl border border-[#133329]/12 bg-[#f6f1e9]/60 py-2 pl-9 pr-3 text-xs focus:border-[#b9975b] focus:outline-none"
                              />
                            </div>
                            <select
                              value={productCategoryFilter}
                              onChange={(e) =>
                                setProductCategoryFilter(
                                  e.target.value as 'All' | ProductCategory
                                )
                              }
                              className="rounded-xl border border-[#133329]/15 bg-white px-3 py-2 text-xs text-[#133329]"
                            >
                              <option value="All">All Categories</option>
                              {CATEGORY_OPTIONS.map((c) => (
                                <option key={c} value={c}>
                                  {c}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => setLowStockOnly((prev) => !prev)}
                              className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                                lowStockOnly
                                  ? 'border-[#b9975b] bg-[#b9975b]/15 text-[#133329]'
                                  : 'border-[#133329]/15 text-[#133329]/75'
                              }`}
                            >
                              Low Stock Only ({lowStockProducts.length})
                            </button>
                            <button
                              type="button"
                              onClick={() => setShowExcelImporter(true)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-[#133329]/20 bg-[#f6f1e9]/70 px-3 py-2 text-xs font-semibold text-[#133329] transition hover:border-[#b9975b]"
                            >
                              <FileSpreadsheet className="h-3.5 w-3.5 text-[#b9975b]" />
                              Bulk Excel Import / Export
                            </button>
                          </div>

                          {/* Product Cards Grid */}
                          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {filteredProducts.map((p) => (
                              <div
                                key={p.id}
                                className="flex flex-col justify-between rounded-2xl border border-[#133329]/10 bg-white p-4 shadow-sm transition hover:border-[#b9975b]/70"
                              >
                                <div>
                                  <div className="flex items-start gap-3">
                                    <ProductThumbnail
                                      productId={p.id}
                                      zoneId={p.zoneId}
                                      inspectPreset={p.inspectPreset}
                                      imageUrl={p.imageUrl}
                                      alt={p.name}
                                      categoryLabel={p.category}
                                      className="h-20 w-20 shrink-0"
                                    />
                                    <div className="min-w-0 flex-1">
                                      <div className="flex items-center justify-between gap-1">
                                        <span className="truncate text-[10px] font-semibold uppercase tracking-wider text-[#b9975b]">
                                          {p.sku}
                                        </span>
                                        <button
                                          type="button"
                                          title={
                                            p.featured
                                              ? 'Remove Featured badge'
                                              : 'Mark as Featured'
                                          }
                                          onClick={() => handleToggleFeatured(p)}
                                          className={`rounded-full p-1 transition ${
                                            p.featured
                                              ? 'text-[#b9975b]'
                                              : 'text-[#133329]/25 hover:text-[#133329]'
                                          }`}
                                        >
                                          <Star
                                            className="h-3.5 w-3.5"
                                            fill={p.featured ? 'currentColor' : 'none'}
                                          />
                                        </button>
                                      </div>
                                      <h4 className="mt-0.5 truncate font-serif text-lg font-medium text-[#133329]">
                                        {p.name}
                                      </h4>
                                      <p className="text-[11px] text-[#18221e]/60">
                                        {p.category} • {p.priceDisplay}
                                      </p>
                                    </div>
                                  </div>
                                </div>

                                <div className="mt-4 flex items-center justify-between border-t border-[#133329]/10 pt-3">
                                  <div className="flex items-center gap-1.5 text-xs">
                                    <button
                                      type="button"
                                      onClick={() => updateProductStock(p.id, -1)}
                                      className="h-7 w-7 rounded-full border border-[#133329]/20 font-semibold hover:bg-[#133329]/10"
                                    >
                                      -
                                    </button>
                                    <span
                                      className={`min-w-[64px] text-center font-medium ${
                                        p.stock <= 5 ? 'text-red-600' : 'text-[#133329]'
                                      }`}
                                    >
                                      Stock: {p.stock}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => updateProductStock(p.id, 1)}
                                      className="h-7 w-7 rounded-full border border-[#133329]/20 font-semibold hover:bg-[#133329]/10"
                                    >
                                      +
                                    </button>
                                  </div>

                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => handleStartEditProduct(p)}
                                      className="inline-flex items-center gap-1 rounded-full border border-[#133329]/20 px-3 py-1 text-[11px] font-medium text-[#133329] hover:border-[#b9975b]"
                                    >
                                      <Edit3 className="h-3 w-3" />
                                      Edit
                                    </button>
                                    <button
                                      type="button"
                                      aria-label={`Delete ${p.name}`}
                                      onClick={() => {
                                        if (window.confirm(`Delete "${p.name}" from the showroom catalogue?`)) {
                                          deleteProduct(p.id);
                                        }
                                      }}
                                      className="rounded-full border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}

                      {tab === 'orders' && (
                        <motion.div
                          key="tab-orders"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.2 }}
                          className="space-y-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#133329]/10 bg-white p-3.5 shadow-sm">
                            <div className="relative min-w-[200px] flex-1">
                              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#133329]/45" />
                              <input
                                type="text"
                                value={orderSearch}
                                onChange={(e) => setOrderSearch(e.target.value)}
                                placeholder="Search Order ID or client email..."
                                className="w-full rounded-xl border border-[#133329]/12 bg-[#f6f1e9]/60 py-2 pl-9 pr-3 text-xs focus:border-[#b9975b] focus:outline-none"
                              />
                            </div>
                            <select
                              value={orderFilter}
                              onChange={(e) =>
                                setOrderFilter(e.target.value as 'All' | OrderStatus)
                              }
                              className="rounded-xl border border-[#133329]/15 bg-white px-3 py-2 text-xs text-[#133329]"
                            >
                              <option value="All">All Statuses</option>
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </div>

                          {ordersSyncError && (
                            <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                              <strong>Could not load orders from Firestore:</strong> {ordersSyncError}
                            </div>
                          )}

                          {filteredOrders.length === 0 ? (
                            <div className="rounded-2xl border border-[#133329]/10 bg-white p-8 text-center text-xs text-[#18221e]/65">
                              No orders match the current filter.
                            </div>
                          ) : (
                            <div className="space-y-3">
                              {filteredOrders.map((ord) => {
                                const stage = getOrderStageIndex(ord.status);
                                return (
                                  <div
                                    key={ord.id}
                                    className="rounded-2xl border border-[#133329]/10 bg-white p-5 text-xs shadow-sm"
                                  >
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                      <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                          <span className="font-serif text-lg font-semibold text-[#133329]">
                                            {ord.id}
                                          </span>
                                          {ord.paymentProvider && (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-[#133329]/8 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#133329]">
                                              <CreditCard className="h-3 w-3 text-[#b9975b]" />
                                              {ord.paymentProvider}
                                            </span>
                                          )}
                                          {ord.couponCode && (
                                            <span className="rounded-full bg-[#b9975b]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#8c6e37]">
                                              {ord.couponCode}
                                            </span>
                                          )}
                                        </div>
                                        <p className="mt-1 text-[11px] text-[#18221e]/70">
                                          {ord.customerName ? `${ord.customerName} • ` : ''}
                                          {ord.customerEmail} • {ord.createdAt}
                                          {ord.totalValue && ord.totalValue > 0
                                            ? ` • ₹${ord.totalValue.toLocaleString('en-IN')}`
                                            : ''}
                                        </p>
                                        {(ord.customerPhone || ord.deliveryAddress) && (
                                          <p className="mt-1.5 max-w-xl text-[11px] leading-relaxed text-[#18221e]/65">
                                            {ord.customerPhone ? `Phone: ${ord.customerPhone}` : ''}
                                            {ord.deliveryAddress
                                              ? `${ord.customerPhone ? ' • ' : ''}Deliver to: ${ord.deliveryAddress}${ord.deliveryCity ? `, ${ord.deliveryCity}` : ''}${ord.deliveryPincode ? ` - ${ord.deliveryPincode}` : ''}`
                                              : ''}
                                          </p>
                                        )}
                                      </div>

                                      <div className="flex flex-wrap items-center gap-2">
                                        {Array.isArray(ord.items) && ord.items.length > 0 && (
                                          <button
                                            type="button"
                                            onClick={() => downloadOrderBill(ord)}
                                            className="inline-flex items-center gap-1.5 rounded-full border border-[#133329]/20 bg-white px-3 py-1.5 text-[11px] font-semibold text-[#133329] transition hover:border-[#b9975b]"
                                          >
                                            <Download className="h-3.5 w-3.5 text-[#b9975b]" />
                                            Download Bill
                                          </button>
                                        )}
                                        <select
                                          value={ord.status}
                                          onChange={(e) =>
                                            updateOrderStatus(
                                              ord.id,
                                              e.target.value as OrderStatus
                                            )
                                          }
                                          className="rounded-full border border-[#133329]/20 bg-[#f6f1e9] px-3.5 py-1.5 text-[11px] font-semibold text-[#133329]"
                                        >
                                          {ORDER_STATUSES.map((st) => (
                                            <option key={st} value={st}>
                                              {st}
                                            </option>
                                          ))}
                                        </select>
                                      </div>
                                    </div>

                                    {/* Visual Fulfillment Timeline */}
                                    {stage >= 0 && (
                                      <div className="mt-4 grid grid-cols-4 gap-2">
                                        {['Verified', 'Fabrication', 'Dispatched', 'Delivered'].map(
                                          (label, idx) => (
                                            <div key={label} className="space-y-1">
                                              <div
                                                className={`h-1.5 rounded-full ${
                                                  idx <= stage
                                                    ? 'bg-[#133329]'
                                                    : 'bg-[#ebe2d3]'
                                                }`}
                                              />
                                              <p
                                                className={`text-[10px] font-medium ${
                                                  idx <= stage
                                                    ? 'text-[#133329]'
                                                    : 'text-[#18221e]/45'
                                                }`}
                                              >
                                                {label}
                                              </p>
                                            </div>
                                          )
                                        )}
                                      </div>
                                    )}

                                    <div className="mt-3 flex flex-wrap gap-2 border-t border-[#133329]/8 pt-3 text-[11px] text-[#18221e]/75">
                                      {(ord.items || []).map((item, idx) => (
                                        <span
                                          key={`${ord.id}-${idx}`}
                                          className="rounded-lg bg-[#f6f1e9] px-2.5 py-1"
                                        >
                                          {item.quantity}× {item.product.name}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </motion.div>
                      )}

                      {tab === 'enquiries' && (
                        <motion.div
                          key="tab-enquiries"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.2 }}
                          className="space-y-4"
                        >
                          <div className="flex flex-wrap gap-2">
                            {(['All', ...ENQUIRY_STATUSES] as const).map((status) => (
                              <button
                                key={status}
                                type="button"
                                onClick={() => setEnquiryFilter(status)}
                                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                                  enquiryFilter === status
                                    ? 'bg-[#133329] text-[#f6f1e9]'
                                    : 'border border-[#133329]/15 bg-white text-[#133329]/75 hover:border-[#b9975b]'
                                }`}
                              >
                                {status}
                              </button>
                            ))}
                          </div>

                          {filteredEnquiries.length === 0 ? (
                            <div className="rounded-2xl border border-[#133329]/10 bg-white p-8 text-center text-xs text-[#18221e]/65">
                              No quote or swatch box enquiries logged yet.
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                              {filteredEnquiries.map((enq) => {
                                const waUrl = getWhatsAppShareUrl(
                                  `Hello ${enq.name}, regarding your FLORA INTERIORS HUB request (${enq.id}): ${enq.interest}`
                                );
                                return (
                                  <div
                                    key={enq.id}
                                    className="flex flex-col justify-between rounded-2xl border border-[#133329]/10 bg-white p-5 text-xs shadow-sm"
                                  >
                                    <div>
                                      <div className="flex items-start justify-between gap-2">
                                        <div>
                                          <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-serif text-lg font-medium text-[#133329]">
                                              {enq.name}
                                            </span>
                                            <span className="rounded-full bg-[#b9975b]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#8c6e37]">
                                              {enq.type === 'swatch-box'
                                                ? 'Swatch Box'
                                                : enq.clientRole}
                                            </span>
                                          </div>
                                          <p className="text-[11px] text-[#18221e]/60">
                                            {enq.email} • {enq.createdAt}
                                          </p>
                                          {(enq.phone || enq.deliveryAddress) && (
                                            <p className="mt-1 max-w-xl text-[11px] leading-relaxed text-[#18221e]/60">
                                              {enq.phone ? `Phone: ${enq.phone}` : ''}
                                              {enq.deliveryAddress
                                                ? `${enq.phone ? ' • ' : ''}${enq.deliveryAddress}${enq.city ? `, ${enq.city}` : ''}${enq.pincode ? ` - ${enq.pincode}` : ''}`
                                                : ''}
                                            </p>
                                          )}
                                        </div>
                                        <select
                                          value={enq.status}
                                          onChange={(e) =>
                                            updateEnquiryStatus(
                                              enq.id,
                                              e.target.value as EnquiryStatus
                                            )
                                          }
                                          className="rounded-full border border-[#133329]/20 bg-[#f6f1e9] px-3 py-1 text-[11px] font-semibold text-[#133329]"
                                        >
                                          {ENQUIRY_STATUSES.map((st) => (
                                            <option key={st} value={st}>
                                              {st}
                                            </option>
                                          ))}
                                        </select>
                                      </div>

                                      <div className="mt-3 font-medium text-[#133329]">
                                        {enq.interest}
                                      </div>
                                      {enq.notes && (
                                        <p className="mt-1.5 rounded-xl bg-[#f6f1e9]/70 p-3 text-[11px] leading-relaxed text-[#18221e]/80">
                                          {enq.notes}
                                        </p>
                                      )}
                                      {enq.swatches && enq.swatches.length > 0 && (
                                        <div className="mt-2 flex flex-wrap gap-1.5">
                                          {enq.swatches.map((s) => (
                                            <span
                                              key={s}
                                              className="rounded-full border border-[#133329]/12 px-2 py-0.5 text-[10px] text-[#133329]"
                                            >
                                              {s}
                                            </span>
                                          ))}
                                        </div>
                                      )}
                                    </div>

                                    <div className="mt-4 flex flex-wrap gap-2 border-t border-[#133329]/10 pt-3">
                                      <a
                                        href={`mailto:${enq.email}?subject=${encodeURIComponent(
                                          `FLORA INTERIORS HUB Quote (${enq.id})`
                                        )}`}
                                        className="inline-flex items-center gap-1.5 rounded-full border border-[#133329]/20 px-3.5 py-1.5 text-[11px] font-medium text-[#133329] hover:border-[#b9975b]"
                                      >
                                        <Mail className="h-3.5 w-3.5" />
                                        Email Client
                                      </a>
                                      {waUrl && (
                                        <a
                                          href={waUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-1.5 rounded-full bg-[#133329] px-3.5 py-1.5 text-[11px] font-medium text-[#f6f1e9]"
                                        >
                                          <ExternalLink className="h-3.5 w-3.5 text-[#d4b475]" />
                                          Reply on WhatsApp
                                        </a>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </motion.div>
                      )}

                      {tab === 'banners' && (
                        <motion.div
                          key="tab-banners"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.2 }}
                          className="space-y-8"
                        >
                          {/* Banners */}
                          <div className="space-y-3">
                            <h4 className="flex items-center gap-2 font-serif text-xl font-medium text-[#133329]">
                              <Layers className="h-4 w-4 text-[#b9975b]" />
                              Showroom Promotional Banners
                            </h4>
                            <form
                              onSubmit={async (e) => {
                                e.preventDefault();
                                if (!newBannerTitle.trim()) return;
                                await upsertBanner({
                                  id: `banner-${Date.now()}`,
                                  title: newBannerTitle.trim(),
                                  subtitle:
                                    newBannerSubtitle.trim() ||
                                    'Showroom bespoke surfaces & lighting.',
                                  active: true,
                                });
                                setNewBannerTitle('');
                                setNewBannerSubtitle('');
                              }}
                              className="flex flex-wrap gap-2 rounded-2xl border border-[#133329]/10 bg-white p-4 shadow-sm"
                            >
                              <input
                                type="text"
                                required
                                placeholder="New Banner Headline..."
                                value={newBannerTitle}
                                onChange={(e) => setNewBannerTitle(e.target.value)}
                                className="min-w-[180px] flex-1 rounded-xl border border-[#133329]/15 px-3 py-2 text-xs"
                              />
                              <input
                                type="text"
                                placeholder="Banner Subtitle..."
                                value={newBannerSubtitle}
                                onChange={(e) => setNewBannerSubtitle(e.target.value)}
                                className="min-w-[200px] flex-1 rounded-xl border border-[#133329]/15 px-3 py-2 text-xs"
                              />
                              <button
                                type="submit"
                                className="rounded-full bg-[#133329] px-5 py-2 text-xs font-medium text-[#f6f1e9] hover:bg-[#1e4a3b]"
                              >
                                Add Banner
                              </button>
                            </form>

                            <div className="space-y-2.5">
                              {banners.map((b) => (
                                <div
                                  key={b.id}
                                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#133329]/10 bg-white p-4 text-xs shadow-sm"
                                >
                                  <div>
                                    <div className="font-semibold text-[#133329]">
                                      {b.title}
                                    </div>
                                    <div className="text-[11px] text-[#18221e]/65">
                                      {b.subtitle}
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => toggleBannerActive(b.id)}
                                      className={`rounded-full px-3.5 py-1 text-[11px] font-medium ${
                                        b.active
                                          ? 'bg-[#133329] text-white'
                                          : 'border border-[#133329]/20 text-[#133329]'
                                      }`}
                                    >
                                      {b.active ? 'Active' : 'Disabled'}
                                    </button>
                                    <button
                                      type="button"
                                      aria-label={`Delete banner ${b.title}`}
                                      onClick={() => {
                                        if (window.confirm(`Delete banner "${b.title}"?`)) {
                                          deleteBanner(b.id);
                                        }
                                      }}
                                      className="rounded-full border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Coupons */}
                          <div className="space-y-3">
                            <h4 className="flex items-center gap-2 font-serif text-xl font-medium text-[#133329]">
                              <Tag className="h-4 w-4 text-[#b9975b]" />
                              Checkout Coupon Codes ({coupons.length})
                            </h4>
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                if (!newCouponCode.trim()) return;
                                addCoupon({
                                  code: newCouponCode,
                                  discountPercent: newCouponPercent,
                                  label:
                                    newCouponLabel ||
                                    `${newCouponPercent}% Showroom Privilege`,
                                });
                                setNewCouponCode('');
                                setNewCouponLabel('');
                              }}
                              className="flex flex-wrap gap-2 rounded-2xl border border-[#133329]/10 bg-white p-4 shadow-sm"
                            >
                              <input
                                type="text"
                                required
                                placeholder="CODE (e.g. TRADE20)"
                                value={newCouponCode}
                                onChange={(e) => setNewCouponCode(e.target.value)}
                                className="w-40 rounded-xl border border-[#133329]/15 px-3 py-2 text-xs uppercase"
                              />
                              <input
                                type="number"
                                min={1}
                                max={90}
                                value={newCouponPercent}
                                onChange={(e) =>
                                  setNewCouponPercent(Number(e.target.value) || 10)
                                }
                                className="w-24 rounded-xl border border-[#133329]/15 px-3 py-2 text-xs"
                              />
                              <input
                                type="text"
                                placeholder="Privilege label..."
                                value={newCouponLabel}
                                onChange={(e) => setNewCouponLabel(e.target.value)}
                                className="min-w-[180px] flex-1 rounded-xl border border-[#133329]/15 px-3 py-2 text-xs"
                              />
                              <button
                                type="submit"
                                className="rounded-full bg-[#133329] px-5 py-2 text-xs font-medium text-[#f6f1e9]"
                              >
                                Save Coupon
                              </button>
                            </form>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                              {coupons.map((c) => (
                                <div
                                  key={c.code}
                                  className="flex items-center justify-between rounded-2xl border border-[#133329]/10 bg-white p-4 text-xs shadow-sm"
                                >
                                  <div>
                                    <span className="rounded-full bg-[#133329] px-2.5 py-0.5 text-[11px] font-semibold tracking-wider text-[#d4b475]">
                                      {c.code}
                                    </span>
                                    <div className="mt-1.5 font-medium text-[#133329]">
                                      {c.discountPercent}% OFF
                                    </div>
                                    <div className="text-[11px] text-[#18221e]/60">
                                      {c.label}
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    aria-label={`Delete coupon ${c.code}`}
                                    onClick={() => {
                                      if (window.confirm(`Delete coupon "${c.code}"?`)) {
                                        deleteCoupon(c.code);
                                      }
                                    }}
                                    className="rounded-full border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {(tab === 'theme' || tab === 'brands' || tab === 'content') && (
                        <motion.div
                          key={`tab-${tab}`}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.2 }}
                        >
                          <AdminCmsManager
                            mode={tab}
                            categoriesList={CATEGORY_OPTIONS}
                          />
                        </motion.div>
                      )}

                      {tab === 'settings' && (
                        <motion.div
                          key="tab-settings"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.2 }}
                          className="space-y-5"
                        >
                          <div className="rounded-2xl border border-[#133329]/10 bg-white p-6 shadow-sm">
                            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#b9975b]">
                              <Database className="h-3.5 w-3.5" />
                              Integration Diagnostics
                            </div>
                            <h4 className="mt-1 font-serif text-2xl font-medium text-[#133329]">
                              Connected Backend Services
                            </h4>

                            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                              {[
                                {
                                  name: 'Firebase Auth & Config',
                                  ready: Boolean(isFirebaseConfigured && auth),
                                  detail: isFirebaseConfigured
                                    ? 'Google & Email/Password ready'
                                    : 'Missing VITE_FIREBASE_* keys',
                                },
                                {
                                  name: 'Cloud Firestore Database',
                                  ready: Boolean(db),
                                  detail: firestoreSynced
                                    ? 'Live catalog & user sync active'
                                    : 'Initialized — push catalog from Overview',
                                },
                                {
                                  name: 'Firebase Storage (Shop Photos)',
                                  ready: Boolean(storage),
                                  detail: storage
                                    ? 'Image uploads enabled under /showroom-uploads'
                                    : 'Storage unavailable',
                                },
                                {
                                  name: 'Owner Admin Allowlist (VITE_ADMIN_EMAILS)',
                                  ready: configuredAllowlist.length > 0,
                                  detail:
                                    configuredAllowlist.length > 0
                                      ? `${configuredAllowlist.length} owner email(s) locked`
                                      : 'Open to signed-in users in dev mode',
                                },
                                {
                                  name: 'WhatsApp Trade Desk (VITE_WHATSAPP_NUMBER)',
                                  ready: Boolean(getWhatsAppShareUrl('')),
                                  detail: getWhatsAppShareUrl('')
                                    ? 'Direct wa.me chat active'
                                    : 'Set VITE_WHATSAPP_NUMBER in .env',
                                },
                                {
                                  name: 'Razorpay Checkout (VITE_RAZORPAY_KEY_ID)',
                                  ready: Boolean(import.meta.env.VITE_RAZORPAY_KEY_ID),
                                  detail: import.meta.env.VITE_RAZORPAY_KEY_ID
                                    ? import.meta.env.VITE_RAZORPAY_KEY_ID.startsWith('rzp_test_')
                                      ? 'Razorpay test gateway configured'
                                      : 'Razorpay live gateway configured'
                                    : 'Cash on Delivery active; live keys pending',
                                },
                              ].map((svc) => (
                                <div
                                  key={svc.name}
                                  className="flex items-start justify-between gap-3 rounded-xl border border-[#133329]/10 bg-[#f6f1e9]/60 p-4 text-xs"
                                >
                                  <div>
                                    <p className="font-semibold text-[#133329]">
                                      {svc.name}
                                    </p>
                                    <p className="mt-1 text-[11px] text-[#18221e]/65">
                                      {svc.detail}
                                    </p>
                                  </div>
                                  <span
                                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                                      svc.ready
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-[#b9975b]/20 text-[#8c6e37]'
                                    }`}
                                  >
                                    {svc.ready ? 'Ready' : 'Optional / Setup'}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </>
            )}

            {/* Add / Edit Product Slide-Over Drawer inside Admin Studio */}
            <AnimatePresence>
              {showProductForm && (
                <motion.div
                  key="product-drawer-backdrop"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setShowProductForm(false)}
                  className="absolute inset-0 z-30 flex justify-end bg-black/40 backdrop-blur-sm"
                >
                  <motion.form
                    key="product-drawer"
                    onClick={(e) => e.stopPropagation()}
                    onSubmit={handleSaveProduct}
                    initial={prefersReducedMotion ? { opacity: 0 } : { x: 420 }}
                    animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { x: 420 }}
                    transition={{ type: 'spring', stiffness: 340, damping: 32 }}
                    className="flex h-full w-full max-w-lg flex-col border-l border-[#133329]/15 bg-[#f6f1e9] shadow-2xl"
                  >
                    <div className="flex items-center justify-between border-b border-[#133329]/10 bg-[#133329] px-6 py-4 text-white">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.2em] text-[#d4b475]">
                          Catalog Studio
                        </p>
                        <h4 className="font-serif text-xl font-medium">
                          {productForm.id ? 'Edit Product' : 'Add Showroom Product'}
                        </h4>
                      </div>
                      <button
                        type="button"
                        aria-label="Close product editor"
                        onClick={() => setShowProductForm(false)}
                        className="rounded-full p-1.5 text-white/80 hover:bg-white/10"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </div>

                    <div className="flex-1 space-y-3.5 overflow-y-auto p-6 text-xs">
                      {/* Image Uploader */}
                      <div className="rounded-2xl border border-dashed border-[#133329]/25 bg-white p-4">
                        <div className="flex items-center gap-4">
                          {productForm.imageUrl ? (
                            <img
                              src={productForm.imageUrl}
                              alt="Product preview"
                              className="h-20 w-20 rounded-xl border border-[#133329]/15 object-cover"
                            />
                          ) : (
                            <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-[#f6f1e9] text-[#b9975b]">
                              <ImagePlus className="h-6 w-6" />
                            </div>
                          )}
                          <div className="min-w-0 flex-1 space-y-2">
                            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#133329] px-4 py-2 text-[11px] font-medium text-[#f6f1e9] hover:bg-[#1e4a3b]">
                              <ImagePlus className="h-3.5 w-3.5 text-[#d4b475]" />
                              Upload Shop Photo
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageFileSelect}
                                className="hidden"
                              />
                            </label>
                            {uploadProgress !== null && (
                              <div className="text-[11px] font-semibold text-[#133329]">
                                Uploading to Firebase Storage: {uploadProgress}%
                              </div>
                            )}
                            <input
                              type="url"
                              placeholder="Or paste external image URL..."
                              value={productForm.imageUrl}
                              onChange={(e) =>
                                setProductForm({
                                  ...productForm,
                                  imageUrl: e.target.value,
                                })
                              }
                              className="w-full rounded-lg border border-[#133329]/15 px-3 py-1.5 text-[11px]"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-[#133329]/65">
                            Product Name *
                          </label>
                          <input
                            required
                            type="text"
                            placeholder="e.g. Crystal Spiral Chandelier"
                            value={productForm.name}
                            onChange={(e) =>
                              setProductForm({ ...productForm, name: e.target.value })
                            }
                            className="w-full rounded-xl border border-[#133329]/15 bg-white px-3 py-2"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-[#133329]/65">
                            SKU
                          </label>
                          <input
                            type="text"
                            value={productForm.sku}
                            onChange={(e) =>
                              setProductForm({ ...productForm, sku: e.target.value })
                            }
                            className="w-full rounded-xl border border-[#133329]/15 bg-white px-3 py-2"
                          />
                        </div>
                      </div>

                        <div>
                          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-[#133329]/65">
                            Partner Brand (Optional)
                          </label>
                          <select
                            value={productForm.brand}
                            onChange={(e) =>
                              setProductForm({ ...productForm, brand: e.target.value })
                            }
                            className="w-full rounded-xl border border-[#133329]/15 bg-white px-3 py-2"
                          >
                            <option value="">Flora House / Unbranded</option>
                            {siteCmsBrands.map((b) => (
                              <option key={b.id} value={b.name}>
                                {b.name} ({b.specialty})
                              </option>
                            ))}
                          </select>
                        </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-[#133329]/65">
                            Category
                          </label>
                          <select
                            value={productForm.category}
                            onChange={(e) =>
                              setProductForm({
                                ...productForm,
                                category: e.target.value as ProductCategory,
                              })
                            }
                            className="w-full rounded-xl border border-[#133329]/15 bg-white px-3 py-2"
                          >
                            {CATEGORY_OPTIONS.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-[#133329]/65">
                            Showroom Zone
                          </label>
                          <select
                            value={productForm.zoneId}
                            onChange={(e) =>
                              setProductForm({
                                ...productForm,
                                zoneId: e.target.value as ZoneId,
                              })
                            }
                            className="w-full rounded-xl border border-[#133329]/15 bg-white px-3 py-2"
                          >
                            {ZONE_OPTIONS.map((z) => (
                              <option key={z.id} value={z.id}>
                                {z.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div>
                          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-[#133329]/65">
                            Price (Numeric INR)
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={productForm.pricePlaceholderValue || ''}
                            onChange={(e) =>
                              setProductForm({
                                ...productForm,
                                pricePlaceholderValue: Number(e.target.value) || 0,
                              })
                            }
                            className="w-full rounded-xl border border-[#133329]/15 bg-white px-3 py-2"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-[#133329]/65">
                            Display Label
                          </label>
                          <input
                            type="text"
                            placeholder="₹24,500"
                            value={productForm.priceDisplay}
                            onChange={(e) =>
                              setProductForm({
                                ...productForm,
                                priceDisplay: e.target.value,
                              })
                            }
                            className="w-full rounded-xl border border-[#133329]/15 bg-white px-3 py-2"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-[#133329]/65">
                            Stock Qty
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={productForm.stock}
                            onChange={(e) =>
                              setProductForm({
                                ...productForm,
                                stock: Number(e.target.value) || 0,
                              })
                            }
                            className="w-full rounded-xl border border-[#133329]/15 bg-white px-3 py-2"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <input
                          type="text"
                          placeholder="Material (e.g. Brushed Brass)"
                          value={productForm.material}
                          onChange={(e) =>
                            setProductForm({ ...productForm, material: e.target.value })
                          }
                          className="rounded-xl border border-[#133329]/15 bg-white px-3 py-2"
                        />
                        <input
                          type="text"
                          placeholder="Dimensions (e.g. 0.9m × 0.9m)"
                          value={productForm.dimensions}
                          onChange={(e) =>
                            setProductForm({
                              ...productForm,
                              dimensions: e.target.value,
                            })
                          }
                          className="rounded-xl border border-[#133329]/15 bg-white px-3 py-2"
                        />
                      </div>

                      <textarea
                        rows={3}
                        placeholder="Luxury product description..."
                        value={productForm.description}
                        onChange={(e) =>
                          setProductForm({
                            ...productForm,
                            description: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-[#133329]/15 bg-white px-3 py-2"
                      />

                      <div className="flex flex-wrap gap-4 pt-1">
                        <label className="flex items-center gap-2 text-xs font-medium text-[#133329]">
                          <input
                            type="checkbox"
                            checked={productForm.featured}
                            onChange={(e) =>
                              setProductForm({
                                ...productForm,
                                featured: e.target.checked,
                              })
                            }
                            className="accent-[#133329]"
                          />
                          Featured on Home Showcase
                        </label>
                        <label className="flex items-center gap-2 text-xs font-medium text-[#133329]">
                          <input
                            type="checkbox"
                            checked={productForm.bestSeller}
                            onChange={(e) =>
                              setProductForm({
                                ...productForm,
                                bestSeller: e.target.checked,
                              })
                            }
                            className="accent-[#133329]"
                          />
                          Best Seller Badge
                        </label>
                      </div>

                      {productSaveError && (
                        <p className="rounded-xl bg-red-50 px-3 py-2 text-red-700">
                          {productSaveError}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-end gap-3 border-t border-[#133329]/10 bg-white px-6 py-4">
                      <button
                        type="button"
                        onClick={() => setShowProductForm(false)}
                        className="rounded-full border border-[#133329]/20 px-4 py-2 text-xs font-medium text-[#133329]"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSavingProduct || uploadProgress !== null}
                        className="rounded-full bg-[#133329] px-6 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#f6f1e9] hover:bg-[#1e4a3b] disabled:opacity-60"
                      >
                        {isSavingProduct ? 'Saving...' : 'Save to Catalog'}
                      </button>
                    </div>
                  </motion.form>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {showExcelImporter && (
                <ExcelProductImporter
                  categoriesList={CATEGORY_OPTIONS}
                  onClose={() => setShowExcelImporter(false)}
                />
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
