import { motion } from 'framer-motion';
import { Check, GitCompareArrows, Heart, Minus, Plus, ShoppingBag, Star } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { ProductItem } from '../../config/showroomConfig';
import { useShowroomStore } from '../../store/useShowroomStore';
import { ProductThumbnail } from './ProductThumbnail';

interface ProductCardProps {
  product: ProductItem;
  isWished: boolean;
  onSelect: (product: ProductItem) => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: ProductItem, quantity?: number) => void;
  onJumpToZone?: (product: ProductItem) => void;
  index?: number;
  animateInView?: boolean;
  className?: string;
}

export function ProductCard({
  product,
  isWished,
  onSelect,
  onToggleWishlist,
  onAddToCart,
  index = 0,
  animateInView = true,
  className = '',
}: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);
  const [qty, setQty] = useState(1);
  const reviews = useShowroomStore((s) => s.reviews);
  const compareIds = useShowroomStore((s) => s.compareIds);
  const toggleCompare = useShowroomStore((s) => s.toggleCompare);
  const isCompared = compareIds.includes(product.id);

  const ratingSummary = useMemo(() => {
    const productReviews = reviews.filter((r) => r.productId === product.id);
    if (productReviews.length === 0) return null;
    const avg =
      productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length;
    return { average: avg.toFixed(1), count: productReviews.length };
  }, [reviews, product.id]);

  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(false), 1100);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  return (
    <motion.article
      initial={animateInView ? { opacity: 0, y: 16 } : false}
      whileInView={animateInView ? { opacity: 1, y: 0 } : undefined}
      viewport={animateInView ? { once: true, amount: 0.08 } : undefined}
      transition={{
        duration: 0.34,
        delay: animateInView ? Math.min(index % 4, 3) * 0.035 : 0,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -6 }}
      whileTap={{ scale: 0.985 }}
      onClick={() => onSelect(product)}
      className={`flora-sheen-card group relative flex min-w-0 cursor-pointer flex-col overflow-hidden rounded-xl border border-[#133329]/10 bg-white shadow-[0_2px_14px_rgba(19,51,41,0.04)] transition-[box-shadow,border-color,transform] duration-300 hover:border-[#b9975b]/60 hover:shadow-[0_18px_36px_rgba(19,51,41,0.12)] sm:rounded-2xl ${className}`}
    >
      {/* Clean Portrait Product Stage */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#f8f6f2]">
        <ProductThumbnail
          productId={product.id}
          zoneId={product.zoneId}
          inspectPreset={product.inspectPreset}
          imageUrl={product.imageUrl}
          alt={product.name}
          categoryLabel={product.category}
          onClick={() => onSelect(product)}
          minimal
          className="h-full w-full rounded-none border-0"
        />

        <motion.button
          type="button"
          aria-label="Toggle Wishlist"
          animate={isWished ? { scale: [1, 1.24, 1] } : { scale: 1 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.85 }}
          onClick={(event) => {
            event.stopPropagation();
            onToggleWishlist(product.id);
          }}
          className={`absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full border backdrop-blur-sm transition sm:right-3 sm:top-3 sm:h-8 sm:w-8 ${
            isWished
              ? 'border-[#b9975b] bg-[#b9975b] text-white shadow-sm'
              : 'border-[#133329]/10 bg-white/85 text-[#133329]/70 hover:bg-white hover:text-[#133329]'
          }`}
        >
          <Heart className="h-3.5 w-3.5" fill={isWished ? 'currentColor' : 'none'} />
        </motion.button>

        <motion.button
          type="button"
          aria-label="Compare Product"
          title={isCompared ? 'Remove from Compare' : 'Add to Compare'}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.85 }}
          onClick={(event) => {
            event.stopPropagation();
            toggleCompare(product.id);
          }}
          className={`absolute right-2.5 top-11 flex h-7 w-7 items-center justify-center rounded-full border backdrop-blur-sm transition sm:right-3 sm:top-12 sm:h-8 sm:w-8 ${
            isCompared
              ? 'border-[#133329] bg-[#133329] text-[#d4b475] shadow-sm'
              : 'border-[#133329]/10 bg-white/85 text-[#133329]/70 hover:bg-white hover:text-[#133329]'
          }`}
        >
          <GitCompareArrows className="h-3.5 w-3.5" />
        </motion.button>
      </div>

      {/* Minimal Centered Boutique Typography */}
      <div className="flex flex-1 flex-col items-center justify-between px-3 pb-3.5 pt-3 text-center sm:px-4 sm:pb-5 sm:pt-4">
        <div className="w-full">
          <div className="truncate text-[9px] font-semibold uppercase tracking-[0.16em] text-[#18221e]/55 sm:text-[10px]">
            {product.brand ? `${product.brand} • ${product.category}` : product.category}
          </div>

          <h4
            onClick={() => onSelect(product)}
            className="mt-1 line-clamp-2 font-serif text-[14px] font-medium leading-[1.25] text-[#133329] transition group-hover:text-[#1e4a3b] sm:text-[17px]"
            title={product.name}
          >
            {product.name}
          </h4>

          <div className="mt-1.5 flex items-center justify-center gap-1.5 text-xs font-semibold tracking-wide text-[#133329] sm:text-sm">
            <span>{product.priceDisplay}</span>
            {ratingSummary && (
              <span
                className="inline-flex items-center gap-0.5 text-[10px] font-medium text-[#9b7a3d]"
                title={`${ratingSummary.average} out of 5 (${ratingSummary.count} reviews)`}
              >
                <Star className="h-2.5 w-2.5 fill-[#b9975b] text-[#b9975b]" />
                {ratingSummary.average}
              </span>
            )}
          </div>
        </div>

        <div className="mt-3 flex items-center gap-1.5">
          <div
            onClick={(event) => event.stopPropagation()}
            className="inline-flex h-8 shrink-0 items-center rounded-full border border-[#133329]/15 bg-[#f6f1e9]/70 px-1 text-[#133329] sm:h-9"
          >
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => setQty((prev) => Math.max(1, prev - 1))}
              className="flex h-6 w-6 items-center justify-center rounded-full transition hover:bg-white"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="min-w-[18px] text-center text-[11px] font-semibold">
              {qty}
            </span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => setQty((prev) => Math.min(99, prev + 1))}
              className="flex h-6 w-6 items-center justify-center rounded-full transition hover:bg-white"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>

          <motion.button
            type="button"
            animate={
              justAdded
                ? {
                    scale: [1, 0.94, 1.04, 1],
                    backgroundColor: ['#133329', '#1e4a3b', '#b9975b', '#133329'],
                    color: '#f6f1e9',
                  }
                : { scale: 1 }
            }
            whileTap={{ scale: 0.92 }}
            onClick={(event) => {
              event.stopPropagation();
              onAddToCart(product, qty);
              setJustAdded(true);
              const rect = event.currentTarget.getBoundingClientRect();
              window.dispatchEvent(
                new CustomEvent('flora:fly-to-bag', {
                  detail: {
                    rect: {
                      left: rect.left,
                      top: rect.top,
                      width: rect.width,
                      height: rect.height,
                    },
                    imageUrl: product.imageUrl,
                  },
                })
              );
            }}
            className="inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-full border border-[#133329]/20 bg-transparent px-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#133329] transition hover:border-[#133329] hover:bg-[#133329] hover:text-[#f6f1e9] sm:h-9"
          >
            {justAdded ? (
              <>
                <motion.span initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }}>
                  <Check className="h-3 w-3" strokeWidth={2.8} />
                </motion.span>
                Added
              </>
            ) : (
              <>
                <ShoppingBag className="h-3 w-3 shrink-0 text-[#b9975b]" />
                <span className="truncate">Add</span>
              </>
            )}
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
