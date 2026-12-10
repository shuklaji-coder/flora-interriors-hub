import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Images } from 'lucide-react';
import { showroomConfig, type ZoneId } from '../../config/showroomConfig';
import { useShowroomStore } from '../../store/useShowroomStore';
import { ProductCard } from './ProductCard';

export function Fallback2DView() {
  const [zoneFilter, setZoneFilter] = useState<'all' | ZoneId>('all');
  const wishlistIds = useShowroomStore((s) => s.wishlistIds);
  const toggleWishlist = useShowroomStore((s) => s.toggleWishlist);
  const setSelectedProduct = useShowroomStore((s) => s.setSelectedProduct);
  const addToCart = useShowroomStore((s) => s.addToCart);
  const setCartOpen = useShowroomStore((s) => s.setCartOpen);
  const setQualityTier = useShowroomStore((s) => s.setQualityTier);
  const products = useShowroomStore((s) => s.products);

  const visibleProducts = useMemo(
    () =>
      zoneFilter === 'all'
        ? products
        : products.filter((p) => p.zoneId === zoneFilter),
    [products, zoneFilter]
  );

  return (
    <main className="min-h-screen bg-[#f6f1e9] px-3 pb-16 pt-20 sm:px-8 sm:pb-24 sm:pt-24">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#133329]/15 pb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-[#b9975b]">
              Curated Showroom Gallery &amp; Catalogue
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold text-[#133329] sm:text-5xl">
              Showroom Collection
            </h1>
            <p className="mt-2 max-w-2xl text-xs text-[#18221e]/75 sm:text-sm">
              {showroomConfig.brand.notice}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setQualityTier('photoreal')}
            className="inline-flex items-center gap-2 rounded-full bg-[#133329] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#f6f1e9] shadow-sm transition hover:bg-[#1e4a3b]"
          >
            <Images className="h-3.5 w-3.5 text-[#d4b475]" />
            Photo Walkthrough
          </button>
        </div>

        <div className="no-scrollbar mt-8 flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
          <button
            type="button"
            onClick={() => setZoneFilter('all')}
            className={`relative shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
              zoneFilter === 'all'
                ? 'text-[#f6f1e9]'
                : 'border border-[#133329]/15 bg-white text-[#133329]/80 hover:border-[#b9975b]'
            }`}
          >
            {zoneFilter === 'all' && (
              <motion.span
                layoutId="fallback-zone-pill"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                className="absolute inset-0 -z-0 rounded-full bg-[#133329] shadow-sm"
              />
            )}
            <span className="relative z-10">All Zones ({products.length})</span>
          </button>
          {showroomConfig.zones.map((z) => {
            const active = zoneFilter === z.id;
            return (
              <button
                key={z.id}
                type="button"
                onClick={() => setZoneFilter(z.id)}
                className={`relative shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'text-[#f6f1e9]'
                    : 'border border-[#133329]/15 bg-white text-[#133329]/80 hover:border-[#b9975b]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="fallback-zone-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-0 -z-0 rounded-full bg-[#133329] shadow-sm"
                  />
                )}
                <span className="relative z-10">
                  {z.indexLabel} • {z.title}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-5 grid grid-cols-3 gap-1.5 sm:mt-6 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          {visibleProducts.map((product, idx) => (
            <ProductCard
              key={product.id}
              product={product}
              isWished={wishlistIds.includes(product.id)}
              onSelect={setSelectedProduct}
              onToggleWishlist={toggleWishlist}
              onAddToCart={(p) => {
                addToCart(p);
                setCartOpen(true);
              }}
              index={idx}
            />
          ))}
        </div>
      </div>
    </main>
  );
}
