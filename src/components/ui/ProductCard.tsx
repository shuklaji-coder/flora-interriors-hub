import { motion } from 'framer-motion';
import { Check, Compass, Heart, ShoppingBag, Star } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { ProductItem } from '../../config/showroomConfig';
import { useShowroomStore } from '../../store/useShowroomStore';
import { ProductThumbnail } from './ProductThumbnail';

interface ProductCardProps {
  product: ProductItem;
  isWished: boolean;
  onSelect: (product: ProductItem) => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: ProductItem) => void;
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
  onJumpToZone,
  index = 0,
  animateInView = true,
  className = '',
}: ProductCardProps) {
  const inStock = product.stock > 5;
  const [justAdded, setJustAdded] = useState(false);
  const reviews = useShowroomStore((s) => s.reviews);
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
      initial={animateInView ? { opacity: 0, y: 18 } : false}
      whileInView={animateInView ? { opacity: 1, y: 0 } : undefined}
      viewport={animateInView ? { once: true, amount: 0.1 } : undefined}
      transition={{
        duration: 0.36,
        delay: animateInView ? Math.min(index % 4, 3) * 0.04 : 0,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -6 }}
      whileTap={{ scale: 0.985 }}
      onClick={() => onSelect(product)}
      className={`group relative flex min-w-0 cursor-pointer flex-col overflow-hidden rounded-lg border border-[#133329]/10 bg-[#fffdf9] shadow-[0_5px_16px_rgba(19,51,41,.07)] transition-[box-shadow,border-color,transform] duration-300 hover:border-[#b9975b]/55 hover:shadow-[0_12px_26px_rgba(19,51,41,.12)] sm:rounded-2xl ${className}`}
    >
      {/* Top Product Image */}
      <div className="relative aspect-square w-full overflow-hidden bg-[#e8dfd0] sm:aspect-[4/3]">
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

        <span className="pointer-events-none absolute left-2 top-2 max-w-[68%] truncate rounded-md border border-white/25 bg-[#133329]/85 px-1.5 py-1 text-[7px] font-semibold uppercase tracking-[0.1em] text-[#f6f1e9] shadow-sm backdrop-blur-md sm:left-3 sm:top-3 sm:rounded-full sm:px-2.5 sm:py-1 sm:text-[9px] sm:tracking-[0.12em]">
          {product.category}
        </span>

        <motion.button
          type="button"
          aria-label="Toggle Wishlist"
          whileTap={{ scale: 0.85 }}
          onClick={(event) => {
            event.stopPropagation();
            onToggleWishlist(product.id);
          }}
          className={`absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border shadow-sm backdrop-blur-md transition sm:right-3 sm:top-3 sm:h-8 sm:w-8 ${
            isWished
              ? 'border-[#b9975b] bg-[#b9975b] text-white shadow-md'
              : 'border-white/30 bg-black/45 text-white hover:bg-white hover:text-[#133329]'
          }`}
        >
          <Heart className="h-3 w-3 sm:h-3.5 sm:w-3.5" fill={isWished ? 'currentColor' : 'none'} />
        </motion.button>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-1.5 sm:p-4">
        <div>
          <div className="flex items-center justify-between gap-1 border-b border-[#133329]/8 pb-1 text-[6px] tracking-[0.06em] uppercase sm:gap-1.5 sm:pb-2 sm:text-[10px]">
            <span className="truncate font-semibold text-[#a58143]">
              {product.sku}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 text-[6.5px] font-medium text-[#18221e]/55 sm:gap-1.5 sm:text-[9px]">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  inStock ? 'bg-emerald-600' : 'bg-amber-500'
                }`}
              />
              <span className="hidden sm:inline">{inStock ? 'In Stock' : `${product.stock} Left`}</span>
            </span>
          </div>

          <h4
            onClick={() => onSelect(product)}
            className="mt-1.5 line-clamp-2 cursor-pointer font-serif text-[11px] font-semibold leading-[1.08] text-[#133329] transition group-hover:text-[#1e4a3b] sm:mt-2.5 sm:line-clamp-1 sm:text-xl"
            title={product.name}
          >
            {product.name}
          </h4>

          <p className="mt-0.5 hidden line-clamp-1 text-[9px] leading-tight text-[#18221e]/65 sm:block sm:mt-1.5 sm:text-xs" title={product.material}>
            {product.material}
          </p>

          <div className="mt-1.5 hidden truncate rounded-md border border-[#133329]/8 bg-[#f6f1e9]/85 px-1.5 py-1 text-[7px] leading-tight text-[#133329]/75 sm:block sm:mt-2.5 sm:rounded-lg sm:px-2.5 sm:py-1.5 sm:text-[10px]">
            {product.dimensions}
          </div>
        </div>

        {/* Footer: Price & Actions */}
        <div className="mt-1.5 border-t border-[#133329]/10 pt-1.5 sm:mt-4 sm:pt-3">
          <div className="mb-1.5 min-h-[1.75rem] min-w-0 sm:mb-2.5 sm:min-h-0">
            <div className="flex items-center justify-between gap-1.5">
              <div className="line-clamp-2 text-[7.5px] font-semibold leading-tight text-[#133329] sm:truncate sm:text-xs">
                {product.priceDisplay}
              </div>
              {ratingSummary && (
                <div
                  className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-[#b9975b]/12 px-1.5 py-0.5 text-[7px] font-semibold text-[#133329] sm:text-[10px]"
                  title={`${ratingSummary.average} out of 5 (${ratingSummary.count} reviews)`}
                >
                  <Star className="h-2.5 w-2.5 fill-[#b9975b] text-[#b9975b] sm:h-3 sm:w-3" />
                  <span>{ratingSummary.average}</span>
                  <span className="hidden text-[#18221e]/55 sm:inline">({ratingSummary.count})</span>
                </div>
              )}
            </div>
            {product.supplyUnit && (
              <div className="mt-0.5 hidden truncate text-[9px] text-[#18221e]/55 sm:block">
                {product.supplyUnit}
              </div>
            )}
          </div>

          <div className="grid grid-cols-[1fr_auto] gap-1.5 sm:flex sm:justify-end sm:gap-1.5">
            {onJumpToZone && (
              <motion.button
                type="button"
                title="View Showroom Zone"
                aria-label={`View ${product.name} in showroom`}
                whileTap={{ scale: 0.92 }}
                onClick={(event) => {
                  event.stopPropagation();
                  onJumpToZone(product);
                }}
                className="hidden h-9 w-9 items-center justify-center rounded-lg border border-[#133329]/15 bg-[#f6f1e9]/80 text-[#133329] transition hover:border-[#b9975b] hover:bg-white sm:flex"
              >
                <Compass className="h-3.5 w-3.5 text-[#b9975b]" />
              </motion.button>
            )}
            <motion.button
              type="button"
              animate={
                justAdded
                  ? { scale: [1, 0.92, 1.06, 1], backgroundColor: ['#133329', '#1e4a3b', '#b9975b', '#133329'] }
                  : { scale: 1 }
              }
              whileTap={{ scale: 0.88 }}
              onClick={(event) => {
                event.stopPropagation();
                onAddToCart(product);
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
              className="col-start-1 col-end-3 inline-flex w-full items-center justify-center gap-1 rounded-md bg-[#133329] px-1 py-1.5 text-[8px] font-semibold text-[#f6f1e9] shadow-sm transition hover:bg-[#1e4a3b] sm:col-auto sm:w-auto sm:gap-1.5 sm:rounded-full sm:px-4 sm:py-2 sm:text-[11px]"
            >
              {justAdded ? (
                <>
                  <motion.span initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }}>
                    <Check className="h-3 w-3 text-white" strokeWidth={3} />
                  </motion.span>
                  Added
                </>
              ) : (
                <>
                  <ShoppingBag className="h-2.5 w-2.5 text-[#d4b475] sm:h-3 sm:w-3" />
                  Add
                </>
              )}
            </motion.button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
