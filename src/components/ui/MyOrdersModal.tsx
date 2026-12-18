import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CreditCard,
  Download,
  Lock,
  MapPin,
  Package,
  Search,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import { useShowroomStore, type OrderRecord } from '../../store/useShowroomStore';
import { downloadOrderBill } from '../../utils/orderBillPdf';
import { filterOrdersForUser } from '../../utils/orderFilters';
import { ProductThumbnail } from './ProductThumbnail';

type OrderBucketFilter = 'All' | 'Active' | 'Delivered' | 'Cancelled';

const TRACKING_STAGES = [
  'Confirmed',
  'In Fabrication',
  'Out for Delivery',
  'Delivered',
] as const;

function getTrackingStageIndex(status: OrderRecord['status']): number {
  if (status === 'Cancelled') return -1;
  const normalized =
    status === 'Payment Verified' || status === 'Confirmed (Placeholder)'
      ? 'Confirmed'
      : status === 'In Fabrication (Placeholder)'
        ? 'In Fabrication'
        : status === 'Dispatched'
          ? 'Out for Delivery'
          : status;
  return Math.max(
    0,
    TRACKING_STAGES.indexOf(normalized as (typeof TRACKING_STAGES)[number])
  );
}

function formatOrderDate(order: OrderRecord): string {
  if (order.createdAtMs) {
    return new Date(order.createdAtMs).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }
  return order.createdAt || 'Recent';
}

export function MyOrdersModal() {
  const isOrdersOpen = useShowroomStore((s) => s.isOrdersOpen);
  const setOrdersOpen = useShowroomStore((s) => s.setOrdersOpen);
  const openAuthModal = useShowroomStore((s) => s.openAuthModal);
  const setSelectedProduct = useShowroomStore((s) => s.setSelectedProduct);
  const userProfile = useShowroomStore((s) => s.userProfile);
  const orders = useShowroomStore((s) => s.orders);
  const ordersSyncError = useShowroomStore((s) => s.ordersSyncError);

  const [queryText, setQueryText] = useState('');
  const [bucketFilter, setBucketFilter] = useState<OrderBucketFilter>('All');

  useEffect(() => {
    if (!isOrdersOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOrdersOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOrdersOpen, setOrdersOpen]);

  const myOrders = useMemo(
    () => filterOrdersForUser(orders, userProfile),
    [orders, userProfile]
  );

  const stats = useMemo(() => {
    let activeCount = 0;
    let totalSpent = 0;
    for (const ord of myOrders) {
      if (ord.status !== 'Delivered' && ord.status !== 'Cancelled') {
        activeCount += 1;
      }
      if (ord.status !== 'Cancelled') {
        totalSpent += ord.totalValue || 0;
      }
    }
    return { total: myOrders.length, activeCount, totalSpent };
  }, [myOrders]);

  const filteredOrders = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return myOrders.filter((ord) => {
      if (bucketFilter === 'Delivered' && ord.status !== 'Delivered') return false;
      if (bucketFilter === 'Cancelled' && ord.status !== 'Cancelled') return false;
      if (
        bucketFilter === 'Active' &&
        (ord.status === 'Delivered' || ord.status === 'Cancelled')
      ) {
        return false;
      }
      if (!q) return true;
      const itemMatch = (ord.items || []).some(
        (entry) =>
          entry.product?.name?.toLowerCase().includes(q) ||
          entry.product?.sku?.toLowerCase().includes(q)
      );
      return (
        (ord.id || '').toLowerCase().includes(q) ||
        (ord.status || '').toLowerCase().includes(q) ||
        itemMatch
      );
    });
  }, [myOrders, bucketFilter, queryText]);

  const jumpToCatalogue = () => {
    setOrdersOpen(false);
    const el = document.getElementById('ecommerce-catalogue');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <AnimatePresence>
      {isOrdersOpen && (
        <motion.div
          key="my-orders-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOrdersOpen(false)}
          className="fixed inset-0 z-[75] flex items-center justify-center bg-[#0b1f19]/65 p-2 backdrop-blur-md sm:p-6"
        >
          <motion.div
            key="my-orders-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="My Orders"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[#b9975b]/30 bg-[#f6f1e9] text-[#18221e] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 bg-[#133329] px-5 py-4 text-white sm:px-7 sm:py-5">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#d4b475]/50 bg-[#FEF8EC] p-1 shadow-md">
                  <img
                    src="/flora-logo.jpg"
                    alt="Flora Interiors Hub"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#d4b475]">
                    <Sparkles className="h-3.5 w-3.5" />
                    Client Order Atelier
                  </div>
                  <h2 className="mt-1 font-serif text-2xl font-medium sm:text-3xl">
                    My Orders {userProfile ? `(${myOrders.length})` : ''}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close My Orders"
                onClick={() => setOrdersOpen(false)}
                className="rounded-full p-2 text-white/80 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {!userProfile ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 py-14 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#133329] text-[#d4b475] shadow-lg">
                  <Lock className="h-7 w-7" />
                </div>
                <h3 className="mt-5 font-serif text-2xl font-medium text-[#133329] sm:text-3xl">
                  Sign In to View Your Orders
                </h3>
                <p className="mt-2 max-w-md text-xs leading-relaxed text-[#18221e]/70">
                  Track fabrication &amp; delivery stages, review itemized order details, and download GST/showroom bills for your purchases.
                </p>
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#133329] px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#f6f1e9] shadow-md transition hover:bg-[#1e4a3b]"
                >
                  Sign In / Create Account
                  <ArrowRight className="h-4 w-4 text-[#d4b475]" />
                </button>
              </div>
            ) : (
              <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
                {/* Summary strip */}
                <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
                  <div className="rounded-2xl border border-[#133329]/10 bg-white p-3.5 shadow-sm">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#18221e]/55">
                      Total Orders
                    </p>
                    <p className="mt-1 font-serif text-2xl font-semibold text-[#133329]">
                      {stats.total}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#133329]/10 bg-white p-3.5 shadow-sm">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#18221e]/55">
                      In Progress
                    </p>
                    <p className="mt-1 font-serif text-2xl font-semibold text-[#9b7a3d]">
                      {stats.activeCount}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#133329]/10 bg-white p-3.5 shadow-sm">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#18221e]/55">
                      Order Value
                    </p>
                    <p className="mt-1 truncate font-serif text-xl font-semibold text-[#133329] sm:text-2xl">
                      ₹{stats.totalSpent.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                {/* Search & Filter */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#133329]/10 bg-white p-3 shadow-sm">
                  <div className="relative min-w-[200px] flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#133329]/45" />
                    <input
                      type="text"
                      value={queryText}
                      onChange={(e) => setQueryText(e.target.value)}
                      placeholder="Search by Order ID, product name, or SKU..."
                      className="w-full rounded-xl border border-[#133329]/12 bg-[#f6f1e9]/60 py-2 pl-9 pr-3 text-xs text-[#18221e] placeholder:text-[#18221e]/45 focus:border-[#b9975b] focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(['All', 'Active', 'Delivered', 'Cancelled'] as const).map(
                      (bucket) => (
                        <button
                          key={bucket}
                          type="button"
                          onClick={() => setBucketFilter(bucket)}
                          className={`rounded-full px-3 py-1.5 text-[11px] font-medium transition ${
                            bucketFilter === bucket
                              ? 'bg-[#133329] text-[#f6f1e9]'
                              : 'border border-[#133329]/15 bg-[#f6f1e9]/60 text-[#133329]/75 hover:border-[#b9975b]'
                          }`}
                        >
                          {bucket}
                        </button>
                      )
                    )}
                  </div>
                </div>

                {ordersSyncError && (
                  <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                    <strong>Unable to refresh orders:</strong> {ordersSyncError}
                  </div>
                )}

                {filteredOrders.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#133329]/20 bg-white/75 px-6 py-12 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#133329]/8 text-[#b9975b]">
                      <Package className="h-5 w-5" />
                    </div>
                    <h3 className="mt-3 font-serif text-xl font-medium text-[#133329]">
                      {myOrders.length === 0
                        ? 'No Orders Placed Yet'
                        : 'No Orders Match Your Filter'}
                    </h3>
                    <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#18221e]/65">
                      {myOrders.length === 0
                        ? 'Explore our marble slabs, modular kitchens, lighting, and furniture — your placed orders and bills will appear here.'
                        : 'Try clearing the search query or switching back to "All".'}
                    </p>
                    <button
                      type="button"
                      onClick={jumpToCatalogue}
                      className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#133329] px-5 py-2.5 text-xs font-medium text-[#f6f1e9] transition hover:bg-[#1e4a3b]"
                    >
                      Explore Supply Catalogue
                      <ArrowRight className="h-3.5 w-3.5 text-[#d4b475]" />
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredOrders.map((ord) => {
                      const stageIndex = getTrackingStageIndex(ord.status);
                      const items = Array.isArray(ord.items) ? ord.items : [];
                      return (
                        <div
                          key={ord.id}
                          className="overflow-hidden rounded-2xl border border-[#133329]/12 bg-white shadow-sm"
                        >
                          {/* Order Card Top Bar */}
                          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#133329]/10 bg-[#133329]/[0.03] px-4 py-3.5 sm:px-5">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-serif text-lg font-semibold text-[#133329]">
                                  {ord.id}
                                </span>
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                                    ord.status === 'Cancelled'
                                      ? 'bg-red-100 text-red-700'
                                      : ord.status === 'Delivered'
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-[#133329] text-[#d4b475]'
                                  }`}
                                >
                                  {ord.status}
                                </span>
                                {ord.paymentProvider && (
                                  <span className="inline-flex items-center gap-1 rounded-full border border-[#133329]/12 bg-white px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[#133329]/80">
                                    <CreditCard className="h-3 w-3 text-[#b9975b]" />
                                    {ord.paymentProvider === 'cod'
                                      ? 'Cash on Delivery'
                                      : 'Razorpay'}
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 text-[11px] text-[#18221e]/60">
                                Placed on {formatOrderDate(ord)}
                                {ord.paymentId ? ` • Payment Ref: ${ord.paymentId}` : ''}
                              </p>
                            </div>

                            <div className="flex items-center gap-2.5">
                              <div className="text-right">
                                <div className="text-[10px] uppercase tracking-wider text-[#18221e]/50">
                                  Total
                                </div>
                                <div className="font-serif text-xl font-semibold text-[#133329]">
                                  ₹{(ord.totalValue || 0).toLocaleString('en-IN')}
                                </div>
                              </div>
                              {items.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() => downloadOrderBill(ord)}
                                  className="inline-flex items-center gap-1.5 rounded-full border border-[#133329]/20 bg-white px-3.5 py-2 text-[11px] font-semibold text-[#133329] transition hover:border-[#b9975b] hover:bg-[#f6f1e9]"
                                >
                                  <Download className="h-3.5 w-3.5 text-[#b9975b]" />
                                  Bill PDF
                                </button>
                              )}
                            </div>
                          </div>

                          {/* 4-Stage Progress Bar */}
                          {stageIndex >= 0 && (
                            <div className="border-b border-[#133329]/8 px-4 py-3.5 sm:px-5">
                              <div className="grid grid-cols-4 gap-2">
                                {TRACKING_STAGES.map((stage, idx) => {
                                  const active = idx <= stageIndex;
                                  return (
                                    <div key={stage} className="space-y-1.5">
                                      <div
                                        className={`h-1.5 rounded-full transition-colors ${
                                          active ? 'bg-[#133329]' : 'bg-[#ebe2d3]'
                                        }`}
                                      />
                                      <div className="flex items-center gap-1">
                                        {idx === 2 && active && (
                                          <Truck className="h-3 w-3 shrink-0 text-[#b9975b]" />
                                        )}
                                        <span
                                          className={`text-[10px] leading-tight ${
                                            active
                                              ? 'font-semibold text-[#133329]'
                                              : 'text-[#18221e]/45'
                                          }`}
                                        >
                                          {stage}
                                        </span>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* Order Items */}
                          <div className="divide-y divide-[#133329]/8 px-4 sm:px-5">
                            {items.map((entry, idx) => {
                              const item = entry.product;
                              const unitPrice = item?.pricePlaceholderValue || 0;
                              return (
                                <div
                                  key={`${ord.id}-${item?.id || idx}`}
                                  className="flex items-center justify-between gap-3 py-3 text-xs"
                                >
                                  <div className="flex min-w-0 items-center gap-3">
                                    {item && (
                                      <ProductThumbnail
                                        productId={item.id}
                                        zoneId={item.zoneId}
                                        inspectPreset={item.inspectPreset}
                                        imageUrl={item.imageUrl}
                                        alt={item.name}
                                        categoryLabel={item.category}
                                        onClick={() => {
                                          setOrdersOpen(false);
                                          setSelectedProduct(item);
                                        }}
                                        className="h-12 w-12 shrink-0 rounded-xl"
                                      />
                                    )}
                                    <div className="min-w-0">
                                      <p className="truncate font-medium text-[#133329]">
                                        {item?.name || 'Showroom Product'}
                                      </p>
                                      <p className="mt-0.5 text-[11px] text-[#18221e]/60">
                                        {item?.sku ? `${item.sku} • ` : ''}
                                        Qty: {entry.quantity}
                                        {unitPrice > 0
                                          ? ` • ₹${unitPrice.toLocaleString('en-IN')} each`
                                          : ''}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="shrink-0 font-semibold text-[#133329]">
                                    ₹{(unitPrice * entry.quantity).toLocaleString('en-IN')}
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* Delivery & Discount Footer */}
                          {(ord.deliveryAddress ||
                            (ord.discountValue && ord.discountValue > 0)) && (
                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#133329]/8 bg-[#f6f1e9]/60 px-4 py-2.5 text-[11px] text-[#18221e]/70 sm:px-5">
                              {ord.deliveryAddress ? (
                                <div className="flex items-start gap-1.5">
                                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#b9975b]" />
                                  <span>
                                    {ord.customerName ? `${ord.customerName} • ` : ''}
                                    {ord.deliveryAddress}
                                    {ord.deliveryCity ? `, ${ord.deliveryCity}` : ''}
                                    {ord.deliveryPincode ? ` - ${ord.deliveryPincode}` : ''}
                                    {ord.customerPhone ? ` (${ord.customerPhone})` : ''}
                                  </span>
                                </div>
                              ) : (
                                <span />
                              )}
                              {ord.discountValue && ord.discountValue > 0 ? (
                                <span className="font-medium text-[#8c6e37]">
                                  {ord.couponCode ? `${ord.couponCode}: ` : 'Discount: '}
                                  -₹{ord.discountValue.toLocaleString('en-IN')}
                                </span>
                              ) : null}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
