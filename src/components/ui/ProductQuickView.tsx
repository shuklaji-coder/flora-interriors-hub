import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Heart,
  Image as ImageIcon,
  Maximize2,
  ShoppingBag,
  Video,
  X,
} from 'lucide-react';
import { useShowroomStore } from '../../store/useShowroomStore';
import { getProductPreviewMeta } from '../../utils/productThumbnailRenderer';

export function ProductQuickView() {
  const [mediaTab, setMediaTab] = useState<'photo' | 'video'>('photo');
  const [zoomedPhotoUrl, setZoomedPhotoUrl] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState(false);
  const selectedProduct = useShowroomStore((s) => s.selectedProduct);
  const setSelectedProduct = useShowroomStore((s) => s.setSelectedProduct);
  const addToCart = useShowroomStore((s) => s.addToCart);
  const wishlistIds = useShowroomStore((s) => s.wishlistIds);
  const toggleWishlist = useShowroomStore((s) => s.toggleWishlist);

  useEffect(() => {
    setMediaTab('photo');
    setZoomedPhotoUrl(null);
    setJustAdded(false);
  }, [selectedProduct?.id]);

  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(false), 1100);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  useEffect(() => {
    if (!selectedProduct) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (zoomedPhotoUrl) setZoomedPhotoUrl(null);
        else setSelectedProduct(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [selectedProduct, zoomedPhotoUrl, setSelectedProduct]);

  const previewMeta = useMemo(() => {
    if (!selectedProduct) return null;
    return getProductPreviewMeta({
      productId: selectedProduct.id,
      zoneId: selectedProduct.zoneId,
      category: selectedProduct.category,
      inspectPreset: selectedProduct.inspectPreset,
    });
  }, [selectedProduct]);

  if (!selectedProduct) {
    return (
      <AnimatePresence>
        {zoomedPhotoUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-4"
          >
            <img
              src={zoomedPhotoUrl}
              alt="Product"
              className="max-h-[90vh] max-w-[92vw] rounded-2xl object-contain"
            />
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  const resolvedPhotoUrl = selectedProduct.imageUrl || previewMeta?.imageUrl;
  const hasVideo = Boolean(selectedProduct.videoUrl);
  const isWishlisted = wishlistIds.includes(selectedProduct.id);

  return (
    <>
      <AnimatePresence>
        <motion.section
          key={selectedProduct.id}
          initial={{ opacity: 0, x: '100%' }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: '100%' }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[60] h-[100dvh] overflow-hidden bg-[#f6f1e9] text-[#18221e]"
        >
          <header className="flex h-[calc(4.25rem+env(safe-area-inset-top))] items-end justify-between border-b border-[#133329]/10 bg-white/85 px-4 pb-3 backdrop-blur-xl sm:h-20 sm:items-center sm:px-8 sm:pb-0">
            <div className="min-w-0 pr-4">
              <div className="text-[9px] uppercase tracking-[0.2em] text-[#b9975b]">
                {selectedProduct.category} • {selectedProduct.sku}
              </div>
              <h1 className="mt-1 truncate font-serif text-xl font-semibold text-[#133329] sm:text-3xl">
                {selectedProduct.name}
              </h1>
            </div>
            <button
              type="button"
              aria-label="Close product details"
              onClick={() => setSelectedProduct(null)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#133329]/15 bg-white text-[#133329] shadow-sm"
            >
              <X className="h-5 w-5" />
            </button>
          </header>

          <main className="h-[calc(100dvh-4.25rem-env(safe-area-inset-top)-5.75rem)] overflow-y-auto sm:h-[calc(100dvh-5rem-5.5rem)]">
            <div className="mx-auto grid max-w-6xl gap-5 px-4 py-5 sm:px-8 sm:py-8 lg:grid-cols-[1.15fr_.85fr] lg:gap-10">
              <div>
                {hasVideo && (
                  <div className="mb-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setMediaTab('photo')}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[10px] font-semibold uppercase tracking-wider ${
                        mediaTab === 'photo'
                          ? 'bg-[#133329] text-[#f6f1e9]'
                          : 'border border-[#133329]/15 bg-white text-[#133329]'
                      }`}
                    >
                      <ImageIcon className="h-3.5 w-3.5" />
                      Photo
                    </button>
                    <button
                      type="button"
                      onClick={() => setMediaTab('video')}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[10px] font-semibold uppercase tracking-wider ${
                        mediaTab === 'video'
                          ? 'bg-[#133329] text-[#f6f1e9]'
                          : 'border border-[#133329]/15 bg-white text-[#133329]'
                      }`}
                    >
                      <Video className="h-3.5 w-3.5" />
                      Video
                    </button>
                  </div>
                )}

                {mediaTab === 'video' && selectedProduct.videoUrl ? (
                  <video
                    src={selectedProduct.videoUrl}
                    poster={resolvedPhotoUrl}
                    controls
                    playsInline
                    className="h-[48dvh] w-full rounded-2xl object-cover shadow-lg sm:h-[60vh]"
                  />
                ) : (
                  <div className="group relative overflow-hidden rounded-2xl border border-[#133329]/10 bg-[#e8dfd0] shadow-lg">
                    {resolvedPhotoUrl ? (
                      <>
                        <img
                          src={resolvedPhotoUrl}
                          alt={selectedProduct.name}
                          className="h-[48dvh] w-full object-cover sm:h-[60vh]"
                        />
                        <button
                          type="button"
                          onClick={() => setZoomedPhotoUrl(resolvedPhotoUrl)}
                          className="absolute bottom-3 right-3 flex h-10 items-center gap-2 rounded-full border border-white/25 bg-black/60 px-3 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-md"
                        >
                          <Maximize2 className="h-3.5 w-3.5 text-[#d4b475]" />
                          Full Photo
                        </button>
                      </>
                    ) : (
                      <div
                        className="h-[48dvh] w-full sm:h-[60vh]"
                        style={{ background: previewMeta?.swatchGradient }}
                      />
                    )}
                  </div>
                )}
              </div>

              <div className="pb-4">
                <p className="text-sm leading-relaxed text-[#18221e]/75">
                  {selectedProduct.description}
                </p>

                <div className="mt-5 divide-y divide-[#133329]/10 rounded-2xl border border-[#133329]/10 bg-white px-4 shadow-sm">
                  {[
                    ['Availability', selectedProduct.stock > 5 ? `In Stock (${selectedProduct.stock})` : `Limited (${selectedProduct.stock} left)`],
                    ['Dimensions', selectedProduct.dimensions],
                    ['Material', selectedProduct.material],
                    ['Supply Unit', selectedProduct.supplyUnit || 'Per Piece'],
                    ['Price', selectedProduct.priceDisplay],
                  ].map(([label, value]) => (
                    <div key={label} className="flex items-center justify-between gap-4 py-3.5 text-xs">
                      <span className="uppercase tracking-[0.14em] text-[#18221e]/50">{label}</span>
                      <span className="text-right font-semibold text-[#133329]">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </main>

          <footer className="absolute bottom-0 inset-x-0 z-20 grid grid-cols-[1fr_auto] gap-2 border-t border-[#133329]/10 bg-white/95 px-4 pb-[calc(.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl sm:px-8 sm:py-4">
            <motion.button
              type="button"
              animate={
                justAdded
                  ? { scale: [1, 0.96, 1.04, 1], backgroundColor: ['#133329', '#1e4a3b', '#b9975b', '#133329'] }
                  : { scale: 1 }
              }
              whileTap={{ scale: 0.94 }}
              onClick={(event) => {
                addToCart(selectedProduct);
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
                      imageUrl: selectedProduct.imageUrl,
                    },
                  })
                );
              }}
              className="flex h-12 items-center justify-center gap-2 rounded-full bg-[#133329] text-xs font-semibold uppercase tracking-[0.14em] text-[#f6f1e9]"
            >
              {justAdded ? (
                <>
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}>
                    <Check className="h-4 w-4" strokeWidth={3} />
                  </motion.span>
                  Added to Bag
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4 text-[#d4b475]" />
                  Add to Bag
                </>
              )}
            </motion.button>
            <button
              type="button"
              aria-label="Toggle wishlist"
              onClick={() => toggleWishlist(selectedProduct.id)}
              className={`flex h-12 w-12 items-center justify-center rounded-full border ${
                isWishlisted
                  ? 'border-[#b9975b] bg-[#b9975b] text-white'
                  : 'border-[#133329]/20 bg-white text-[#133329]'
              }`}
            >
              <Heart className="h-4 w-4" fill={isWishlisted ? 'currentColor' : 'none'} />
            </button>
          </footer>
        </motion.section>
      </AnimatePresence>

      <AnimatePresence>
        {zoomedPhotoUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomedPhotoUrl(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-4"
          >
            <button
              type="button"
              aria-label="Close full photo"
              onClick={() => setZoomedPhotoUrl(null)}
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={zoomedPhotoUrl}
              alt={selectedProduct.name}
              onClick={(event) => event.stopPropagation()}
              className="max-h-[88vh] max-w-[92vw] rounded-2xl object-contain"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
