import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { jsPDF } from 'jspdf';
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Download,
  Heart,
  Minus,
  Plus,
  Search,
  Shield,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { showroomConfig } from '../../config/showroomConfig';
import { useShowroomStore, type OrderRecord } from '../../store/useShowroomStore';
import { ProductThumbnail } from './ProductThumbnail';

interface RazorpayWindow extends Window {
  Razorpay?: new (options: Record<string, unknown>) => {
    open: () => void;
    on: (event: string, cb: () => void) => void;
  };
}

function loadRazorpayCheckoutScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if ((window as RazorpayWindow).Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

interface NavbarProps {
  onJumpToProgress: (progress: number) => void;
}

export function Navbar({ onJumpToProgress }: NavbarProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartTab, setCartTab] = useState<'bag' | 'orders'>('bag');
  const [couponInput, setCouponInput] = useState('');
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const [checkoutName, setCheckoutName] = useState('');
  const [checkoutEmail, setCheckoutEmail] = useState('');
  const [checkoutPhone, setCheckoutPhone] = useState('');
  const [checkoutAddress, setCheckoutAddress] = useState('');
  const [checkoutCity, setCheckoutCity] = useState('');
  const [checkoutPincode, setCheckoutPincode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'razorpay'>('cod');
  const [razorpayAvailable, setRazorpayAvailable] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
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
  const orders = useShowroomStore((s) => s.orders);
  const coupons = useShowroomStore((s) => s.coupons);
  const appliedCoupon = useShowroomStore((s) => s.appliedCoupon);
  const userEmail = useShowroomStore((s) => s.userEmail);
  const userProfile = useShowroomStore((s) => s.userProfile);
  const isAdminAuthorized = useShowroomStore((s) => s.isAdminAuthorized);
  const isCartOpen = useShowroomStore((s) => s.isCartOpen);
  const isWishlistOpen = useShowroomStore((s) => s.isWishlistOpen);
  const isAiStudioOpen = useShowroomStore((s) => s.isAiStudioOpen);
  const searchQuery = useShowroomStore((s) => s.searchQuery);

  const setCartOpen = useShowroomStore((s) => s.setCartOpen);
  const setWishlistOpen = useShowroomStore((s) => s.setWishlistOpen);
  const setAiStudioOpen = useShowroomStore((s) => s.setAiStudioOpen);
  const openAuthModal = useShowroomStore((s) => s.openAuthModal);
  const setAdminOpen = useShowroomStore((s) => s.setAdminOpen);
  const setSearchQuery = useShowroomStore((s) => s.setSearchQuery);
  const setSelectedProduct = useShowroomStore((s) => s.setSelectedProduct);
  const updateCartQuantity = useShowroomStore((s) => s.updateCartQuantity);
  const removeFromCart = useShowroomStore((s) => s.removeFromCart);
  const toggleWishlist = useShowroomStore((s) => s.toggleWishlist);
  const applyCoupon = useShowroomStore((s) => s.applyCoupon);
  const placeVerifiedOrder = useShowroomStore((s) => s.placeVerifiedOrder);

  useEffect(() => {
    if (userProfile?.name && !checkoutName) {
      setCheckoutName(userProfile.name);
    }
    if (userEmail && !checkoutEmail) {
      setCheckoutEmail(userEmail);
    }
  }, [userProfile, userEmail, checkoutName, checkoutEmail]);

  useEffect(() => {
    fetch('/api/payments/status')
      .then((res) => res.json())
      .then((data: { configured?: boolean }) => setRazorpayAvailable(Boolean(data.configured)))
      .catch(() => setRazorpayAvailable(false));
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
        if (isCartOpen) setCartOpen(false);
        if (isWishlistOpen) setWishlistOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, isCartOpen, isWishlistOpen, setCartOpen, setWishlistOpen]);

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

  const downloadOrderBill = (order: OrderRecord) => {
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const gold = [185, 151, 91] as [number, number, number];
    const green = [19, 51, 41] as [number, number, number];
    const cream = [246, 241, 233] as [number, number, number];
    const ink = [24, 34, 30] as [number, number, number];
    const muted = [105, 112, 108] as [number, number, number];

    doc.setFillColor(...green);
    doc.rect(0, 0, pageWidth, 48, 'F');
    doc.setFillColor(...cream);
    doc.roundedRect(18, 13, 20, 20, 3, 3, 'F');
    doc.setFillColor(...green);
    doc.roundedRect(20, 15, 16, 16, 2, 2, 'F');
    doc.setTextColor(...gold);
    doc.setFont('times', 'bold');
    doc.setFontSize(13);
    doc.text('FH', 28, 25.5, { align: 'center' });

    doc.setTextColor(...gold);
    doc.setFont('times', 'bold');
    doc.setFontSize(24);
    doc.text('FLORA HUB', 44, 24);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text('INTERIORS', 44, 31);
    doc.setFontSize(8);
    doc.setTextColor(235, 226, 211);
    doc.text('Complete Interior Supply & Design', 44, 37);

    doc.setTextColor(...gold);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('ORDER BILL', pageWidth - 18, 20, { align: 'right' });
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.text(order.id, pageWidth - 18, 28, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text(order.createdAt, pageWidth - 18, 35, { align: 'right' });

    const cardY = 57;
    doc.setDrawColor(220, 215, 205);
    doc.roundedRect(18, cardY, 82, 34, 3, 3, 'S');
    doc.roundedRect(110, cardY, 82, 34, 3, 3, 'S');

    doc.setTextColor(...gold);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text('BILL TO', 24, cardY + 8);
    doc.setTextColor(...ink);
    doc.setFontSize(10);
    doc.text(order.customerName || 'Valued Customer', 24, cardY + 16);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...muted);
    doc.setFontSize(8);
    doc.text(order.customerEmail, 24, cardY + 22);
    doc.text(order.customerPhone || '-', 24, cardY + 28);

    doc.setTextColor(...gold);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text('DELIVERY ADDRESS', 116, cardY + 8);
    doc.setTextColor(...ink);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    const addressLines = doc.splitTextToSize(
      [
        order.deliveryAddress || '-',
        `${order.deliveryCity || ''}${order.deliveryPincode ? ` - ${order.deliveryPincode}` : ''}`,
      ].join('\n'),
      70
    );
    doc.text(addressLines, 116, cardY + 16);

    const tableY = 101;
    doc.setFillColor(...green);
    doc.roundedRect(18, tableY, 174, 11, 2, 2, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text('ITEM DESCRIPTION', 24, tableY + 7);
    doc.text('SKU', 112, tableY + 7);
    doc.text('QTY', 142, tableY + 7);
    doc.text('AMOUNT', pageWidth - 24, tableY + 7, { align: 'right' });

    let y = tableY + 18;
    let subtotal = 0;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...ink);
    for (let index = 0; index < order.items.length; index += 1) {
      const entry = order.items[index];
      const unitPrice = entry.product.pricePlaceholderValue || 0;
      const amount = unitPrice * entry.quantity;
      subtotal += amount;

      if (y > pageHeight - 58) {
        doc.addPage();
        y = 22;
        doc.setFillColor(...green);
        doc.rect(18, y - 8, 174, 10, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.text('ITEM DESCRIPTION', 24, y - 1);
        doc.text('SKU', 112, y - 1);
        doc.text('QTY', 142, y - 1);
        doc.text('AMOUNT', pageWidth - 24, y - 1, { align: 'right' });
        y += 14;
        doc.setFont('helvetica', 'normal');
      }

      doc.setFillColor(index % 2 === 0 ? 246 : 255, index % 2 === 0 ? 241 : 255, index % 2 === 0 ? 233 : 255);
      doc.rect(18, y - 7, 174, 16, 'F');
      doc.setFontSize(8);
      doc.setTextColor(...ink);
      doc.text(doc.splitTextToSize(entry.product.name, 82), 24, y);
      doc.setTextColor(...muted);
      doc.text(entry.product.sku, 112, y);
      doc.text(String(entry.quantity), 142, y);
      doc.setTextColor(...ink);
      doc.setFont('helvetica', 'bold');
      doc.text(`₹${amount.toLocaleString('en-IN')}`, pageWidth - 24, y, { align: 'right' });
      doc.setFont('helvetica', 'normal');
      y += 20;
    }

    const summaryX = 112;
    const summaryWidth = 80;
    let summaryY = Math.max(y + 4, pageHeight - 74);
    doc.setDrawColor(220, 215, 205);
    doc.roundedRect(summaryX, summaryY, summaryWidth, 43, 3, 3, 'S');
    const discount = order.discountValue || 0;
    const subtotalValue = order.subtotalValue || subtotal;
    const total = order.totalValue || subtotalValue - discount;

    doc.setTextColor(...muted);
    doc.setFontSize(8);
    doc.text('Subtotal', summaryX + 6, summaryY + 10);
    doc.setTextColor(...ink);
    doc.text(`₹${subtotalValue.toLocaleString('en-IN')}`, pageWidth - 24, summaryY + 10, { align: 'right' });
    if (discount > 0) {
      doc.setTextColor(...muted);
      doc.text('Discount', summaryX + 6, summaryY + 18);
      doc.setTextColor(...ink);
      doc.text(`- ₹${discount.toLocaleString('en-IN')}`, pageWidth - 24, summaryY + 18, { align: 'right' });
    }
    doc.setDrawColor(...gold);
    doc.line(summaryX + 6, summaryY + 23, pageWidth - 24, summaryY + 23);
    doc.setTextColor(...green);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('TOTAL', summaryX + 6, summaryY + 34);
    doc.setFontSize(14);
    doc.text(`₹${total.toLocaleString('en-IN')}`, pageWidth - 24, summaryY + 34, { align: 'right' });

    doc.setFillColor(...cream);
    doc.roundedRect(18, summaryY, 86, 43, 3, 3, 'F');
    doc.setTextColor(...gold);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text('PAYMENT METHOD', 24, summaryY + 10);
    doc.setTextColor(...ink);
    doc.setFontSize(10);
    doc.text(order.paymentProvider === 'cod' ? 'Cash on Delivery' : 'Razorpay Online', 24, summaryY + 18);
    doc.setTextColor(...muted);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text(order.paymentId ? `Payment Ref: ${order.paymentId}` : 'Payment due at delivery', 24, summaryY + 27);

    doc.setFillColor(...green);
    doc.rect(0, pageHeight - 18, pageWidth, 18, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text('FLORA HUB INTERIORS', 18, pageHeight - 10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...gold);
    doc.text('Thank you for choosing our showroom', pageWidth - 18, pageHeight - 10, { align: 'right' });

    doc.save(`Flora-Hub-Bill-${order.id}.pdf`);
  };

  const handleCheckout = async () => {
    if (!userProfile) {
      setCheckoutError('Please sign in to place an order.');
      setCartOpen(false);
      openAuthModal('login');
      return;
    }
    if (subtotalValue <= 0) {
      setCheckoutError(
        'This showroom catalogue currently has placeholder prices. Use WhatsApp or the quote enquiry form instead of payment.'
      );
      return;
    }
    const email = checkoutEmail.trim() || userEmail;
    if (!email || !email.includes('@')) {
      setCheckoutError('Please enter your email or sign in first.');
      return;
    }
    if (checkoutName.trim().length < 2) {
      setCheckoutError('Please enter the customer name.');
      return;
    }
    const phoneDigits = checkoutPhone.replace(/\D/g, '');
    if (phoneDigits.length < 10) {
      setCheckoutError('Please enter a valid 10-digit phone number.');
      return;
    }
    if (checkoutAddress.trim().length < 8) {
      setCheckoutError('Please enter the complete delivery address.');
      return;
    }
    if (checkoutCity.trim().length < 2) {
      setCheckoutError('Please enter your city.');
      return;
    }
    if (!/^\d{6}$/.test(checkoutPincode.trim())) {
      setCheckoutError('Please enter a valid 6-digit pincode.');
      return;
    }

    setCheckoutError(null);

    if (paymentMethod === 'cod') {
      setIsPaying(true);
      try {
        const saved = await placeVerifiedOrder({
          customerEmail: email,
          customerName: checkoutName.trim() || userProfile?.name,
          customerPhone: checkoutPhone.trim(),
          deliveryAddress: checkoutAddress.trim(),
          deliveryCity: checkoutCity.trim(),
          deliveryPincode: checkoutPincode.trim(),
          subtotalValue,
          discountValue,
          totalValue: totalPayable,
          paymentProvider: 'cod',
          paymentId: undefined,
          gatewayOrderId: undefined,
        });
        setLastOrderId(saved.id);
        setCompletedOrder(saved);
        setCartOpen(false);
        setCartTab('orders');
      } catch (err) {
        setCheckoutError(err instanceof Error ? err.message : 'Could not place COD order');
      } finally {
        setIsPaying(false);
      }
      return;
    }

    if (!razorpayAvailable) {
      setCheckoutError(
        'Online payment is not configured yet. Choose Cash on Delivery or ask the admin to add Razorpay keys.'
      );
      return;
    }

    setIsPaying(true);

    try {
      const amountSubunits = Math.max(100, Math.round(totalPayable * 100));
      const createRes = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amountSubunits,
          currency: 'INR',
          receipt: `FH-${Date.now()}`,
          notes: { email, coupon: appliedCoupon || '' },
        }),
      });
      const createData = await createRes.json();
      if (!createRes.ok) {
        throw new Error(createData.error || 'Could not initialize payment order');
      }

      if (createData.mode === 'razorpay' && createData.keyId) {
        const scriptReady = await loadRazorpayCheckoutScript();
        const Rzp = (window as RazorpayWindow).Razorpay;
        if (!scriptReady || !Rzp) {
          throw new Error('Could not load Razorpay Checkout script');
        }

        await new Promise<void>((resolve, reject) => {
          const instance = new Rzp({
            key: createData.keyId,
            amount: createData.order.amount,
            currency: createData.order.currency || 'INR',
            name: showroomConfig.brand.name,
            description: `${totalCartItems} Showroom Item(s)`,
            order_id: createData.order.id,
            prefill: {
              name: userProfile?.name || '',
              email,
            },
            theme: { color: '#133329' },
            handler: async (response: Record<string, string>) => {
              try {
                const verifyRes = await fetch('/api/payments/verify', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    mode: 'razorpay',
                    ...response,
                  }),
                });
                const verifyData = await verifyRes.json();
                if (!verifyRes.ok || !verifyData.verified) {
                  throw new Error(verifyData.error || 'Payment verification failed');
                }
                const saved = await placeVerifiedOrder({
                  customerEmail: email,
                  customerName: checkoutName.trim() || userProfile?.name,
                  customerPhone: checkoutPhone.trim(),
                  deliveryAddress: checkoutAddress.trim(),
                  deliveryCity: checkoutCity.trim(),
                  deliveryPincode: checkoutPincode.trim(),
                  subtotalValue,
                  discountValue,
                  totalValue: totalPayable,
                  paymentProvider: 'razorpay',
                  paymentId: verifyData.paymentId,
                  gatewayOrderId: createData.order.id,
                });
                setLastOrderId(saved.id);
                setCompletedOrder(saved);
                setCartOpen(false);
                resolve();
              } catch (err) {
                reject(err);
              }
            },
            modal: {
              ondismiss: () => reject(new Error('Payment cancelled by user')),
            },
          });
          instance.open();
        });
      } else {
        throw new Error(
          createData.error ||
            'Online payment is unavailable. Please configure Razorpay or choose COD.'
        );
      }
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : 'Checkout failed');
    } finally {
      setIsPaying(false);
    }
  };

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

  const jumpToShop = (targetId = 'ecommerce-catalogue') => {
    const el = document.getElementById(targetId);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="glass-alabaster fixed inset-x-0 top-0 z-40 border-b border-[#133329]/10 shadow-[0_4px_24px_-12px_rgba(19,51,41,0.16)] pt-[env(safe-area-inset-top)]"
      >
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-1 px-3 sm:h-16 sm:px-6">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => onJumpToProgress(0)}
            className="group flex shrink-0 items-center gap-2.5 text-left focus:outline-none"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#b9975b]/40 bg-[#133329] font-serif text-xs font-semibold tracking-wider text-[#d4b475] shadow-sm transition group-hover:border-[#d4b475] sm:h-9 sm:w-9 sm:rounded-xl sm:text-sm">
              FH
            </span>
            <div>
              <div className="font-serif text-[12px] font-semibold leading-tight tracking-[0.08em] text-[#133329] sm:text-lg sm:tracking-[0.13em]">
                <span className="sm:hidden">FLORA HUB</span>
                <span className="hidden sm:inline">{showroomConfig.brand.name}</span>
              </div>
              <div className="hidden text-[9px] uppercase tracking-[0.24em] text-[#b9975b] sm:block">
                Architectural Showroom
              </div>
            </div>
          </button>

          {/* Compact Zone Jump Links */}
          <nav
            aria-label="Showroom Zones"
            className="hidden items-center gap-0.5 rounded-full border border-[#133329]/10 bg-white/70 p-1 lg:flex"
          >
            {showroomConfig.zones.map((zone) => {
              const isActive = activeZoneId === zone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => onJumpToProgress(zone.focusProgress)}
                  className={`relative rounded-full px-2.5 py-1 text-[10px] font-medium tracking-[0.1em] uppercase transition-colors ${
                    isActive
                      ? 'text-[#f6f1e9]'
                      : 'text-[#133329]/75 hover:text-[#133329]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-zone"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-full bg-[#133329] shadow-sm"
                    />
                  )}
                  <span className={`mr-1 ${isActive ? 'text-[#d4b475]' : 'text-[#b9975b]'}`}>
                    {zone.indexLabel}
                  </span>
                  {zone.id}
                </button>
              );
            })}
            <span className="mx-0.5 h-3.5 w-[1px] bg-[#133329]/15" />
            <button
              type="button"
              onClick={() => jumpToShop('ecommerce-catalogue')}
              className="rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-[0.1em] uppercase text-[#9c7a3c] transition hover:bg-[#b9975b]/15"
            >
              Shop
            </button>
          </nav>

          {/* Actions: Store (mobile), AI Studio, Admin, Account, Search, Wishlist, Cart */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => jumpToShop('ecommerce-catalogue')}
              className="hidden h-9 items-center rounded-full border border-[#b9975b]/45 bg-[#b9975b]/12 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#133329] transition hover:bg-[#b9975b] hover:text-white sm:flex lg:hidden"
            >
              Store
            </button>

            <button
              type="button"
              aria-label="Open Higgsfield AI Studio"
              onClick={() => setAiStudioOpen(!isAiStudioOpen)}
              className={`hidden h-9 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition sm:flex sm:px-3 ${
                isAiStudioOpen
                  ? 'border-[#b9975b] bg-[#b9975b] text-white'
                  : 'border-[#133329]/20 bg-white/80 text-[#133329] hover:border-[#b9975b]'
              }`}
            >
              <Sparkles
                className={`h-3.5 w-3.5 ${
                  isAiStudioOpen ? 'text-white' : 'text-[#b9975b]'
                }`}
              />
              <span className="hidden md:inline">AI Studio</span>
            </button>

            <button
              type="button"
              aria-label="Admin Console"
              title="Open Studio Admin Panel (#admin)"
              onClick={() => setAdminOpen(true)}
              className={`hidden h-9 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition sm:flex sm:px-3 ${
                isAdminAuthorized
                  ? 'border-[#b9975b]/70 bg-[#133329] text-[#d4b475] shadow-sm hover:bg-[#1e4a3b]'
                  : 'border-[#133329]/20 bg-white/80 text-[#133329] hover:border-[#b9975b] hover:bg-white'
              }`}
            >
              <Shield className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Admin</span>
            </button>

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

            <button
              type="button"
              aria-label="Search Showroom Collection"
              onClick={() => setSearchOpen((prev) => !prev)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#133329]/15 text-[#133329] transition hover:border-[#b9975b] hover:bg-white"
            >
              <Search className="h-4 w-4" />
            </button>

            <motion.button
              type="button"
              aria-label="Wishlist"
              whileTap={{ scale: 0.92 }}
              onClick={() => setWishlistOpen(!isWishlistOpen)}
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#133329]/15 text-[#133329] transition hover:border-[#b9975b] hover:bg-white"
            >
              <Heart className="h-4 w-4" />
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
              whileTap={{ scale: 0.94 }}
              onClick={() => setCartOpen(!isCartOpen)}
              className="relative flex h-9 items-center gap-1.5 rounded-full bg-[#133329] px-3 text-xs font-medium text-[#f6f1e9] transition hover:bg-[#1e4a3b]"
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

        <div className="h-[2px] w-full bg-[#133329]/10">
          <div
            id="showroom-progress-bar"
            className="h-full w-full origin-left bg-[#b9975b]"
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
                    Track Orders ({orders.length})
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
                      <div className="space-y-1.5 rounded-2xl border border-[#133329]/10 bg-white p-3.5 text-xs shadow-sm">
                        <div className="flex justify-between text-[#18221e]/70">
                          <span>Subtotal ({totalCartItems} pcs)</span>
                          <span>
                            {subtotalValue > 0 ? `₹${subtotalValue.toLocaleString('en-IN')}` : 'Custom Quote / Placeholder'}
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
                            {totalPayable > 0 ? `₹${totalPayable.toLocaleString('en-IN')}` : 'Placeholder Total'}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                          placeholder="Coupon code (e.g. FLORA10)"
                          className="flex-1 rounded-full border border-[#133329]/20 bg-white px-3.5 py-2 text-xs focus:border-[#b9975b] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const ok = applyCoupon(couponInput);
                            setCouponMessage(
                              ok
                                ? `Applied ${couponInput.toUpperCase()}`
                                : 'Invalid code (Try FLORA10)'
                            );
                          }}
                          className="rounded-full border border-[#133329] px-4 py-2 text-xs font-medium text-[#133329] transition hover:bg-[#133329] hover:text-white"
                        >
                          Apply
                        </button>
                      </div>
                      {couponMessage && (
                        <div className="text-[11px] text-[#b9975b]">{couponMessage}</div>
                      )}
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setPaymentMethod('cod');
                            setCheckoutError(null);
                          }}
                          className={`rounded-2xl border px-3 py-3 text-left transition ${
                            paymentMethod === 'cod'
                              ? 'border-[#133329] bg-[#133329] text-white'
                              : 'border-[#133329]/15 bg-white text-[#133329]'
                          }`}
                        >
                          <div className="text-xs font-semibold">Cash on Delivery</div>
                          <div className={`mt-1 text-[10px] ${paymentMethod === 'cod' ? 'text-[#d4b475]' : 'text-[#18221e]/55'}`}>
                            Pay when delivered
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPaymentMethod('razorpay');
                            setCheckoutError(null);
                          }}
                          className={`rounded-2xl border px-3 py-3 text-left transition ${
                            paymentMethod === 'razorpay'
                              ? 'border-[#133329] bg-[#133329] text-white'
                              : 'border-[#133329]/15 bg-white text-[#133329]'
                          }`}
                        >
                          <div className="text-xs font-semibold">Pay Online</div>
                          <div className={`mt-1 text-[10px] ${paymentMethod === 'razorpay' ? 'text-[#d4b475]' : 'text-[#18221e]/55'}`}>
                            {razorpayAvailable ? 'UPI / Cards / Netbanking' : 'Razorpay setup pending'}
                          </div>
                        </button>
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <input
                          type="text"
                          value={checkoutName}
                          onChange={(e) => setCheckoutName(e.target.value)}
                          placeholder="Full Name"
                          className="sm:col-span-2 w-full rounded-full border border-[#133329]/20 bg-white px-3.5 py-2 text-xs focus:border-[#b9975b] focus:outline-none"
                        />
                        <input
                          type="email"
                          value={checkoutEmail}
                          onChange={(e) => setCheckoutEmail(e.target.value)}
                          placeholder="Email Address"
                          className="w-full rounded-full border border-[#133329]/20 bg-white px-3.5 py-2 text-xs focus:border-[#b9975b] focus:outline-none"
                        />
                        <input
                          type="tel"
                          inputMode="numeric"
                          value={checkoutPhone}
                          onChange={(e) => setCheckoutPhone(e.target.value)}
                          placeholder="Phone Number"
                          className="w-full rounded-full border border-[#133329]/20 bg-white px-3.5 py-2 text-xs focus:border-[#b9975b] focus:outline-none"
                        />
                        <textarea
                          value={checkoutAddress}
                          onChange={(e) => setCheckoutAddress(e.target.value)}
                          placeholder="Full Delivery Address"
                          rows={2}
                          className="sm:col-span-2 w-full resize-none rounded-2xl border border-[#133329]/20 bg-white px-3.5 py-2 text-xs focus:border-[#b9975b] focus:outline-none"
                        />
                        <input
                          type="text"
                          value={checkoutCity}
                          onChange={(e) => setCheckoutCity(e.target.value)}
                          placeholder="City"
                          className="w-full rounded-full border border-[#133329]/20 bg-white px-3.5 py-2 text-xs focus:border-[#b9975b] focus:outline-none"
                        />
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={checkoutPincode}
                          onChange={(e) => setCheckoutPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                          placeholder="Pincode"
                          className="w-full rounded-full border border-[#133329]/20 bg-white px-3.5 py-2 text-xs focus:border-[#b9975b] focus:outline-none"
                        />
                      </div>
                      {checkoutError && (
                        <div className="text-[11px] text-red-600">{checkoutError}</div>
                      )}
                      {!userProfile && (
                        <button
                          type="button"
                          onClick={() => {
                            setCartOpen(false);
                            openAuthModal('login');
                          }}
                          className="flex w-full items-center justify-center rounded-full border border-[#133329]/20 bg-white py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#133329]"
                        >
                          Sign In to Place Order
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={isPaying || !userProfile}
                        onClick={handleCheckout}
                        className="flex w-full items-center justify-center gap-2 rounded-full bg-[#133329] py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#f6f1e9] shadow-md transition hover:bg-[#1e4a3b] disabled:opacity-60"
                      >
                        <CreditCard className="h-3.5 w-3.5 text-[#d4b475]" />
                        {isPaying
                          ? 'Processing Order...'
                          : subtotalValue > 0
                            ? paymentMethod === 'cod'
                              ? `Place COD Order${appliedCoupon ? ` • ${appliedCoupon}` : ''}`
                              : `Pay Online${appliedCoupon ? ` • ${appliedCoupon}` : ''}`
                            : 'Request Quote Instead'}
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1">
                  {orders.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[#133329]/20 bg-white/60 py-10 text-center text-xs text-[#18221e]/65">
                      No orders placed yet. Your checkout history will appear here.
                    </div>
                  ) : (
                    orders.map((ord) => (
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
