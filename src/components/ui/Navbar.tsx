import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Download,
  GitCompareArrows,
  Heart,
  Menu,
  Minus,
  Package,
  Plus,
  Search,
  Shield,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { showroomConfig, type ProductCategory } from '../../config/showroomConfig';
import { useShowroomStore, type OrderRecord } from '../../store/useShowroomStore';
import { downloadOrderBill } from '../../utils/orderBillPdf';
import { filterOrdersForUser } from '../../utils/orderFilters';
import { ProductThumbnail } from './ProductThumbnail';

interface MegaMenuGroup {
  title: string;
  category: ProductCategory;
  items: Array<{ label: string; category?: ProductCategory }>;
}

const MEGA_MENU_COLUMNS: MegaMenuGroup[][] = [
  [
    {
      title: 'SANITARYWARE',
      category: 'Sanitaryware',
      items: [
        { label: 'Water Closets (Rimless)' },
        { label: 'Table-Top Wash Basins' },
        { label: 'Vanity & Pedestal Sets' },
        { label: 'Urinals & Bidets' },
      ],
    },
    {
      title: 'BATH FITTINGS',
      category: 'Bath Fittings',
      items: [
        { label: 'Rain & Thermostatic Showers' },
        { label: 'Single-Lever Basin Mixers' },
        { label: 'Jaquar & Cera Brassware' },
        { label: 'Bathroom Accessories & Shelves' },
      ],
    },
    {
      title: 'MATTRESS',
      category: 'Mattress',
      items: [
        { label: 'Orthopedic Spring Mattress' },
        { label: 'Memory Foam Luxury' },
        { label: 'Natural Latex Mattress' },
      ],
    },
  ],
  [
    {
      title: 'MODULAR KITCHEN',
      category: 'Modular Kitchen',
      items: [
        { label: 'L-Shaped & Island Kitchens' },
        { label: 'Hafele & Hettich Tandem Systems' },
        { label: 'Stainless Steel & Quartz Sinks' },
        { label: 'Tall Pantry & Corner Units' },
      ],
    },
    {
      title: 'FANCY HARDWARE',
      category: 'Fancy Hardware',
      items: [
        { label: 'Cabinet & Wardrobe Handles' },
        { label: 'Concealed & Brass Hinges' },
        { label: 'Main Door & Rose Mortise Handles' },
        { label: 'Profile Handles & Luxury Knobs' },
      ],
    },
  ],
  [
    {
      title: 'FANCY LIGHTS',
      category: 'Fancy Lights',
      items: [
        { label: 'Crystal Leaf Chandeliers' },
        { label: 'Tiered & Ring Hanging Lights' },
        { label: 'Brass & Feather Wall Sconces' },
        { label: 'COB Spot & Cove LED Panels' },
      ],
    },
    {
      title: 'CURTAINS',
      category: 'Curtains',
      items: [
        { label: 'Belgian Sheers & Drapery' },
        { label: 'Jacquard Blackout Curtains' },
        { label: 'Motorized Tracks & Rods' },
      ],
    },
    {
      title: 'PILLOWS',
      category: 'Pillows',
      items: [
        { label: 'Cloud Microfiber Pillows' },
        { label: 'Orthopedic Neck Support' },
        { label: 'Velvet Accent Cushions' },
      ],
    },
  ],
  [
    {
      title: 'VENEER',
      category: 'Veneer',
      items: [
        { label: 'Smoked Walnut Fluted Sheets' },
        { label: 'Burma Teak Natural Veneer' },
        { label: 'Dyed Charcoal Burl Sheets' },
      ],
    },
    {
      title: 'LAMINATE',
      category: 'Laminate',
      items: [
        { label: 'Greenlam 1mm Suede Matte' },
        { label: 'Fluted & Metallic HPL' },
        { label: 'Zero-Fingerprint High Gloss' },
      ],
    },
    {
      title: 'PLYWOOD',
      category: 'Plywood',
      items: [
        { label: 'IS:710 BWP Marine Plywood' },
        { label: 'Calibrated Gurjan BWR' },
        { label: 'Commercial & Blockboard' },
      ],
    },
  ],
];

interface NavbarProps {
  onJumpToProgress: (progress: number) => void;
}

export function Navbar({ onJumpToProgress }: NavbarProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [productsMenuOpen, setProductsMenuOpen] = useState(false);
  const [zonesMenuOpen, setZonesMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileProductsExpanded, setMobileProductsExpanded] = useState(true);
  const productsCloseTimerRef = useRef<number | null>(null);
  const zonesCloseTimerRef = useRef<number | null>(null);
  const [cartTab, setCartTab] = useState<'bag' | 'orders'>('bag');
  const [lastOrderId, setLastOrderId] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<OrderRecord | null>(null);
  const [flyingItem, setFlyingItem] = useState<{
    key: number;
    left: number;
    top: number;
    deltaX: number;
    deltaY: number;
    imageUrl?: string;
  } | null>(null);

  const activeZoneId = useShowroomStore((s) => s.activeZoneId);
  const products = useShowroomStore((s) => s.products);
  const cart = useShowroomStore((s) => s.cart);
  const wishlistIds = useShowroomStore((s) => s.wishlistIds);
  const compareIds = useShowroomStore((s) => s.compareIds);
  const orders = useShowroomStore((s) => s.orders);
  const coupons = useShowroomStore((s) => s.coupons);
  const appliedCoupon = useShowroomStore((s) => s.appliedCoupon);
  const userProfile = useShowroomStore((s) => s.userProfile);
  const isAdminAuthorized = useShowroomStore((s) => s.isAdminAuthorized);
  const isCartOpen = useShowroomStore((s) => s.isCartOpen);
  const isOrdersOpen = useShowroomStore((s) => s.isOrdersOpen);
  const isWishlistOpen = useShowroomStore((s) => s.isWishlistOpen);
  const isCompareOpen = useShowroomStore((s) => s.isCompareOpen);
  const searchQuery = useShowroomStore((s) => s.searchQuery);
  const brandInfo = useShowroomStore((s) => s.siteCms.brandInfo);

  const setCartOpen = useShowroomStore((s) => s.setCartOpen);
  const setCheckoutOpen = useShowroomStore((s) => s.setCheckoutOpen);
  const setOrdersOpen = useShowroomStore((s) => s.setOrdersOpen);
  const setWishlistOpen = useShowroomStore((s) => s.setWishlistOpen);
  const setCompareOpen = useShowroomStore((s) => s.setCompareOpen);
  const setActiveExperienceModal = useShowroomStore((s) => s.setActiveExperienceModal);
  const openAuthModal = useShowroomStore((s) => s.openAuthModal);
  const setAdminOpen = useShowroomStore((s) => s.setAdminOpen);
  const setCatalogueCategory = useShowroomStore((s) => s.setCatalogueCategory);
  const catalogueCategory = useShowroomStore((s) => s.catalogueCategory);
  const setSearchQuery = useShowroomStore((s) => s.setSearchQuery);
  const setSelectedProduct = useShowroomStore((s) => s.setSelectedProduct);
  const updateCartQuantity = useShowroomStore((s) => s.updateCartQuantity);
  const removeFromCart = useShowroomStore((s) => s.removeFromCart);
  const toggleWishlist = useShowroomStore((s) => s.toggleWishlist);

  useEffect(() => {
    const handleOrderCompleted = (event: Event) => {
      const order = (event as CustomEvent<OrderRecord>).detail;
      if (!order) return;
      setLastOrderId(order.id);
      setCompletedOrder(order);
      setCartTab('orders');
    };
    window.addEventListener('flora:order-completed', handleOrderCompleted);
    return () => window.removeEventListener('flora:order-completed', handleOrderCompleted);
  }, []);

  useEffect(() => {
    const handleFlyToBag = (event: Event) => {
      const detail = (event as CustomEvent<{
        rect: { left: number; top: number; width: number; height: number };
        imageUrl?: string;
      }>).detail;
      if (!detail) return;

      const bagButton = document.getElementById('navbar-shopping-bag');
      const targetRect = bagButton?.getBoundingClientRect();
      if (!targetRect) return;

      setFlyingItem({
        key: Date.now(),
        left: detail.rect.left + detail.rect.width / 2 - 32,
        top: detail.rect.top + detail.rect.height / 2 - 32,
        deltaX: targetRect.left + targetRect.width / 2 - (detail.rect.left + detail.rect.width / 2),
        deltaY: targetRect.top + targetRect.height / 2 - (detail.rect.top + detail.rect.height / 2),
        imageUrl: detail.imageUrl,
      });
      window.setTimeout(() => setFlyingItem(null), 1300);
    };

    window.addEventListener('flora:fly-to-bag', handleFlyToBag);
    return () => window.removeEventListener('flora:fly-to-bag', handleFlyToBag);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (searchOpen) setSearchOpen(false);
        if (productsMenuOpen) setProductsMenuOpen(false);
        if (zonesMenuOpen) setZonesMenuOpen(false);
        if (mobileMenuOpen) setMobileMenuOpen(false);
        if (isCartOpen) setCartOpen(false);
        if (isWishlistOpen) setWishlistOpen(false);
        if (isCompareOpen) setCompareOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    searchOpen,
    productsMenuOpen,
    zonesMenuOpen,
    mobileMenuOpen,
    isCartOpen,
    isWishlistOpen,
    isCompareOpen,
    setCartOpen,
    setWishlistOpen,
    setCompareOpen,
  ]);

  useEffect(() => {
    return () => {
      if (productsCloseTimerRef.current) window.clearTimeout(productsCloseTimerRef.current);
      if (zonesCloseTimerRef.current) window.clearTimeout(zonesCloseTimerRef.current);
    };
  }, []);

  const subtotalValue = useMemo(
    () =>
      cart.reduce(
        (sum, entry) => sum + (entry.product.pricePlaceholderValue || 0) * entry.quantity,
        0
      ),
    [cart]
  );

  const discountValue = useMemo(() => {
    if (!appliedCoupon || subtotalValue <= 0) return 0;
    const match = coupons.find((c) => c.code === appliedCoupon);
    return match ? Math.round((subtotalValue * match.discountPercent) / 100) : 0;
  }, [appliedCoupon, coupons, subtotalValue]);

  const totalPayable = Math.max(0, subtotalValue - discountValue);

  const totalCartItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.material.toLowerCase().includes(q)
    );
  }, [products, searchQuery]);

  const wishlistProducts = useMemo(
    () => products.filter((p) => wishlistIds.includes(p.id)),
    [products, wishlistIds]
  );

  const myOrders = useMemo(
    () => filterOrdersForUser(orders, userProfile),
    [orders, userProfile]
  );

  const jumpToShop = (targetId = 'ecommerce-catalogue') => {
    const el = document.getElementById(targetId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openProductsMenu = () => {
    if (productsCloseTimerRef.current) {
      window.clearTimeout(productsCloseTimerRef.current);
      productsCloseTimerRef.current = null;
    }
    setZonesMenuOpen(false);
    setProductsMenuOpen(true);
  };

  const scheduleCloseProductsMenu = () => {
    if (productsCloseTimerRef.current) window.clearTimeout(productsCloseTimerRef.current);
    productsCloseTimerRef.current = window.setTimeout(() => {
      setProductsMenuOpen(false);
    }, 140);
  };

  const openZonesMenu = () => {
    if (zonesCloseTimerRef.current) {
      window.clearTimeout(zonesCloseTimerRef.current);
      zonesCloseTimerRef.current = null;
    }
    setProductsMenuOpen(false);
    setZonesMenuOpen(true);
  };

  const scheduleCloseZonesMenu = () => {
    if (zonesCloseTimerRef.current) window.clearTimeout(zonesCloseTimerRef.current);
    zonesCloseTimerRef.current = window.setTimeout(() => {
      setZonesMenuOpen(false);
    }, 140);
  };

  const handleSelectMegaCategory = (category: 'All' | ProductCategory) => {
    setCatalogueCategory(category);
    setProductsMenuOpen(false);
    setMobileMenuOpen(false);
    setSearchOpen(false);
    window.setTimeout(() => {
      jumpToShop('catalogue-index');
    }, 40);
  };

  return (
    <>
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="glass-alabaster fixed inset-x-0 top-0 z-40 border-b border-[#133329]/10 shadow-[0_4px_24px_-12px_rgba(19,51,41,0.16)] pt-[env(safe-area-inset-top)]"
      >
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-2.5 sm:h-16 sm:px-6">
          {/* Mobile Menu Trigger + Brand Logo */}
          <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2.5 lg:flex-initial">
            <button
              type="button"
              aria-label="Open Navigation Menu"
              onClick={() => {
                setSearchOpen(false);
                setMobileMenuOpen((prev) => !prev);
              }}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#133329]/15 bg-white/80 text-[#133329] transition hover:border-[#b9975b] sm:h-9 sm:w-9 lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setProductsMenuOpen(false);
                setZonesMenuOpen(false);
                onJumpToProgress(0);
              }}
              className="group flex min-w-0 flex-1 items-center gap-1.5 text-left focus:outline-none sm:flex-initial sm:gap-2.5"
            >
              <span className="flora-sheen-card flex h-8 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#b9975b]/45 bg-[#FEF8EC] p-0.5 shadow-sm transition group-hover:border-[#d4b475] sm:h-10 sm:w-11 sm:rounded-xl">
                <img
                  src="/flora-logo.jpg"
                  alt="Flora Interiors Hub"
                  className="h-full w-full object-contain"
                />
              </span>
              <div className="min-w-0 flex-1 overflow-hidden">
                <motion.div
                  initial={{ clipPath: 'inset(0 100% 0 0)' }}
                  animate={{ clipPath: 'inset(0 0% 0 0)' }}
                  transition={{ duration: 0.85, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                  className="font-serif text-[#133329]"
                >
                  <span className="block sm:hidden">
                    <span className="block truncate text-[12px] font-semibold leading-none tracking-[0.12em]">
                      FLORA
                    </span>
                    <span className="mt-0.5 block truncate text-[7.5px] font-semibold leading-none tracking-[0.14em] text-[#b9975b]">
                      INTERIORS HUB
                    </span>
                  </span>
                  <span className="hidden truncate text-base font-semibold leading-tight tracking-[0.13em] sm:block xl:text-lg">
                    {brandInfo.name}
                  </span>
                </motion.div>
                <div className="hidden text-[9px] uppercase tracking-[0.22em] text-[#b9975b] sm:block">
                  {brandInfo.subtitle}
                </div>
              </div>
            </button>
          </div>

          {/* Primary Boutique Navigation Links + Products Mega-Menu */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-3.5 lg:flex xl:gap-5"
          >
            <button
              type="button"
              onClick={() => {
                setProductsMenuOpen(false);
                setZonesMenuOpen(false);
                onJumpToProgress(0);
              }}
              className="py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#133329]/85 transition hover:text-[#b9975b]"
            >
              Home
            </button>

            <div
              className="relative"
              onMouseEnter={openZonesMenu}
              onMouseLeave={scheduleCloseZonesMenu}
            >
              <button
                type="button"
                aria-expanded={zonesMenuOpen}
                onClick={() => setZonesMenuOpen((prev) => !prev)}
                className={`flex items-center gap-1 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] transition ${
                  zonesMenuOpen ? 'text-[#b9975b]' : 'text-[#133329]/85 hover:text-[#b9975b]'
                }`}
              >
                <span>Showroom</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    zonesMenuOpen ? 'rotate-180 text-[#b9975b]' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {zonesMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute left-0 top-full mt-2 w-72 rounded-xl border border-[#133329]/12 bg-white p-3 shadow-[0_20px_50px_-12px_rgba(19,51,41,0.22)]"
                  >
                    <div className="mb-2 border-b border-[#133329]/10 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9b7a3d]">
                      3D Walkthrough Zones
                    </div>
                    <div className="space-y-1">
                      {showroomConfig.zones.map((zone) => {
                        const isActive = activeZoneId === zone.id;
                        return (
                          <button
                            key={zone.id}
                            type="button"
                            onClick={() => {
                              setZonesMenuOpen(false);
                              onJumpToProgress(zone.focusProgress);
                            }}
                            className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition ${
                              isActive
                                ? 'bg-[#133329] font-medium text-[#f6f1e9]'
                                : 'text-[#133329]/85 hover:bg-[#f6f1e9] hover:text-[#133329]'
                            }`}
                          >
                            <span>
                              <span
                                className={`mr-2 font-mono text-[10px] ${
                                  isActive ? 'text-[#d4b475]' : 'text-[#b9975b]'
                                }`}
                              >
                                {zone.indexLabel}
                              </span>
                              {zone.title}
                            </span>
                            <ArrowRight className="h-3 w-3 opacity-50" />
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div
              className="relative"
              onMouseEnter={openProductsMenu}
              onMouseLeave={scheduleCloseProductsMenu}
            >
              <button
                type="button"
                aria-expanded={productsMenuOpen}
                onClick={() => setProductsMenuOpen((prev) => !prev)}
                className={`flex items-center gap-1 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] transition ${
                  productsMenuOpen
                    ? 'text-[#b9975b]'
                    : 'text-[#133329] hover:text-[#b9975b]'
                }`}
              >
                <span>Products</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    productsMenuOpen ? 'rotate-180 text-[#b9975b]' : ''
                  }`}
                />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setProductsMenuOpen(false);
                setZonesMenuOpen(false);
                setActiveExperienceModal('makeover');
              }}
              className="hidden py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#133329]/85 transition hover:text-[#b9975b] xl:block"
            >
              Makeover
            </button>

            <button
              type="button"
              onClick={() => {
                setProductsMenuOpen(false);
                setZonesMenuOpen(false);
                setActiveExperienceModal('bouquet');
              }}
              className="hidden py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#133329]/85 transition hover:text-[#b9975b] xl:block"
            >
              Bouquet Deal
            </button>

            <button
              type="button"
              onClick={() => {
                setProductsMenuOpen(false);
                setZonesMenuOpen(false);
                setActiveExperienceModal('associates');
              }}
              className="py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#133329]/85 transition hover:text-[#b9975b]"
            >
              Associates
            </button>

            <button
              type="button"
              onClick={() => {
                setProductsMenuOpen(false);
                setZonesMenuOpen(false);
                jumpToShop('curated-partners');
              }}
              className="py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#133329]/85 transition hover:text-[#b9975b]"
            >
              Brands
            </button>

            <button
              type="button"
              onClick={() => {
                setProductsMenuOpen(false);
                setZonesMenuOpen(false);
                jumpToShop('consultation-enquiry-form');
              }}
              className="py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#133329]/85 transition hover:text-[#b9975b]"
            >
              BOQ Quote
            </button>
          </nav>

          {/* Actions: Store (tablet/mobile), Admin (admin-only), Search, Orders, Wishlist, Bag, Sign In */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => jumpToShop('catalogue-index')}
              className="hidden h-9 items-center rounded-full border border-[#b9975b]/45 bg-[#b9975b]/12 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#133329] transition hover:bg-[#b9975b] hover:text-white sm:flex lg:hidden"
            >
              Products
            </button>

            {isAdminAuthorized && (
              <button
                type="button"
                aria-label="Admin Console"
                title="Open Studio Admin Panel (#admin)"
                onClick={() => setAdminOpen(true)}
                className="hidden h-9 items-center gap-1.5 rounded-full border border-[#b9975b]/70 bg-[#133329] px-2.5 text-xs font-medium text-[#d4b475] shadow-sm transition hover:bg-[#1e4a3b] sm:flex sm:px-3"
              >
                <Shield className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Admin</span>
              </button>
            )}

            {userProfile ? (
              <button
                type="button"
                aria-label="Account"
                title={`${userProfile.name} (${userProfile.email})`}
                onClick={() => openAuthModal('login')}
                className="hidden h-9 items-center gap-1.5 rounded-full border border-[#b9975b]/50 bg-[#133329] pl-1 pr-2.5 text-xs font-medium text-[#f6f1e9] shadow-sm transition hover:bg-[#1e4a3b] sm:flex"
              >
                {userProfile.photoUrl ? (
                  <img
                    src={userProfile.photoUrl}
                    alt={userProfile.name}
                    referrerPolicy="no-referrer"
                    className="h-7 w-7 rounded-full object-cover ring-1 ring-[#d4b475]/60"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#b9975b] text-[10px] font-semibold text-[#133329]">
                    {userProfile.avatarInitials}
                  </span>
                )}
                <span className="hidden max-w-[84px] truncate sm:inline">
                  {userProfile.name.split(' ')[0]}
                </span>
              </button>
            ) : (
              <button
                type="button"
                aria-label="Sign In or Sign Up"
                title="Sign In / Sign Up"
                onClick={() => openAuthModal('login')}
                className="hidden h-9 items-center gap-1.5 rounded-full border border-[#133329]/20 bg-white/85 px-2.5 text-xs font-medium text-[#133329] transition hover:border-[#b9975b] hover:bg-white sm:flex sm:px-3"
              >
                <User className="h-3.5 w-3.5 text-[#b9975b]" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}

            <motion.button
              type="button"
              aria-label="Search Showroom Collection"
              whileHover={{ y: -1, scale: 1.04 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => setSearchOpen((prev) => !prev)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#133329]/15 text-[#133329] transition hover:border-[#b9975b] hover:bg-white sm:h-9 sm:w-9"
            >
              <Search className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </motion.button>

            <motion.button
              type="button"
              aria-label="My Orders"
              title="View My Orders"
              whileHover={{ y: -1, scale: 1.02 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => setOrdersOpen(!isOrdersOpen)}
              className={`relative flex h-8 w-8 items-center justify-center gap-1.5 rounded-full border text-xs font-medium transition sm:h-9 sm:w-9 md:w-auto md:px-2.5 ${
                isOrdersOpen
                  ? 'border-[#b9975b] bg-[#133329] text-[#d4b475]'
                  : 'border-[#133329]/15 text-[#133329] hover:border-[#b9975b] hover:bg-white'
              }`}
            >
              <Package className="h-3.5 w-3.5 text-[#b9975b]" />
              <span className="hidden md:inline">Orders</span>
              {myOrders.length > 0 && (
                <span
                  className={`absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[9px] font-semibold md:static md:h-auto md:min-w-0 md:px-1.5 md:py-0.5 md:text-[10px] ${
                    isOrdersOpen
                      ? 'bg-[#b9975b] text-[#133329] md:bg-[#d4b475]/25 md:text-[#d4b475]'
                      : 'bg-[#133329] text-[#f6f1e9] md:bg-[#b9975b]/20 md:text-[#133329]'
                  }`}
                >
                  {myOrders.length}
                </span>
              )}
            </motion.button>

            <motion.button
              type="button"
              aria-label="Compare Products"
              title="Compare Products"
              whileHover={{ y: -1, scale: 1.04 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => setCompareOpen(!isCompareOpen)}
              className={`relative hidden h-8 w-8 items-center justify-center rounded-full border transition sm:flex sm:h-9 sm:w-9 ${
                isCompareOpen
                  ? 'border-[#b9975b] bg-[#133329] text-[#d4b475]'
                  : 'border-[#133329]/15 text-[#133329] hover:border-[#b9975b] hover:bg-white'
              }`}
            >
              <GitCompareArrows className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              {compareIds.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#133329] text-[10px] font-semibold text-[#d4b475]">
                  {compareIds.length}
                </span>
              )}
            </motion.button>

            <motion.button
              type="button"
              aria-label="Wishlist"
              whileHover={{ y: -1, scale: 1.04 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => setWishlistOpen(!isWishlistOpen)}
              className="relative flex h-8 w-8 items-center justify-center rounded-full border border-[#133329]/15 text-[#133329] transition hover:border-[#b9975b] hover:bg-white sm:h-9 sm:w-9"
            >
              <Heart className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <AnimatePresence>
                {wishlistIds.length > 0 && (
                  <motion.span
                    key={wishlistIds.length}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#b9975b] text-[10px] font-semibold text-white"
                  >
                    {wishlistIds.length}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            <motion.button
              type="button"
              id="navbar-shopping-bag"
              aria-label="Shopping Bag"
              whileHover={{ y: -1, scale: 1.03 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => setCartOpen(!isCartOpen)}
              className="relative flex h-8 items-center gap-1 rounded-full bg-[#133329] px-2.5 text-xs font-medium text-[#f6f1e9] transition hover:bg-[#1e4a3b] sm:h-9 sm:gap-1.5 sm:px-3"
            >
              <ShoppingBag className="h-3.5 w-3.5 text-[#d4b475]" />
              <span className="hidden sm:inline">Bag</span>
              <motion.span
                key={totalCartItems}
                initial={{ scale: 0.65, y: -3 }}
                animate={{ scale: [1, 1.25, 1], y: [0, -2, 0] }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-full bg-[#b9975b]/30 px-1.5 py-0.5 text-[10px]"
              >
                {totalCartItems}
              </motion.span>
            </motion.button>
          </div>
        </div>

        {/* Desktop Multi-Column Products Mega-Menu Dropdown */}
        <AnimatePresence>
          {productsMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onMouseEnter={openProductsMenu}
              onMouseLeave={scheduleCloseProductsMenu}
              className="hidden lg:block"
            >
              <div className="mx-auto max-w-6xl px-6">
                <div className="mt-1 overflow-hidden rounded-xl border border-[#133329]/12 bg-white shadow-[0_28px_70px_-14px_rgba(19,51,41,0.28)]">
                  <div className="grid grid-cols-4 gap-8 px-8 py-7">
                    {MEGA_MENU_COLUMNS.map((column, colIdx) => (
                      <div key={colIdx} className="space-y-6">
                        {column.map((group) => {
                          const isSelected = catalogueCategory === group.category;
                          return (
                            <div key={group.title}>
                              <button
                                type="button"
                                onClick={() => handleSelectMegaCategory(group.category)}
                                className={`inline-block border-b pb-0.5 text-left text-[11px] font-bold uppercase tracking-[0.12em] transition ${
                                  isSelected
                                    ? 'border-[#b9975b] text-[#b9975b]'
                                    : 'border-[#133329]/80 text-[#133329] hover:border-[#b9975b] hover:text-[#b9975b]'
                                }`}
                              >
                                {group.title}
                              </button>
                              <ul className="mt-2.5 space-y-1.5">
                                {group.items.map((item) => (
                                  <li key={item.label}>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleSelectMegaCategory(item.category || group.category)
                                      }
                                      className="block w-full text-left text-[12.5px] leading-snug text-[#18221e]/75 transition hover:translate-x-1 hover:text-[#133329]"
                                    >
                                      {item.label}
                                    </button>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between border-t border-[#133329]/10 bg-[#f6f1e9]/75 px-8 py-3">
                    <button
                      type="button"
                      onClick={() => handleSelectMegaCategory('All')}
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#133329] transition hover:text-[#b9975b]"
                    >
                      <span>View Complete Showroom Catalogue ({products.length} Pieces)</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#b9975b]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProductsMenuOpen(false);
                        jumpToShop('consultation-enquiry-form');
                      }}
                      className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9b7a3d] transition hover:text-[#133329]"
                    >
                      Request Trade BOQ / Quote →
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile & Tablet Navigation Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="max-h-[calc(100dvh-3.75rem)] overflow-y-auto border-t border-[#133329]/10 bg-white px-4 py-4 shadow-xl lg:hidden"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onJumpToProgress(0);
                    }}
                    className="rounded-lg px-2 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#133329]"
                  >
                    Home
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      jumpToShop('consultation-enquiry-form');
                    }}
                    className="rounded-lg px-2 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#133329]"
                  >
                    BOQ Quote
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      jumpToShop('showroom-footer');
                    }}
                    className="rounded-lg px-2 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#133329]"
                  >
                    Contact
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: 'Bouquet Deals', modal: 'bouquet' as const },
                    { label: 'Smart Makeover', modal: 'makeover' as const },
                    { label: 'Associate With Us', modal: 'associates' as const },
                    { label: 'About Flora', modal: 'about' as const },
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setActiveExperienceModal(item.modal);
                      }}
                      className="rounded-xl border border-[#133329]/12 bg-[#f6f1e9]/70 px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wider text-[#133329]"
                    >
                      {item.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      jumpToShop('curated-partners');
                    }}
                    className="rounded-xl border border-[#133329]/12 bg-[#f6f1e9]/70 px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wider text-[#133329]"
                  >
                    24+ Partner Brands
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      jumpToShop('showroom-location');
                    }}
                    className="rounded-xl border border-[#133329]/12 bg-[#f6f1e9]/70 px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wider text-[#133329]"
                  >
                    Drone Map &amp; Directions
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setCompareOpen(true);
                    }}
                    className="rounded-xl border border-[#133329]/12 bg-[#f6f1e9]/70 px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wider text-[#133329]"
                  >
                    Compare ({compareIds.length})
                  </button>
                </div>

                {/* Expandable Products Categories */}
                <div className="rounded-xl border border-[#133329]/12 bg-[#f6f1e9]/60 p-3">
                  <button
                    type="button"
                    onClick={() => setMobileProductsExpanded((prev) => !prev)}
                    className="flex w-full items-center justify-between text-xs font-bold uppercase tracking-[0.16em] text-[#133329]"
                  >
                    <span>Products &amp; Departments</span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#b9975b] transition-transform ${
                        mobileProductsExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {mobileProductsExpanded && (
                    <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-[#133329]/10 pt-3">
                      {MEGA_MENU_COLUMNS.flat().map((group) => (
                        <div key={group.title}>
                          <button
                            type="button"
                            onClick={() => handleSelectMegaCategory(group.category)}
                            className="border-b border-[#133329]/60 pb-0.5 text-left text-[10px] font-bold uppercase tracking-[0.12em] text-[#133329]"
                          >
                            {group.title}
                          </button>
                          <div className="mt-1 space-y-1">
                            {group.items.slice(0, 3).map((item) => (
                              <button
                                key={item.label}
                                type="button"
                                onClick={() =>
                                  handleSelectMegaCategory(item.category || group.category)
                                }
                                className="block truncate w-full text-left text-[11px] text-[#18221e]/75"
                              >
                                {item.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => handleSelectMegaCategory('All')}
                        className="col-span-full mt-1 rounded-full bg-[#133329] py-2 text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f6f1e9]"
                      >
                        View All Products
                      </button>
                    </div>
                  )}
                </div>

                {/* Mobile Auth & Zones Quick Row */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {!userProfile && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        openAuthModal('login');
                      }}
                      className="flex-1 rounded-full bg-[#133329] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#d4b475]"
                    >
                      Sign In / Sign Up
                    </button>
                  )}
                  {isAdminAuthorized && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setAdminOpen(true);
                      }}
                      className="rounded-full border border-[#b9975b] bg-[#133329] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#d4b475]"
                    >
                      Admin Panel
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="h-[2px] w-full bg-[#133329]/10">
          <div
            id="showroom-progress-bar"
            className="flora-progress-glow h-full w-full origin-left"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </motion.header>

      {/* Search Overlay */}
      <AnimatePresence>
        {searchOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSearchOpen(false)}
              className="fixed inset-0 top-16 z-30 bg-black/25 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="glass-alabaster fixed inset-x-0 top-16 z-40 border-b border-[#133329]/15 p-4 shadow-2xl sm:p-6"
            >
              <div className="mx-auto max-w-3xl">
                <div className="flex items-center gap-3 rounded-full border border-[#133329]/20 bg-white px-4 py-2.5 shadow-sm focus-within:border-[#b9975b]">
                  <Search className="h-4 w-4 text-[#b9975b]" />
                  <input
                    type="text"
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search Modular Kitchen, Dining, Sofa, Brass Cookware, Marble..."
                    className="w-full bg-transparent text-sm text-[#18221e] placeholder-[#18221e]/45 focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[#133329]/60 hover:bg-[#133329]/10"
                    >
                      Clear
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label="Close search"
                    onClick={() => setSearchOpen(false)}
                    className="rounded-full p-1 text-[#133329]/60 hover:bg-[#133329]/10 hover:text-[#133329]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-3 flex items-center justify-between px-1 text-[10px] uppercase tracking-[0.18em] text-[#18221e]/55">
                  <span>{filteredProducts.length} Showroom Pieces</span>
                  <span>Click any item to view photos &amp; specs</span>
                </div>
                <div className="mt-2 grid max-h-72 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                  {filteredProducts.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => {
                        setSelectedProduct(product);
                        setSearchOpen(false);
                        const zone = showroomConfig.zones.find(
                          (z) => z.id === product.zoneId
                        );
                        if (zone) onJumpToProgress(zone.focusProgress);
                      }}
                      className="group flex items-center gap-3 rounded-xl border border-[#133329]/10 bg-white/90 p-2 text-left transition hover:border-[#b9975b] hover:shadow-md"
                    >
                      <ProductThumbnail
                        productId={product.id}
                        zoneId={product.zoneId}
                        inspectPreset={product.inspectPreset}
                        imageUrl={product.imageUrl}
                        alt={product.name}
                        categoryLabel={product.category}
                        className="h-12 w-14 shrink-0 rounded-lg"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-[9px] uppercase tracking-[0.16em] text-[#b9975b]">
                          {product.category} • {product.sku}
                        </div>
                        <div className="truncate font-serif text-base font-medium text-[#133329] group-hover:text-[#1e4a3b]">
                          {product.name}
                        </div>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#133329]/30 transition group-hover:translate-x-0.5 group-hover:text-[#b9975b]" />
                    </button>
                  ))}
                  {filteredProducts.length === 0 && (
                    <div className="col-span-full rounded-xl border border-dashed border-[#133329]/20 bg-white/60 py-8 text-center text-xs text-[#18221e]/65">
                      No matching pieces for &ldquo;{searchQuery}&rdquo;. Try &ldquo;Marble&rdquo;, &ldquo;Kitchen&rdquo;, or &ldquo;Chandelier&rdquo;.
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Cart & Checkout + Order Tracking Slide-Over Drawer */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCartOpen(false)}
              className="fixed inset-0 z-40 bg-black/35 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="fixed right-0 top-16 z-50 flex h-[calc(100dvh-4rem)] w-full max-w-md flex-col border-l border-[#133329]/15 bg-[#f6f1e9] p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#133329]/10 pb-3.5">
                <div className="flex gap-1.5 rounded-full border border-[#133329]/10 bg-white/70 p-1">
                  <button
                    type="button"
                    onClick={() => setCartTab('bag')}
                    className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                      cartTab === 'bag'
                        ? 'bg-[#133329] text-white shadow-sm'
                        : 'text-[#133329]/75 hover:text-[#133329]'
                    }`}
                  >
                    Bag ({totalCartItems})
                  </button>
                  <button
                    type="button"
                    onClick={() => setCartTab('orders')}
                    className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                      cartTab === 'orders'
                        ? 'bg-[#133329] text-white shadow-sm'
                        : 'text-[#133329]/75 hover:text-[#133329]'
                    }`}
                  >
                    Track Orders ({myOrders.length})
                  </button>
                </div>
                <button
                  type="button"
                  aria-label="Close bag"
                  onClick={() => setCartOpen(false)}
                  className="rounded-full p-1.5 text-[#133329] transition hover:bg-[#133329]/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {cartTab === 'bag' ? (
                <>
                  <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1">
                    {lastOrderId && (
                      <div className="flex items-center gap-2 rounded-xl border border-[#133329]/20 bg-[#133329]/10 p-3 text-xs text-[#133329]">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#b9975b]" />
                        <span>
                          Order <strong>{lastOrderId}</strong> logged! Check &ldquo;Track Orders&rdquo;.
                        </span>
                      </div>
                    )}
                    {cart.length === 0 ? (
                      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#133329]/20 bg-white/60 px-6 py-12 text-center">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#133329]/8 text-[#b9975b]">
                          <ShoppingBag className="h-5 w-5" />
                        </div>
                        <h3 className="mt-3 font-serif text-xl font-medium text-[#133329]">
                          Your Selection Bag is Empty
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#18221e]/65">
                          Tap any zone quick-pick in the photo walkthrough or add finishes and furniture from our supply store.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setCartOpen(false);
                            jumpToShop();
                          }}
                          className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#133329] px-5 py-2 text-xs font-medium text-[#f6f1e9] transition hover:bg-[#1e4a3b]"
                        >
                          Browse Supply Store
                          <ArrowRight className="h-3.5 w-3.5 text-[#d4b475]" />
                        </button>
                      </div>
                    ) : (
                      cart.map(({ product, quantity }) => (
                        <div
                          key={product.id}
                          className="flex items-start gap-3 rounded-2xl border border-[#133329]/10 bg-white p-3.5 shadow-sm"
                        >
                          <ProductThumbnail
                            productId={product.id}
                            zoneId={product.zoneId}
                            inspectPreset={product.inspectPreset}
                            imageUrl={product.imageUrl}
                            alt={product.name}
                            categoryLabel={product.category}
                            onClick={() => {
                              setSelectedProduct(product);
                              setCartOpen(false);
                            }}
                            className="h-16 w-16 shrink-0 rounded-xl"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <div className="text-[9px] uppercase tracking-[0.16em] text-[#b9975b]">
                                {product.sku}
                              </div>
                              <button
                                type="button"
                                onClick={() => removeFromCart(product.id)}
                                className="text-[11px] text-[#133329]/50 underline hover:text-[#133329]"
                              >
                                Remove
                              </button>
                            </div>
                            <div className="truncate font-serif text-base font-medium text-[#133329]">
                              {product.name}
                            </div>
                            <div className="mt-0.5 text-[11px] text-[#18221e]/70">
                              {product.priceDisplay}
                            </div>
                            <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-[#133329]/15 bg-[#f6f1e9]/60 px-2.5 py-0.5 text-[11px]">
                              <button
                                type="button"
                                aria-label="Decrease quantity"
                                onClick={() => updateCartQuantity(product.id, -1)}
                                className="p-0.5 text-[#133329] hover:text-[#b9975b]"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="min-w-[16px] text-center font-semibold text-[#133329]">
                                {quantity}
                              </span>
                              <button
                                type="button"
                                aria-label="Increase quantity"
                                onClick={() => updateCartQuantity(product.id, 1)}
                                className="p-0.5 text-[#133329] hover:text-[#b9975b]"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {cart.length > 0 && (
                    <div className="mt-4 space-y-3 border-t border-[#133329]/10 pt-4">
                      <div className="space-y-2 rounded-2xl border border-[#133329]/10 bg-white p-4 text-xs shadow-sm">
                        <div className="flex justify-between text-[#18221e]/70">
                          <span>Subtotal ({totalCartItems} pcs)</span>
                          <span>
                            {subtotalValue > 0
                              ? `₹${subtotalValue.toLocaleString('en-IN')}`
                              : 'Custom quote'}
                          </span>
                        </div>
                        {discountValue > 0 && (
                          <div className="flex justify-between text-[#b9975b]">
                            <span>Coupon ({appliedCoupon})</span>
                            <span>-₹{discountValue.toLocaleString('en-IN')}</span>
                          </div>
                        )}
                        <div className="flex justify-between border-t border-[#133329]/10 pt-2 font-semibold text-[#133329]">
                          <span>Total</span>
                          <span>
                            {totalPayable > 0
                              ? `₹${totalPayable.toLocaleString('en-IN')}`
                              : 'Custom quote'}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCheckoutOpen(true)}
                        className="flex w-full items-center justify-center gap-2 rounded-full bg-[#133329] py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#f6f1e9] shadow-md transition hover:bg-[#1e4a3b]"
                      >
                        Continue to checkout
                        <ArrowRight className="h-4 w-4 text-[#d4b475]" />
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1">
                  {myOrders.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[#133329]/20 bg-white/60 py-10 text-center text-xs text-[#18221e]/65">
                      No orders placed yet. Your checkout history will appear here.
                    </div>
                  ) : (
                    myOrders.map((ord) => (
                      <motion.div
                        key={ord.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="overflow-hidden rounded-2xl border border-[#133329]/10 bg-white shadow-sm"
                      >
                        <div className="flex items-start justify-between gap-3 bg-[#133329] px-4 py-3.5 text-white">
                          <div>
                            <div className="text-[8px] uppercase tracking-[0.18em] text-[#d4b475]">Order ID</div>
                            <div className="mt-1 font-serif text-lg font-semibold">{ord.id}</div>
                          </div>
                          <span className="rounded-full border border-[#d4b475]/30 bg-[#d4b475]/10 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wider text-[#d4b475]">
                            {ord.status === 'Out for Delivery'
                              ? 'Out for Delivery'
                              : ord.status}
                          </span>
                        </div>
                        <div className="p-4">
                          <div className="flex items-center justify-between text-[10px] text-[#18221e]/55">
                            <span>{ord.items.length} piece(s) • {ord.createdAt}</span>
                            <span className="font-semibold text-[#133329]">
                              ₹{(ord.totalValue || 0).toLocaleString('en-IN')}
                            </span>
                          </div>

                          {(() => {
                            const stages = ['Confirmed', 'In Fabrication', 'Out for Delivery', 'Delivered'];
                            const normalizedStatus =
                              ord.status === 'Payment Verified' || ord.status === 'Dispatched'
                                ? (ord.status === 'Dispatched' ? 'Out for Delivery' : 'Confirmed')
                                : ord.status;
                            const stageIndex =
                              normalizedStatus === 'Cancelled'
                                ? -1
                                : Math.max(0, stages.indexOf(normalizedStatus));
                            return (
                              <div className="mt-4">
                                <div className="grid grid-cols-4 gap-1.5">
                                  {stages.map((stage, index) => {
                                    const active = stageIndex >= index;
                                    return (
                                      <div key={stage} className="min-w-0 text-center">
                                        <motion.div
                                          initial={false}
                                          animate={{
                                            scale: active ? [1, 1.12, 1] : 1,
                                            backgroundColor: active ? '#133329' : '#ebe2d3',
                                          }}
                                          transition={{ duration: 0.45 }}
                                          className="mx-auto flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold"
                                          style={{ color: active ? '#d4b475' : '#8d938f' }}
                                        >
                                          {index + 1}
                                        </motion.div>
                                        <div className={`mt-1.5 text-[7.5px] leading-tight ${active ? 'font-semibold text-[#133329]' : 'text-[#18221e]/40'}`}>
                                          {stage}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#ebe2d3]">
                                  <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${stageIndex >= 0 ? ((stageIndex + 1) / stages.length) * 100 : 0}%` }}
                                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                                    className="h-full rounded-full bg-gradient-to-r from-[#b9975b] to-[#133329]"
                                  />
                                </div>
                              </div>
                            );
                          })()}

                          {ord.deliveryAddress && (
                            <div className="mt-3 rounded-xl bg-[#f6f1e9] px-3 py-2.5 text-[10px] leading-relaxed text-[#18221e]/65">
                              <span className="font-semibold text-[#133329]">Deliver to:</span>{' '}
                              {ord.deliveryAddress}, {ord.deliveryCity} - {ord.deliveryPincode}
                            </div>
                          )}
                          {ord.items.length > 0 && (
                            <button
                              type="button"
                              onClick={() => downloadOrderBill(ord)}
                              className="mt-3 flex h-9 w-full items-center justify-center gap-2 rounded-full border border-[#133329]/15 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#133329]"
                            >
                              <Download className="h-3.5 w-3.5 text-[#b9975b]" />
                              Download Bill
                            </button>
                          )}
                        </div>
                        {ord.paymentId && (
                          <div className="border-t border-[#133329]/8 px-4 py-2 text-[9px] text-[#133329]/55">
                            Ref: {ord.paymentId} ({ord.paymentProvider === 'cod' ? 'COD' : 'Razorpay'})
                          </div>
                        )}
                      </motion.div>
                    ))
                  )}
                </div>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Order Success & Branded Bill */}
      <AnimatePresence>
        {completedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#0b2119]/70 p-4 backdrop-blur-xl"
          >
            <motion.div
              initial={{ opacity: 0, y: 34, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
              className="relative w-full max-w-2xl overflow-hidden rounded-[28px] border border-[#d4b475]/30 bg-[#f6f1e9] shadow-[0_30px_100px_rgba(0,0,0,.38)]"
            >
              <div className="relative overflow-hidden bg-[#133329] px-5 pb-7 pt-8 text-center text-white sm:px-8 sm:pb-9">
                <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(#d4b475_1px,transparent_1px),linear-gradient(90deg,#d4b475_1px,transparent_1px)] [background-size:32px_32px]" />
                <motion.div
                  initial={{ scale: 0, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 14, delay: 0.15 }}
                  className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-[#d4b475]/50 bg-[#b9975b]/15 shadow-[0_0_50px_rgba(212,180,117,.18)]"
                >
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: [0, 1.18, 1] }}
                    transition={{ delay: 0.32, duration: 0.48 }}
                    className="flex h-12 w-12 items-center justify-center rounded-full bg-[#d4b475] text-[#133329]"
                  >
                    <CheckCircle2 className="h-7 w-7" strokeWidth={2.2} />
                  </motion.span>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.42 }}
                >
                  <p className="mt-5 text-[9px] font-semibold uppercase tracking-[0.28em] text-[#d4b475]">
                    Order Confirmed
                  </p>
                  <h2 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
                    Thank you, {completedOrder.customerName?.trim() || 'Valued Customer'}
                  </h2>
                  <p className="mt-2 text-xs text-[#ebe2d3]/75">
                    {completedOrder.paymentProvider === 'cod'
                      ? 'Your Cash on Delivery order has been placed.'
                      : 'Your online payment has been verified.'}
                  </p>
                </motion.div>
              </div>

              <div className="px-5 py-5 sm:px-8 sm:py-6">
                <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[#133329]/10 bg-white p-3 text-xs shadow-sm">
                  <div>
                    <div className="text-[9px] uppercase tracking-[0.16em] text-[#18221e]/45">Order ID</div>
                    <div className="mt-1 font-semibold text-[#133329]">{completedOrder.id}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[9px] uppercase tracking-[0.16em] text-[#18221e]/45">Payment</div>
                    <div className="mt-1 font-semibold text-[#133329]">
                      {completedOrder.paymentProvider === 'cod' ? 'Cash on Delivery' : 'Razorpay'}
                    </div>
                  </div>
                </div>

                <div className="mt-3 max-h-36 overflow-y-auto rounded-2xl border border-[#133329]/10 bg-white px-4">
                  {completedOrder.items.map((entry) => (
                    <div key={entry.product.id} className="flex items-center justify-between gap-3 border-b border-[#133329]/8 py-3 text-xs last:border-0">
                      <div className="min-w-0">
                        <div className="truncate font-medium text-[#133329]">{entry.product.name}</div>
                        <div className="mt-0.5 text-[10px] text-[#18221e]/50">Qty {entry.quantity}</div>
                      </div>
                      <div className="shrink-0 font-semibold text-[#133329]">
                        ₹{(((entry.product.pricePlaceholderValue || 0) * entry.quantity)).toLocaleString('en-IN')}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex items-end justify-between rounded-2xl bg-[#ebe2d3]/60 px-4 py-3">
                  <div className="text-[10px] uppercase tracking-[0.16em] text-[#18221e]/55">
                    Total Amount
                  </div>
                  <div className="font-serif text-2xl font-semibold text-[#133329]">
                    ₹{(completedOrder.totalValue || 0).toLocaleString('en-IN')}
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => downloadOrderBill(completedOrder)}
                    className="flex h-12 items-center justify-center gap-2 rounded-full border border-[#133329]/20 bg-white text-xs font-semibold uppercase tracking-[0.12em] text-[#133329] transition hover:border-[#b9975b]"
                  >
                    <Download className="h-4 w-4 text-[#b9975b]" />
                    Download Bill PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCompletedOrder(null);
                      jumpToShop();
                    }}
                    className="flex h-12 items-center justify-center gap-2 rounded-full bg-[#133329] text-xs font-semibold uppercase tracking-[0.12em] text-[#f6f1e9]"
                  >
                    Continue Shopping
                    <ArrowRight className="h-4 w-4 text-[#d4b475]" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Wishlist Slide-Over Drawer */}
      <AnimatePresence>
        {isWishlistOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setWishlistOpen(false)}
              className="fixed inset-0 z-40 bg-black/35 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="fixed right-0 top-16 z-50 flex h-[calc(100dvh-4rem)] w-full max-w-md flex-col border-l border-[#133329]/15 bg-[#f6f1e9] p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#133329]/10 pb-4">
                <div>
                  <div className="text-[9px] uppercase tracking-[0.22em] text-[#b9975b]">
                    Curated Shortlist
                  </div>
                  <h2 className="font-serif text-2xl font-medium text-[#133329]">
                    Saved Wishlist ({wishlistProducts.length})
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close wishlist"
                  onClick={() => setWishlistOpen(false)}
                  className="rounded-full p-1.5 text-[#133329] transition hover:bg-[#133329]/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1">
                {wishlistProducts.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#133329]/20 bg-white/60 px-6 py-12 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#133329]/8 text-[#b9975b]">
                      <Heart className="h-5 w-5" />
                    </div>
                    <h3 className="mt-3 font-serif text-xl font-medium text-[#133329]">
                      No Saved Pieces Yet
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#18221e]/65">
                      Bookmark furniture, marble slabs, or chandeliers from any showroom zone or product card.
                    </p>
                  </div>
                ) : (
                  wishlistProducts.map((product) => (
                    <div
                      key={product.id}
                      className="flex items-start gap-3 rounded-2xl border border-[#133329]/10 bg-white p-3.5 shadow-sm"
                    >
                      <ProductThumbnail
                        productId={product.id}
                        zoneId={product.zoneId}
                        inspectPreset={product.inspectPreset}
                        imageUrl={product.imageUrl}
                        alt={product.name}
                        categoryLabel={product.category}
                        onClick={() => {
                          setSelectedProduct(product);
                          setWishlistOpen(false);
                        }}
                        className="h-16 w-16 shrink-0 rounded-xl"
                      />
                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedProduct(product);
                            setWishlistOpen(false);
                          }}
                          className="w-full text-left"
                        >
                          <div className="text-[9px] uppercase tracking-[0.16em] text-[#b9975b]">
                            {product.category}
                          </div>
                          <div className="truncate font-serif text-base font-medium text-[#133329] hover:text-[#1e4a3b]">
                            {product.name}
                          </div>
                          <div className="mt-0.5 text-[11px] text-[#18221e]/70">
                            {product.priceDisplay}
                          </div>
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product.id)}
                        className="shrink-0 text-[11px] text-[#133329]/55 underline hover:text-[#133329]"
                      >
                        Remove
                      </button>
                    </div>
                  ))
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {flyingItem && (
          <motion.div
            key={flyingItem.key}
            initial={{
              left: flyingItem.left,
              top: flyingItem.top,
              x: 0,
              y: 0,
              scale: 1,
              rotate: -8,
              opacity: 1,
            }}
            animate={{
              x: [0, flyingItem.deltaX * 0.48, flyingItem.deltaX],
              y: [0, -90, flyingItem.deltaY],
              scale: [1, 1.2, 0.35],
              rotate: [-8, 10, 28],
              opacity: [1, 1, 0.15],
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.18, ease: [0.22, 0.75, 0.28, 1] }}
            className="pointer-events-none fixed z-[150] h-16 w-16 overflow-hidden rounded-2xl border-2 border-white/95 bg-[#b9975b] shadow-[0_18px_45px_rgba(19,51,41,.42)]"
          >
            {flyingItem.imageUrl ? (
              <img
                src={flyingItem.imageUrl}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[#133329]">
                <ShoppingBag className="h-5 w-5" />
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
