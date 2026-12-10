import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  CloudUpload,
  CreditCard,
  Download,
  IndianRupee,
  MessageSquareText,
  Package,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import type { ProductItem } from '../../config/showroomConfig';
import type { EnquiryRecord } from '../../services/firestoreShop';
import type { OrderRecord } from '../../store/useShowroomStore';

type AnalyticsRange = '7d' | '30d' | '90d' | 'all';

interface AdminAnalyticsViewProps {
  products: ProductItem[];
  orders: OrderRecord[];
  enquiries: EnquiryRecord[];
  wishlistCount: number;
  seedingState: 'idle' | 'saving' | 'done' | 'error';
  seedError: string | null;
  onSeedCatalog: () => Promise<void>;
  onRestockProduct: (productId: string, delta: number) => void;
  onJumpToTab: (tab: 'products' | 'orders' | 'enquiries') => void;
}

function getOrderTimestampMs(order: OrderRecord): number {
  if (typeof order.createdAtMs === 'number' && order.createdAtMs > 0) {
    return order.createdAtMs;
  }
  const parsed = Date.parse(order.createdAt);
  return Number.isFinite(parsed) ? parsed : Date.now();
}

export function AdminAnalyticsView({
  products,
  orders,
  enquiries,
  wishlistCount,
  seedingState,
  seedError,
  onSeedCatalog,
  onRestockProduct,
  onJumpToTab,
}: AdminAnalyticsViewProps) {
  const [range, setRange] = useState<AnalyticsRange>('30d');
  const [hoveredBucketIdx, setHoveredBucketIdx] = useState<number | null>(null);

  const nowMs = Date.now();
  const rangeCutoffMs = useMemo(() => {
    if (range === 'all') return 0;
    const days = range === '7d' ? 7 : range === '30d' ? 30 : 90;
    return nowMs - days * 24 * 60 * 60 * 1000;
  }, [range, nowMs]);

  const scopedOrders = useMemo(() => {
    if (range === 'all') return orders;
    return orders.filter((o) => getOrderTimestampMs(o) >= rangeCutoffMs);
  }, [orders, range, rangeCutoffMs]);

  const scopedEnquiries = useMemo(() => {
    if (range === 'all') return enquiries;
    return enquiries.filter((e) => (e.createdAtMs || nowMs) >= rangeCutoffMs);
  }, [enquiries, range, rangeCutoffMs, nowMs]);

  const salesMetrics = useMemo(() => {
    let grossRevenue = 0;
    let totalDiscount = 0;
    let razorpayRevenue = 0;
    let unitsSold = 0;
    let cancelledCount = 0;
    let fulfilledCount = 0;
    const couponCounts = new Map<string, number>();

    for (const ord of scopedOrders) {
      if (ord.status === 'Cancelled') {
        cancelledCount += 1;
        continue;
      }
      const orderVal =
        ord.totalValue && ord.totalValue > 0
          ? ord.totalValue
          : ord.items.reduce(
              (s, entry) =>
                s + (entry.product.pricePlaceholderValue || 0) * entry.quantity,
              0
            );
      grossRevenue += orderVal;
      totalDiscount += ord.discountValue || 0;
      if (ord.paymentProvider === 'razorpay') razorpayRevenue += orderVal;
      if (ord.status === 'Delivered' || ord.status === 'Dispatched') {
        fulfilledCount += 1;
      }
      if (ord.couponCode) {
        couponCounts.set(
          ord.couponCode,
          (couponCounts.get(ord.couponCode) || 0) + 1
        );
      }
      for (const item of ord.items) {
        unitsSold += item.quantity || 1;
      }
    }

    const activeOrdersCount = Math.max(0, scopedOrders.length - cancelledCount);
    const averageOrderValue =
      activeOrdersCount > 0 ? Math.round(grossRevenue / activeOrdersCount) : 0;
    const fulfillmentRate =
      activeOrdersCount > 0
        ? Math.round((fulfilledCount / activeOrdersCount) * 100)
        : 0;

    return {
      grossRevenue,
      totalDiscount,
      razorpayRevenue,
      unitsSold,
      cancelledCount,
      activeOrdersCount,
      averageOrderValue,
      fulfillmentRate,
      couponList: Array.from(couponCounts.entries()).sort((a, b) => b[1] - a[1]),
    };
  }, [scopedOrders]);

  const inventoryMetrics = useMemo(() => {
    let totalStock = 0;
    let pricedCatalogValue = 0;
    const lowStock: ProductItem[] = [];

    for (const p of products) {
      totalStock += p.stock;
      if (p.pricePlaceholderValue > 0) {
        pricedCatalogValue += p.pricePlaceholderValue * p.stock;
      }
      if (p.stock <= 5) {
        lowStock.push(p);
      }
    }
    lowStock.sort((a, b) => a.stock - b.stock);

    return { totalStock, pricedCatalogValue, lowStock };
  }, [products]);

  const leadMetrics = useMemo(() => {
    let tradeCount = 0;
    let swatchBoxCount = 0;
    let progressedCount = 0;

    for (const enq of scopedEnquiries) {
      if (enq.clientRole === 'Interior Designer / Trade') tradeCount += 1;
      if (enq.type === 'swatch-box') swatchBoxCount += 1;
      if (enq.status !== 'New') progressedCount += 1;
    }

    return {
      total: scopedEnquiries.length,
      tradeCount,
      homeownerCount: Math.max(0, scopedEnquiries.length - tradeCount),
      swatchBoxCount,
      progressedCount,
    };
  }, [scopedEnquiries]);

  // Daily Sales Trend Chart (last 7 days or period buckets)
  const trendBuckets = useMemo(() => {
    const bucketCount = range === '7d' ? 7 : 10;
    const spanDays = range === '90d' ? 90 : range === '30d' ? 30 : 7;
    const bucketSpanMs = (spanDays * 24 * 60 * 60 * 1000) / bucketCount;
    const startMs = nowMs - spanDays * 24 * 60 * 60 * 1000;

    const buckets = Array.from({ length: bucketCount }, (_, i) => {
      const endTs = startMs + (i + 1) * bucketSpanMs;
      const d = new Date(endTs);
      const label = d.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
      });
      return { label, revenue: 0, orderCount: 0 };
    });

    for (const ord of scopedOrders) {
      if (ord.status === 'Cancelled') continue;
      const ts = getOrderTimestampMs(ord);
      const idx = Math.min(
        bucketCount - 1,
        Math.max(0, Math.floor((ts - startMs) / bucketSpanMs))
      );
      const val =
        ord.totalValue && ord.totalValue > 0
          ? ord.totalValue
          : ord.items.reduce(
              (s, entry) =>
                s + (entry.product.pricePlaceholderValue || 0) * entry.quantity,
              0
            );
      buckets[idx].revenue += val;
      buckets[idx].orderCount += 1;
    }

    const maxRevenue = Math.max(1, ...buckets.map((b) => b.revenue));
    const maxOrders = Math.max(1, ...buckets.map((b) => b.orderCount));
    return { buckets, maxRevenue, maxOrders };
  }, [scopedOrders, range, nowMs]);

  // Category & Product Performance
  const { categoryStats, topProducts } = useMemo(() => {
    const catMap = new Map<
      string,
      { category: string; skus: number; stock: number; unitsSold: number; sales: number }
    >();
    const prodSalesMap = new Map<
      string,
      { product: ProductItem; unitsSold: number; sales: number }
    >();

    for (const p of products) {
      const cat = catMap.get(p.category) || {
        category: p.category,
        skus: 0,
        stock: 0,
        unitsSold: 0,
        sales: 0,
      };
      cat.skus += 1;
      cat.stock += p.stock;
      catMap.set(p.category, cat);
      prodSalesMap.set(p.id, { product: p, unitsSold: 0, sales: 0 });
    }

    for (const ord of scopedOrders) {
      if (ord.status === 'Cancelled') continue;
      for (const entry of ord.items) {
        const lineValue =
          (entry.product.pricePlaceholderValue || 0) * entry.quantity;
        const cat = catMap.get(entry.product.category) || {
          category: entry.product.category,
          skus: 1,
          stock: entry.product.stock,
          unitsSold: 0,
          sales: 0,
        };
        cat.unitsSold += entry.quantity;
        cat.sales += lineValue;
        catMap.set(entry.product.category, cat);

        const existingProd = prodSalesMap.get(entry.product.id) || {
          product: entry.product,
          unitsSold: 0,
          sales: 0,
        };
        existingProd.unitsSold += entry.quantity;
        existingProd.sales += lineValue;
        prodSalesMap.set(entry.product.id, existingProd);
      }
    }

    const catList = Array.from(catMap.values()).sort(
      (a, b) => b.sales - a.sales || b.unitsSold - a.unitsSold || b.stock - a.stock
    );
    const rankedProducts = Array.from(prodSalesMap.values())
      .sort(
        (a, b) =>
          b.sales - a.sales ||
          b.unitsSold - a.unitsSold ||
          Number(Boolean(b.product.bestSeller || b.product.featured)) -
            Number(Boolean(a.product.bestSeller || a.product.featured))
      )
      .slice(0, 6);

    return { categoryStats: catList, topProducts: rankedProducts };
  }, [products, scopedOrders]);

  // Order Pipeline Status Counts
  const pipelineStages = useMemo(() => {
    const counts = {
      pendingOrConfirmed: 0,
      fabrication: 0,
      dispatched: 0,
      delivered: 0,
      cancelled: 0,
    };
    for (const ord of scopedOrders) {
      if (ord.status === 'Delivered') counts.delivered += 1;
      else if (ord.status === 'Dispatched') counts.dispatched += 1;
      else if (
        ord.status === 'In Fabrication' ||
        ord.status === 'In Fabrication (Placeholder)'
      ) {
        counts.fabrication += 1;
      } else if (ord.status === 'Cancelled') {
        counts.cancelled += 1;
      } else {
        counts.pendingOrConfirmed += 1;
      }
    }
    const total = Math.max(1, scopedOrders.length);
    return {
      totalCount: scopedOrders.length,
      segments: [
        {
          label: 'Verified / Confirmed',
          count: counts.pendingOrConfirmed,
          pct: Math.round((counts.pendingOrConfirmed / total) * 100),
          color: 'bg-[#133329]',
        },
        {
          label: 'In Fabrication',
          count: counts.fabrication,
          pct: Math.round((counts.fabrication / total) * 100),
          color: 'bg-[#b9975b]',
        },
        {
          label: 'Dispatched',
          count: counts.dispatched,
          pct: Math.round((counts.dispatched / total) * 100),
          color: 'bg-[#2c6e58]',
        },
        {
          label: 'Delivered',
          count: counts.delivered,
          pct: Math.round((counts.delivered / total) * 100),
          color: 'bg-emerald-600',
        },
        {
          label: 'Cancelled',
          count: counts.cancelled,
          pct: Math.round((counts.cancelled / total) * 100),
          color: 'bg-red-400',
        },
      ],
    };
  }, [scopedOrders]);

  const handleExportCsv = () => {
    const lines: string[] = [
      'Section,ID/SKU,Name/Client,Category/Status,Units/Items,Revenue/Stock,Date',
    ];
    for (const ord of scopedOrders) {
      const units = ord.items.reduce((s, i) => s + i.quantity, 0);
      lines.push(
        `Order,"${ord.id}","${ord.customerEmail}","${ord.status}",${units},${ord.totalValue || 0},"${ord.createdAt}"`
      );
    }
    for (const item of topProducts) {
      lines.push(
        `TopProduct,"${item.product.sku}","${item.product.name.replace(/"/g, '""')}","${item.product.category}",${item.unitsSold},${item.sales},"Stock:${item.product.stock}"`
      );
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `flora-hub-analytics-${range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // SVG polyline geometry for sales curve
  const chartGeom = useMemo(() => {
    const width = 620;
    const height = 160;
    const padX = 20;
    const padY = 18;
    const innerW = width - padX * 2;
    const innerH = height - padY * 2;
    const useOrdersAxis = salesMetrics.grossRevenue === 0;

    const pts = trendBuckets.buckets.map((b, i) => {
      const ratioX =
        trendBuckets.buckets.length > 1
          ? i / (trendBuckets.buckets.length - 1)
          : 0.5;
      const val = useOrdersAxis ? b.orderCount : b.revenue;
      const maxVal = useOrdersAxis
        ? trendBuckets.maxOrders
        : trendBuckets.maxRevenue;
      const ratioY = val / Math.max(1, maxVal);
      return {
        x: Math.round((padX + ratioX * innerW) * 10) / 10,
        y: Math.round((padY + innerH - ratioY * innerH) * 10) / 10,
        bucket: b,
      };
    });

    const linePath = pts
      .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`)
      .join(' ');
    const areaPath =
      pts.length > 0
        ? `${linePath} L ${pts[pts.length - 1].x} ${height - padY} L ${pts[0].x} ${height - padY} Z`
        : '';

    return { width, height, pts, linePath, areaPath, useOrdersAxis };
  }, [trendBuckets, salesMetrics.grossRevenue]);

  const maxCatMetric = Math.max(
    1,
    ...categoryStats.map((c) =>
      salesMetrics.grossRevenue > 0 ? c.sales : c.stock
    )
  );

  return (
    <div className="space-y-6">
      {/* Top Toolbar: Range Filter + CSV Export */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#133329]/10 bg-white px-4 py-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#133329]/55">
            Period:
          </span>
          {(
            [
              { id: '7d', label: '7 Days' },
              { id: '30d', label: '30 Days' },
              { id: '90d', label: '90 Days' },
              { id: 'all', label: 'All Time' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setRange(opt.id)}
              className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                range === opt.id
                  ? 'text-[#f6f1e9]'
                  : 'text-[#133329]/70 hover:bg-[#f6f1e9]'
              }`}
            >
              {range === opt.id && (
                <motion.span
                  layoutId="analytics-range-pill"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  className="absolute inset-0 -z-0 rounded-full bg-[#133329]"
                />
              )}
              <span className="relative z-10">{opt.label}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#133329]/20 bg-[#f6f1e9] px-4 py-1.5 text-xs font-medium text-[#133329] transition hover:border-[#b9975b] hover:bg-white"
        >
          <Download className="h-3.5 w-3.5 text-[#b9975b]" />
          Export Sales CSV
        </button>
      </div>

      {/* 6 Executive KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[
          {
            label: 'Gross Sales Revenue',
            value:
              salesMetrics.grossRevenue > 0
                ? `₹${salesMetrics.grossRevenue.toLocaleString('en-IN')}`
                : '₹0 (Quote / Placeholder)',
            sub:
              salesMetrics.totalDiscount > 0
                ? `Coupon discounts: ₹${salesMetrics.totalDiscount.toLocaleString('en-IN')}`
                : `Verified Razorpay: ₹${salesMetrics.razorpayRevenue.toLocaleString('en-IN')}`,
            icon: IndianRupee,
            onClick: () => onJumpToTab('orders'),
          },
          {
            label: 'Orders & Average Value',
            value: `${scopedOrders.length} Orders`,
            sub:
              salesMetrics.averageOrderValue > 0
                ? `AOV ₹${salesMetrics.averageOrderValue.toLocaleString('en-IN')} • ${salesMetrics.unitsSold} units sold`
                : `${salesMetrics.unitsSold} units ordered • ${salesMetrics.cancelledCount} cancelled`,
            icon: ShoppingBag,
            onClick: () => onJumpToTab('orders'),
          },
          {
            label: 'Fulfillment Completion',
            value: `${salesMetrics.fulfillmentRate}%`,
            sub: `${pipelineStages.segments[2].count + pipelineStages.segments[3].count} dispatched or delivered`,
            icon: TrendingUp,
            onClick: () => onJumpToTab('orders'),
          },
          {
            label: 'Inventory & Valuation',
            value: `${inventoryMetrics.totalStock} Units`,
            sub:
              inventoryMetrics.pricedCatalogValue > 0
                ? `Stock value ~₹${inventoryMetrics.pricedCatalogValue.toLocaleString('en-IN')} (${products.length} SKUs)`
                : `${products.length} active SKUs • ${inventoryMetrics.lowStock.length} low stock`,
            icon: Package,
            onClick: () => onJumpToTab('products'),
          },
          {
            label: 'Leads, BOQ & Swatches',
            value: `${leadMetrics.total} Enquiries`,
            sub: `${leadMetrics.tradeCount} Trade • ${leadMetrics.swatchBoxCount} Swatch Boxes • ${leadMetrics.progressedCount} actioned`,
            icon: MessageSquareText,
            onClick: () => onJumpToTab('enquiries'),
          },
          {
            label: 'Live Demand Signals',
            value: `${wishlistCount} Saved`,
            sub: `Active session wishlist items • ${salesMetrics.couponList.length} active promo codes used`,
            icon: Award,
            onClick: () => onJumpToTab('products'),
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={kpi.onClick}
              className="group rounded-2xl border border-[#133329]/10 bg-white p-5 text-left shadow-sm transition hover:border-[#b9975b]/60 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#18221e]/55">
                  {kpi.label}
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#f6f1e9] text-[#b9975b] transition group-hover:bg-[#133329] group-hover:text-[#d4b475]">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-2 font-serif text-2xl font-semibold text-[#133329] sm:text-3xl">
                {kpi.value}
              </div>
              <p className="mt-1 text-[11px] text-[#18221e]/60">{kpi.sub}</p>
            </button>
          );
        })}
      </div>

      {/* Revenue Trend Curve + Order Pipeline Funnel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* SVG Trend Chart */}
        <div className="rounded-2xl border border-[#133329]/10 bg-white p-6 shadow-sm lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#b9975b]">
                Sales Trajectory
              </p>
              <h4 className="font-serif text-xl font-medium text-[#133329]">
                {chartGeom.useOrdersAxis
                  ? 'Order Volume Over Time'
                  : 'Revenue Performance Over Time'}
              </h4>
            </div>
            {hoveredBucketIdx !== null && chartGeom.pts[hoveredBucketIdx] ? (
              <div className="rounded-full bg-[#133329] px-3 py-1 text-[11px] text-[#f6f1e9]">
                {chartGeom.pts[hoveredBucketIdx].bucket.label}:{' '}
                <strong className="text-[#d4b475]">
                  ₹
                  {chartGeom.pts[hoveredBucketIdx].bucket.revenue.toLocaleString(
                    'en-IN'
                  )}
                </strong>{' '}
                ({chartGeom.pts[hoveredBucketIdx].bucket.orderCount} orders)
              </div>
            ) : (
              <span className="text-[11px] text-[#18221e]/55">
                Hover points for daily totals
              </span>
            )}
          </div>

          <div className="mt-4 overflow-hidden rounded-xl border border-[#133329]/8 bg-[#f6f1e9]/45 p-3">
            <svg
              viewBox={`0 0 ${chartGeom.width} ${chartGeom.height}`}
              className="h-44 w-full overflow-visible"
              role="img"
              aria-label="Sales performance trend chart"
            >
              <defs>
                <linearGradient id="floraSalesGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#133329" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#133329" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {[0.25, 0.5, 0.75, 1].map((g) => {
                const y = 18 + (chartGeom.height - 36) * (1 - g);
                return (
                  <line
                    key={g}
                    x1={20}
                    x2={chartGeom.width - 20}
                    y1={y}
                    y2={y}
                    stroke="#133329"
                    strokeOpacity={0.08}
                    strokeDasharray="4 4"
                  />
                );
              })}

              {chartGeom.areaPath && (
                <path d={chartGeom.areaPath} fill="url(#floraSalesGrad)" />
              )}
              {chartGeom.linePath && (
                <motion.path
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                  d={chartGeom.linePath}
                  fill="none"
                  stroke="#133329"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {chartGeom.pts.map((pt, idx) => (
                <g
                  key={pt.bucket.label + idx}
                  onMouseEnter={() => setHoveredBucketIdx(idx)}
                  onMouseLeave={() => setHoveredBucketIdx(null)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={hoveredBucketIdx === idx ? 6 : 4}
                    fill={hoveredBucketIdx === idx ? '#b9975b' : '#ffffff'}
                    stroke="#133329"
                    strokeWidth={2}
                  />
                  <text
                    x={pt.x}
                    y={chartGeom.height - 2}
                    textAnchor="middle"
                    className="fill-[#133329]/60 text-[9px]"
                  >
                    {pt.bucket.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* Fulfillment Funnel & Payment Breakdown */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#133329]/10 bg-white p-6 shadow-sm lg:col-span-5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#b9975b]">
              Order Funnel &amp; Channels
            </p>
            <h4 className="font-serif text-xl font-medium text-[#133329]">
              Fulfillment Pipeline ({pipelineStages.totalCount})
            </h4>

            {/* Stacked Progress Bar */}
            <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-[#f6f1e9]">
              {pipelineStages.segments.map((seg) =>
                seg.count > 0 ? (
                  <div
                    key={seg.label}
                    style={{ width: `${Math.max(4, seg.pct)}%` }}
                    className={`${seg.color} transition-all`}
                    title={`${seg.label}: ${seg.count}`}
                  />
                ) : null
              )}
            </div>

            <div className="mt-4 space-y-2 text-xs">
              {pipelineStages.segments.map((seg) => (
                <div
                  key={seg.label}
                  className="flex items-center justify-between"
                >
                  <span className="flex items-center gap-2 text-[#133329]/85">
                    <span className={`h-2.5 w-2.5 rounded-full ${seg.color}`} />
                    {seg.label}
                  </span>
                  <span className="font-semibold text-[#133329]">
                    {seg.count}{' '}
                    <span className="text-[10px] font-normal text-[#18221e]/55">
                      ({seg.pct}%)
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-[#f6f1e9]/75 p-3.5 text-[11px]">
            <div className="flex items-center justify-between font-medium text-[#133329]">
              <span className="inline-flex items-center gap-1.5">
                <CreditCard className="h-3.5 w-3.5 text-[#b9975b]" />
                Coupons Used
              </span>
              <span>
                {salesMetrics.couponList.length > 0
                  ? salesMetrics.couponList
                      .map(([code, n]) => `${code} (${n})`)
                      .join(', ')
                  : 'None in period'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Category Sales/Stock + Top Selling Products */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#133329]/10 bg-white p-6 shadow-sm lg:col-span-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#b9975b]">
                Category Mix
              </p>
              <h4 className="font-serif text-xl font-medium text-[#133329]">
                Sales &amp; Stock by Category
              </h4>
            </div>
            <span className="text-xs text-[#18221e]/55">
              {categoryStats.length} categories
            </span>
          </div>
          <div className="mt-5 space-y-3">
            {categoryStats.slice(0, 7).map((row) => {
              const metric =
                salesMetrics.grossRevenue > 0 ? row.sales : row.stock;
              const widthPct = Math.max(
                6,
                Math.round((metric / maxCatMetric) * 100)
              );
              return (
                <div key={row.category} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-[#133329]">
                      {row.category}{' '}
                      <span className="text-[11px] text-[#18221e]/50">
                        ({row.skus} SKUs • {row.stock} stock)
                      </span>
                    </span>
                    <span className="font-semibold text-[#b9975b]">
                      {row.sales > 0
                        ? `₹${row.sales.toLocaleString('en-IN')} (${row.unitsSold} sold)`
                        : `${row.unitsSold} sold`}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#f6f1e9]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${widthPct}%` }}
                      transition={{ duration: 0.55, ease: 'easeOut' }}
                      className="h-full rounded-full bg-gradient-to-r from-[#133329] to-[#b9975b]"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-[#133329]/10 bg-white p-6 shadow-sm lg:col-span-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#b9975b]">
                Product Leaderboard
              </p>
              <h4 className="font-serif text-xl font-medium text-[#133329]">
                Top Performing Products
              </h4>
            </div>
            <button
              type="button"
              onClick={() => onJumpToTab('products')}
              className="text-xs font-medium text-[#133329] underline hover:text-[#b9975b]"
            >
              View All SKUs
            </button>
          </div>

          <div className="mt-4 space-y-2.5">
            {topProducts.map((entry, idx) => (
              <div
                key={entry.product.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#133329]/10 bg-[#f6f1e9]/50 px-3.5 py-2.5 text-xs"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#133329] text-[10px] font-semibold text-[#d4b475]">
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#133329]">
                      {entry.product.name}
                    </p>
                    <p className="text-[10px] text-[#18221e]/60">
                      {entry.product.sku} • {entry.product.category}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-[#133329]">
                    {entry.sales > 0
                      ? `₹${entry.sales.toLocaleString('en-IN')}`
                      : entry.product.priceDisplay}
                  </p>
                  <p className="text-[10px] text-[#b9975b]">
                    {entry.unitsSold} sold • {entry.product.stock} left
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Low Stock Watchlist + Firestore Catalog Sync */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#133329]/10 bg-white p-6 shadow-sm lg:col-span-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#b9975b]">
                Restock Queue
              </p>
              <h4 className="flex items-center gap-2 font-serif text-xl font-medium text-[#133329]">
                <AlertTriangle className="h-4 w-4 text-[#b9975b]" />
                Low Stock Items (&le; 5)
              </h4>
            </div>
            <span className="text-xs font-medium text-[#133329]/65">
              {inventoryMetrics.lowStock.length} alerts
            </span>
          </div>
          <div className="mt-4 space-y-2">
            {inventoryMetrics.lowStock.length === 0 ? (
              <p className="rounded-xl bg-[#f6f1e9] p-4 text-xs text-[#133329]/70">
                All showroom products currently have healthy stock levels.
              </p>
            ) : (
              inventoryMetrics.lowStock.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#133329]/10 bg-[#f6f1e9]/60 px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-[#133329]">
                      {item.name}
                    </p>
                    <p className="text-[10px] text-[#18221e]/60">
                      {item.sku} • Only {item.stock} left
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRestockProduct(item.id, 5)}
                    className="rounded-full bg-[#133329] px-3 py-1 text-[10px] font-semibold text-[#d4b475] hover:bg-[#1e4a3b]"
                  >
                    +5 Restock
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[#b9975b]/40 bg-[#133329] p-6 text-[#f6f1e9] lg:col-span-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d4b475]">
              Cloud Database Sync
            </p>
            <h4 className="mt-1 font-serif text-xl font-medium text-white">
              Sync Showroom Catalog to Firebase Firestore
            </h4>
            <p className="mt-2 text-xs leading-relaxed text-[#f6f1e9]/75">
              Push all {products.length} catalog SKUs and promotional banners to Firestore so live prices, stock edits, and uploaded shop photos stay synced across all visitors.
            </p>
            {seedError && <p className="mt-2 text-xs text-red-300">{seedError}</p>}
          </div>
          <div className="mt-5">
            <button
              type="button"
              disabled={seedingState === 'saving'}
              onClick={onSeedCatalog}
              className="inline-flex items-center gap-2 rounded-full bg-[#d4b475] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#133329] transition hover:bg-[#e1c489] disabled:opacity-60"
            >
              {seedingState === 'done' ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Synced to Firestore
                </>
              ) : (
                <>
                  <CloudUpload className="h-4 w-4" />
                  {seedingState === 'saving'
                    ? 'Syncing...'
                    : 'Push Catalog to Firestore'}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
