import { useEffect, useMemo, useState, type FormEvent, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Check,
  ChevronRight,
  GitCompareArrows,
  Heart,
  Image as ImageIcon,
  MapPin,
  Maximize2,
  MessageCircle,
  MessageSquarePlus,
  Minus,
  PackageCheck,
  Plus,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  Truck,
  Video,
  X,
  Zap,
} from 'lucide-react';
import { shopMediaConfig } from '../../config/shopMedia';
import { showroomConfig } from '../../config/showroomConfig';
import { getWhatsAppShareUrl } from '../../services/firestoreShop';
import { useShowroomStore } from '../../store/useShowroomStore';
import { getProductPreviewMeta } from '../../utils/productThumbnailRenderer';
import { ProductThumbnail } from './ProductThumbnail';

type PdpTab = 'specs' | 'details' | 'shipping';

export function ProductQuickView() {
  const [mediaTab, setMediaTab] = useState<'photo' | 'video'>('photo');
  const [activeThumbIdx, setActiveThumbIdx] = useState(0);
  const [zoomedPhotoUrl, setZoomedPhotoUrl] = useState<string | null>(null);
  const [hoverZoom, setHoverZoom] = useState<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 50,
    y: 50,
  });
  const [justAdded, setJustAdded] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [qty, setQty] = useState(1);
  const [pdpTab, setPdpTab] = useState<PdpTab>('specs');
  const [pincodeInput, setPincodeInput] = useState('');
  const [pincodeResult, setPincodeResult] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const selectedProduct = useShowroomStore((s) => s.selectedProduct);
  const setSelectedProduct = useShowroomStore((s) => s.setSelectedProduct);
  const products = useShowroomStore((s) => s.products);
  const addToCart = useShowroomStore((s) => s.addToCart);
  const setCheckoutOpen = useShowroomStore((s) => s.setCheckoutOpen);
  const wishlistIds = useShowroomStore((s) => s.wishlistIds);
  const toggleWishlist = useShowroomStore((s) => s.toggleWishlist);
  const compareIds = useShowroomStore((s) => s.compareIds);
  const toggleCompare = useShowroomStore((s) => s.toggleCompare);
  const reviews = useShowroomStore((s) => s.reviews);
  const userProfile = useShowroomStore((s) => s.userProfile);
  const isAdminAuthorized = useShowroomStore((s) => s.isAdminAuthorized);
  const openAuthModal = useShowroomStore((s) => s.openAuthModal);
  const submitProductReview = useShowroomStore((s) => s.submitProductReview);
  const deleteProductReview = useShowroomStore((s) => s.deleteProductReview);
  const brandInfo = useShowroomStore((s) => s.siteCms.brandInfo);

  useEffect(() => {
    setMediaTab('photo');
    setActiveThumbIdx(0);
    setZoomedPhotoUrl(null);
    setJustAdded(false);
    setCopiedLink(false);
    setQty(1);
    setPdpTab('specs');
    setPincodeResult(null);
    setReviewRating(5);
    setReviewTitle('');
    setReviewComment('');
    setReviewError(null);
  }, [selectedProduct?.id]);

  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(false), 1200);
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

  const galleryImages = useMemo(() => {
    if (!selectedProduct) return [];
    const urls: string[] = [];
    const main = selectedProduct.imageUrl || previewMeta?.imageUrl;
    if (main) urls.push(main);
    const zoneGallery = shopMediaConfig.galleryPhotos
      .filter((g) => g.zoneId === selectedProduct.zoneId && g.imageUrl !== main)
      .slice(0, 3)
      .map((g) => g.imageUrl);
    for (const u of zoneGallery) {
      if (!urls.includes(u)) urls.push(u);
    }
    return urls;
  }, [selectedProduct, previewMeta]);

  const relatedProducts = useMemo(() => {
    if (!selectedProduct) return [];
    const sameCat = products.filter(
      (p) => p.id !== selectedProduct.id && p.category === selectedProduct.category
    );
    const fallback = products.filter(
      (p) => p.id !== selectedProduct.id && p.zoneId === selectedProduct.zoneId
    );
    return (sameCat.length >= 2 ? sameCat : [...sameCat, ...fallback]).slice(0, 4);
  }, [products, selectedProduct]);

  const productReviews = useMemo(() => {
    if (!selectedProduct) return [];
    return reviews.filter((r) => r.productId === selectedProduct.id);
  }, [reviews, selectedProduct]);

  const averageRating = useMemo(() => {
    if (productReviews.length === 0) return null;
    const sum = productReviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / productReviews.length).toFixed(1);
  }, [productReviews]);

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

  const activePhotoUrl = galleryImages[activeThumbIdx] || galleryImages[0];
  const hasVideo = Boolean(selectedProduct.videoUrl);
  const isWishlisted = wishlistIds.includes(selectedProduct.id);
  const isCompared = compareIds.includes(selectedProduct.id);
  const zoneInfo = showroomConfig.zones.find((z) => z.id === selectedProduct.zoneId);

  const handleMouseMoveZoom = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setHoverZoom({ active: true, x, y });
  };

  const handleAddAndFly = (targetEl: HTMLElement | null) => {
    addToCart(selectedProduct, qty);
    setJustAdded(true);
    if (targetEl) {
      const rect = targetEl.getBoundingClientRect();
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
    }
  };

  const handleBuyNow = () => {
    addToCart(selectedProduct, qty);
    setSelectedProduct(null);
    setCheckoutOpen(true);
  };

  const handleWhatsAppEnquiry = () => {
    const msg = `Hello ${brandInfo.name}! I'm interested in:\n• Product: ${selectedProduct.name}\n• SKU: ${selectedProduct.sku}\n• Qty: ${qty}\n• Price: ${selectedProduct.priceDisplay}\nPlease share availability & trade/delivery details.`;
    const url = getWhatsAppShareUrl(msg);
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleShare = async () => {
    const text = `${selectedProduct.name} (${selectedProduct.priceDisplay}) — ${brandInfo.name}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: selectedProduct.name, text, url: window.location.href });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${text} ${window.location.href}`);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
      }
    } catch {
      // Ignore cancelled share dialog
    }
  };

  const handleCheckPincode = (e: FormEvent) => {
    e.preventDefault();
    const clean = pincodeInput.replace(/\D/g, '');
    if (clean.length !== 6) {
      setPincodeResult('Please enter a valid 6-digit Indian pincode.');
      return;
    }
    if (clean.startsWith('411') || clean.startsWith('412')) {
      setPincodeResult(
        `Express Pune Dispatch to ${clean}: Showroom pickup same-day or delivery in 24–48 hours.`
      );
    } else if (clean.startsWith('40') || clean.startsWith('41') || clean.startsWith('42') || clean.startsWith('43') || clean.startsWith('44')) {
      setPincodeResult(
        `Maharashtra Priority Dispatch to ${clean}: Estimated delivery in 2–4 business days.`
      );
    } else {
      setPincodeResult(
        `Pan-India Insured Freight to ${clean}: Estimated dispatch in 4–7 business days.`
      );
    }
  };

  const handleReviewSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!userProfile) {
      openAuthModal('login');
      return;
    }
    setReviewError(null);
    setIsSubmittingReview(true);
    try {
      await submitProductReview({
        productId: selectedProduct.id,
        rating: reviewRating,
        title: reviewTitle,
        comment: reviewComment,
      });
      setReviewRating(5);
      setReviewTitle('');
      setReviewComment('');
    } catch (error) {
      setReviewError(
        error instanceof Error ? error.message : 'Could not publish review.'
      );
    } finally {
      setIsSubmittingReview(false);
    }
  };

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
          {/* Top Breadcrumb & Action Header */}
          <header className="flex h-[calc(4.25rem+env(safe-area-inset-top))] items-end justify-between border-b border-[#133329]/10 bg-white/90 px-4 pb-3 backdrop-blur-xl sm:h-20 sm:items-center sm:px-8 sm:pb-0">
            <div className="min-w-0 pr-3">
              <div className="flex flex-wrap items-center gap-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[#b9975b]">
                <span>Showroom</span>
                <ChevronRight className="h-3 w-3 opacity-60" />
                <span>{selectedProduct.category}</span>
                {selectedProduct.brand && (
                  <>
                    <ChevronRight className="h-3 w-3 opacity-60" />
                    <span className="font-semibold text-[#133329]">{selectedProduct.brand}</span>
                  </>
                )}
                <span className="hidden text-[#18221e]/45 sm:inline">
                  • SKU: {selectedProduct.sku}
                </span>
              </div>
              <h1 className="mt-0.5 truncate font-serif text-lg font-semibold text-[#133329] sm:text-2xl">
                {selectedProduct.name}
              </h1>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={handleShare}
                title="Share Product"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#133329]/15 bg-white px-3 text-[11px] font-medium text-[#133329] transition hover:border-[#b9975b]"
              >
                <Share2 className="h-3.5 w-3.5 text-[#b9975b]" />
                <span className="hidden sm:inline">
                  {copiedLink ? 'Copied!' : 'Share'}
                </span>
              </button>
              <button
                type="button"
                aria-label="Close product details"
                onClick={() => setSelectedProduct(null)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#133329]/15 bg-white text-[#133329] shadow-sm transition hover:bg-[#133329] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </header>

          <main className="h-[calc(100dvh-4.25rem-env(safe-area-inset-top)-5.5rem)] overflow-y-auto sm:h-[calc(100dvh-5rem-5.25rem)] lg:h-[calc(100dvh-5rem)]">
            <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-9">
              <div className="grid gap-7 lg:grid-cols-12 lg:gap-10">
                {/* LEFT COLUMN: Gallery, Hover Zoom & Thumbnails */}
                <div className="lg:col-span-6">
                  {hasVideo && (
                    <div className="mb-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setMediaTab('photo')}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider transition ${
                          mediaTab === 'photo'
                            ? 'bg-[#133329] text-[#f6f1e9]'
                            : 'border border-[#133329]/15 bg-white text-[#133329]'
                        }`}
                      >
                        <ImageIcon className="h-3.5 w-3.5" />
                        Photos ({galleryImages.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setMediaTab('video')}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider transition ${
                          mediaTab === 'video'
                            ? 'bg-[#133329] text-[#f6f1e9]'
                            : 'border border-[#133329]/15 bg-white text-[#133329]'
                        }`}
                      >
                        <Video className="h-3.5 w-3.5" />
                        Showroom Video
                      </button>
                    </div>
                  )}

                  {mediaTab === 'video' && selectedProduct.videoUrl ? (
                    <video
                      src={selectedProduct.videoUrl}
                      poster={activePhotoUrl}
                      controls
                      playsInline
                      className="aspect-[4/3] w-full rounded-2xl bg-black object-cover shadow-lg sm:aspect-[5/4]"
                    />
                  ) : (
                    <>
                      <div
                        onMouseMove={handleMouseMoveZoom}
                        onMouseLeave={() => setHoverZoom({ active: false, x: 50, y: 50 })}
                        onClick={() => activePhotoUrl && setZoomedPhotoUrl(activePhotoUrl)}
                        className="group relative aspect-[4/3] cursor-zoom-in overflow-hidden rounded-2xl border border-[#133329]/12 bg-white shadow-lg sm:aspect-[5/4]"
                      >
                        {/* Badges */}
                        <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap gap-1.5">
                          {selectedProduct.bestSeller && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#133329] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#d4b475] shadow-sm">
                              <Sparkles className="h-3 w-3" />
                              Best Seller
                            </span>
                          )}
                          {selectedProduct.brand && (
                            <span className="rounded-full border border-[#b9975b]/45 bg-white/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#133329] shadow-sm">
                              {selectedProduct.brand}
                            </span>
                          )}
                        </div>

                        {activePhotoUrl ? (
                          <>
                            <img
                              src={activePhotoUrl}
                              alt={selectedProduct.name}
                              style={
                                hoverZoom.active
                                  ? {
                                      transform: 'scale(1.65)',
                                      transformOrigin: `${hoverZoom.x}% ${hoverZoom.y}%`,
                                    }
                                  : undefined
                              }
                              className="h-full w-full object-cover transition-transform duration-200 ease-out"
                            />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setZoomedPhotoUrl(activePhotoUrl);
                              }}
                              className="absolute bottom-3 right-3 z-10 flex h-9 items-center gap-1.5 rounded-full border border-white/25 bg-black/65 px-3 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-md transition hover:bg-[#133329]"
                            >
                              <Maximize2 className="h-3.5 w-3.5 text-[#d4b475]" />
                              Zoom Photo
                            </button>
                          </>
                        ) : (
                          <div
                            className="h-full w-full"
                            style={{ background: previewMeta?.swatchGradient }}
                          />
                        )}
                      </div>

                      {galleryImages.length > 1 && (
                        <div className="mt-3 grid grid-cols-4 gap-2.5">
                          {galleryImages.map((url, idx) => (
                            <button
                              key={`${url}-${idx}`}
                              type="button"
                              onClick={() => setActiveThumbIdx(idx)}
                              className={`relative aspect-[4/3] overflow-hidden rounded-xl border transition ${
                                activeThumbIdx === idx
                                  ? 'border-[#133329] ring-2 ring-[#b9975b]'
                                  : 'border-[#133329]/12 opacity-75 hover:opacity-100'
                              }`}
                            >
                              <img
                                src={url}
                                alt={`${selectedProduct.name} view ${idx + 1}`}
                                className="h-full w-full object-cover"
                              />
                              <span className="absolute inset-x-0 bottom-0 bg-black/55 py-0.5 text-center text-[8px] font-semibold uppercase tracking-wider text-white">
                                {idx === 0 ? 'Closeup' : 'Showroom'}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* RIGHT COLUMN: Pricing, Actions, Delivery & Specs Tabs */}
                <div className="flex flex-col lg:col-span-6">
                  <div className="rounded-2xl border border-[#133329]/12 bg-white p-5 shadow-sm sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#b9975b]">
                        {selectedProduct.brand
                          ? `${selectedProduct.brand} • ${selectedProduct.category}`
                          : selectedProduct.category}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                          selectedProduct.stock > 5
                            ? 'bg-emerald-50 text-emerald-800'
                            : selectedProduct.stock > 0
                            ? 'bg-amber-50 text-amber-800'
                            : 'bg-[#f6f1e9] text-[#133329]'
                        }`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {selectedProduct.stock > 5
                          ? `In Stock (${selectedProduct.stock} ready)`
                          : selectedProduct.stock > 0
                          ? `Only ${selectedProduct.stock} left`
                          : 'Made to Order'}
                      </span>
                    </div>

                    <h2 className="mt-2 font-serif text-2xl font-semibold leading-tight text-[#133329] sm:text-3xl">
                      {selectedProduct.name}
                    </h2>

                    {/* Rating & SKU Row */}
                    <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs">
                      <a
                        href="#pdp-reviews-section"
                        className="inline-flex items-center gap-1.5 font-medium text-[#133329] hover:text-[#b9975b]"
                      >
                        <span className="inline-flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`h-3.5 w-3.5 ${
                                averageRating && s <= Math.round(Number(averageRating))
                                  ? 'fill-[#b9975b] text-[#b9975b]'
                                  : !averageRating
                                  ? 'fill-[#b9975b]/35 text-[#b9975b]'
                                  : 'text-[#133329]/20'
                              }`}
                            />
                          ))}
                        </span>
                        <span>
                          {averageRating
                            ? `${averageRating} (${productReviews.length} reviews)`
                            : 'Showroom Verified Quality'}
                        </span>
                      </a>
                      <span className="text-[#18221e]/35">|</span>
                      <span className="font-mono text-[11px] text-[#18221e]/60">
                        SKU: {selectedProduct.sku}
                      </span>
                    </div>

                    {/* Price Block */}
                    <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 rounded-2xl border border-[#133329]/10 bg-[#f6f1e9]/70 px-4 py-3.5">
                      <div>
                        <div className="flex items-baseline gap-2">
                          <span className="font-serif text-3xl font-semibold text-[#133329]">
                            {selectedProduct.priceDisplay}
                          </span>
                          <span className="text-xs font-medium text-[#18221e]/65">
                            / {selectedProduct.supplyUnit || 'Per Piece'}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-[#18221e]/65">
                          Inclusive of GST Invoice • Special Architect &amp; Bulk BOQ Pricing Available
                        </p>
                      </div>
                    </div>

                    <p className="mt-4 text-xs leading-relaxed text-[#18221e]/80 sm:text-sm">
                      {selectedProduct.description}
                    </p>

                    {/* Desktop/Inline Quantity + CTA Actions */}
                    <div className="mt-5 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <div className="inline-flex h-11 items-center rounded-full border border-[#133329]/20 bg-[#f6f1e9] px-1.5 text-[#133329]">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                            className="flex h-8 w-8 items-center justify-center rounded-full transition hover:bg-white"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[28px] text-center text-xs font-semibold">
                            {qty}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() => setQty((prev) => Math.min(99, prev + 1))}
                            className="flex h-8 w-8 items-center justify-center rounded-full transition hover:bg-white"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={(e) => handleAddAndFly(e.currentTarget)}
                          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#133329] px-5 text-xs font-semibold uppercase tracking-[0.14em] text-[#f6f1e9] shadow-sm transition hover:bg-[#1e4a3b]"
                        >
                          {justAdded ? (
                            <>
                              <Check className="h-4 w-4 text-[#d4b475]" strokeWidth={3} />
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
                          onClick={handleBuyNow}
                          className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-[#d4b475] px-5 text-xs font-semibold uppercase tracking-[0.14em] text-[#133329] shadow-sm transition hover:bg-[#e1c489]"
                        >
                          <Zap className="h-3.5 w-3.5" />
                          Buy Now
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        <button
                          type="button"
                          onClick={handleWhatsAppEnquiry}
                          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-[#25D366]/50 bg-[#25D366]/10 px-3 text-[11px] font-semibold text-[#133329] transition hover:bg-[#25D366] hover:text-white"
                        >
                          <MessageCircle className="h-3.5 w-3.5 text-[#1ebe57]" />
                          Bulk / WhatsApp Quote
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleCompare(selectedProduct.id)}
                          className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-full border px-3 text-[11px] font-semibold transition ${
                            isCompared
                              ? 'border-[#133329] bg-[#133329] text-[#d4b475]'
                              : 'border-[#133329]/20 bg-white text-[#133329] hover:border-[#b9975b]'
                          }`}
                        >
                          <GitCompareArrows className="h-3.5 w-3.5" />
                          {isCompared ? 'In Compare' : 'Compare'}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(selectedProduct.id)}
                          className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-full border px-3 text-[11px] font-semibold transition ${
                            isWishlisted
                              ? 'border-[#b9975b] bg-[#b9975b] text-white'
                              : 'border-[#133329]/20 bg-white text-[#133329] hover:border-[#b9975b]'
                          }`}
                        >
                          <Heart
                            className="h-3.5 w-3.5"
                            fill={isWishlisted ? 'currentColor' : 'none'}
                          />
                          {isWishlisted ? 'Saved' : 'Wishlist'}
                        </button>
                      </div>
                    </div>

                    {/* Pincode Delivery Checker */}
                    <form
                      onSubmit={handleCheckPincode}
                      className="mt-5 rounded-xl border border-[#133329]/10 bg-[#f6f1e9]/55 p-3.5"
                    >
                      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#133329]/75">
                        <Truck className="h-3.5 w-3.5 text-[#b9975b]" />
                        Check Delivery &amp; Showroom Dispatch
                      </div>
                      <div className="mt-2 flex gap-2">
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={pincodeInput}
                          onChange={(e) =>
                            setPincodeInput(e.target.value.replace(/\D/g, '').slice(0, 6))
                          }
                          placeholder="Enter 6-digit Pincode (e.g. 412201)"
                          className="w-full rounded-lg border border-[#133329]/15 bg-white px-3 py-2 text-xs text-[#18221e] focus:border-[#b9975b] focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="shrink-0 rounded-lg bg-[#133329] px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#f6f1e9] transition hover:bg-[#1e4a3b]"
                        >
                          Check
                        </button>
                      </div>
                      {pincodeResult && (
                        <p className="mt-2 text-[11px] font-medium text-[#133329]">
                          {pincodeResult}
                        </p>
                      )}
                    </form>

                    {/* Brand Trust Badges */}
                    <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[10px]">
                      {[
                        { icon: ShieldCheck, label: '100% Genuine' },
                        { icon: Award, label: 'Brand Warranty' },
                        { icon: PackageCheck, label: 'Safe Crated Ship' },
                      ].map((item) => {
                        const Icon = item.icon;
                        return (
                          <div
                            key={item.label}
                            className="flex flex-col items-center gap-1 rounded-xl border border-[#133329]/10 bg-[#f6f1e9]/45 px-2 py-2.5 font-medium text-[#133329]"
                          >
                            <Icon className="h-4 w-4 text-[#b9975b]" />
                            <span>{item.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* TABBED SPECIFICATION / DETAILS / SHIPPING MATRIX */}
              <div className="mt-8 rounded-2xl border border-[#133329]/12 bg-white p-5 shadow-sm sm:p-7">
                <div className="flex flex-wrap gap-2 border-b border-[#133329]/10 pb-3">
                  {[
                    { id: 'specs' as const, label: 'Specifications' },
                    { id: 'details' as const, label: 'Description & Care' },
                    { id: 'shipping' as const, label: 'Showroom Pickup & Warranty' },
                  ].map((tabItem) => (
                    <button
                      key={tabItem.id}
                      type="button"
                      onClick={() => setPdpTab(tabItem.id)}
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] transition ${
                        pdpTab === tabItem.id
                          ? 'bg-[#133329] text-[#f6f1e9]'
                          : 'bg-[#f6f1e9] text-[#133329]/80 hover:text-[#133329]'
                      }`}
                    >
                      {tabItem.label}
                    </button>
                  ))}
                </div>

                {pdpTab === 'specs' && (
                  <div className="mt-4 grid grid-cols-1 divide-y divide-[#133329]/10 sm:grid-cols-2 sm:gap-x-8 sm:divide-y-0">
                    {[
                      ['SKU Code', selectedProduct.sku],
                      ['Brand / Studio', selectedProduct.brand || brandInfo.name],
                      ['Category', selectedProduct.category],
                      ['Dimensions', selectedProduct.dimensions],
                      ['Material & Finish', selectedProduct.material],
                      ['Supply Unit', selectedProduct.supplyUnit || 'Per Piece'],
                      [
                        'Showroom Zone',
                        zoneInfo
                          ? `${zoneInfo.indexLabel}. ${zoneInfo.title}`
                          : selectedProduct.zoneId,
                      ],
                      ['Catalog Source', selectedProduct.attributionSource || 'Flora Hub Showroom'],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="flex items-center justify-between gap-4 border-b border-[#133329]/10 py-3 text-xs"
                      >
                        <span className="uppercase tracking-[0.12em] text-[#18221e]/55">
                          {label}
                        </span>
                        <span className="text-right font-semibold text-[#133329]">
                          {value}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {pdpTab === 'details' && (
                  <div className="mt-4 space-y-3 text-xs leading-relaxed text-[#18221e]/80 sm:text-sm">
                    <p>{selectedProduct.description}</p>
                    <p>
                      Curated at our Solapur Road architectural showroom in Pune. For interior designers and residential projects, physical finish inspection and site compatibility checks are available with our showroom team prior to dispatch.
                    </p>
                  </div>
                )}

                {pdpTab === 'shipping' && (
                  <div className="mt-4 grid grid-cols-1 gap-4 text-xs leading-relaxed text-[#18221e]/80 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#133329]/10 bg-[#f6f1e9]/50 p-4">
                      <div className="flex items-center gap-2 font-semibold text-[#133329]">
                        <MapPin className="h-4 w-4 text-[#b9975b]" />
                        Pune Flagship Pickup &amp; Inspection
                      </div>
                      <p className="mt-1.5">{brandInfo.address}</p>
                      <p className="mt-1 font-medium text-[#133329]">
                        {brandInfo.showroomTimings}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#133329]/10 bg-[#f6f1e9]/50 p-4">
                      <div className="flex items-center gap-2 font-semibold text-[#133329]">
                        <ShieldCheck className="h-4 w-4 text-[#b9975b]" />
                        Genuine Brand Warranty &amp; Support
                      </div>
                      <p className="mt-1.5">
                        Supplied with official GST invoice and manufacturer warranty. Unused sealed hardware and fittings are eligible for 14-day showroom exchange.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* RELATED SHOWROOM PIECES */}
              {relatedProducts.length > 0 && (
                <section className="mt-8">
                  <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#b9975b]">
                    Complete The Look
                  </div>
                  <h3 className="mt-1 font-serif text-2xl font-semibold text-[#133329]">
                    Similar Showroom Pieces
                  </h3>
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                    {relatedProducts.map((rel) => (
                      <button
                        key={rel.id}
                        type="button"
                        onClick={() => setSelectedProduct(rel)}
                        className="group flex flex-col overflow-hidden rounded-2xl border border-[#133329]/12 bg-white text-left shadow-xs transition hover:-translate-y-1 hover:border-[#b9975b] hover:shadow-md"
                      >
                        <ProductThumbnail
                          productId={rel.id}
                          zoneId={rel.zoneId}
                          inspectPreset={rel.inspectPreset}
                          imageUrl={rel.imageUrl}
                          alt={rel.name}
                          categoryLabel={rel.category}
                          minimal
                          className="aspect-[4/3] w-full rounded-none border-0"
                        />
                        <div className="p-3">
                          <div className="truncate text-[9px] font-semibold uppercase tracking-wider text-[#b9975b]">
                            {rel.category}
                          </div>
                          <div className="mt-0.5 line-clamp-1 font-serif text-sm font-semibold text-[#133329]">
                            {rel.name}
                          </div>
                          <div className="mt-1 text-xs font-semibold text-[#133329]">
                            {rel.priceDisplay}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Client Reviews & Ratings Section */}
            <section
              id="pdp-reviews-section"
              className="mx-auto max-w-6xl border-t border-[#133329]/10 px-4 py-7 sm:px-8 sm:py-10"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#b9975b]">
                    Client Feedback
                  </div>
                  <h2 className="mt-1 font-serif text-2xl font-semibold text-[#133329]">
                    Reviews &amp; Ratings
                  </h2>
                </div>
                {averageRating ? (
                  <div className="flex items-center gap-2.5 rounded-full border border-[#133329]/12 bg-white px-4 py-2 shadow-sm">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-3.5 w-3.5 ${
                            star <= Math.round(Number(averageRating))
                              ? 'fill-[#b9975b] text-[#b9975b]'
                              : 'text-[#133329]/20'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-semibold text-[#133329]">
                      {averageRating} / 5
                    </span>
                    <span className="text-xs text-[#18221e]/55">
                      ({productReviews.length} {productReviews.length === 1 ? 'review' : 'reviews'})
                    </span>
                  </div>
                ) : (
                  <span className="text-xs text-[#18221e]/55">
                    No reviews yet — be the first to review
                  </span>
                )}
              </div>

              <div className="mt-6 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
                {/* Write a Review Form */}
                <div className="rounded-2xl border border-[#133329]/10 bg-white p-5 shadow-sm">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#133329]">
                    <MessageSquarePlus className="h-4 w-4 text-[#b9975b]" />
                    Write a Review
                  </div>

                  {!userProfile ? (
                    <div className="mt-4 rounded-xl border border-[#133329]/10 bg-[#f6f1e9]/70 p-4 text-xs text-[#18221e]/75">
                      <p>Sign in with your account to share a verified product review.</p>
                      <button
                        type="button"
                        onClick={() => openAuthModal('login')}
                        className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#133329] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#f6f1e9] transition hover:bg-[#1e4a3b]"
                      >
                        Sign in to Review
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleReviewSubmit} className="mt-4 space-y-3.5">
                      <div>
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#18221e]/55">
                          Your Rating
                        </span>
                        <div className="mt-1.5 flex items-center gap-1.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              aria-label={`Rate ${star} out of 5`}
                              onClick={() => setReviewRating(star)}
                              className="rounded-md p-1 transition hover:scale-110"
                            >
                              <Star
                                className={`h-5 w-5 ${
                                  star <= reviewRating
                                    ? 'fill-[#b9975b] text-[#b9975b]'
                                    : 'text-[#133329]/20'
                                }`}
                              />
                            </button>
                          ))}
                          <span className="ml-2 text-xs font-medium text-[#133329]">
                            {reviewRating} / 5
                          </span>
                        </div>
                      </div>

                      <div>
                        <input
                          type="text"
                          value={reviewTitle}
                          onChange={(e) => setReviewTitle(e.target.value)}
                          maxLength={120}
                          placeholder="Headline (optional, e.g. Gorgeous finish)"
                          className="w-full rounded-xl border border-[#133329]/15 bg-[#fbf8f3] px-3.5 py-2.5 text-xs text-[#18221e] outline-none focus:border-[#b9975b]"
                        />
                      </div>

                      <div>
                        <textarea
                          rows={3}
                          required
                          minLength={5}
                          maxLength={1000}
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          placeholder="Share your experience with the finish, build quality, or showroom consultation..."
                          className="w-full rounded-xl border border-[#133329]/15 bg-[#fbf8f3] px-3.5 py-2.5 text-xs text-[#18221e] outline-none focus:border-[#b9975b]"
                        />
                      </div>

                      {reviewError && (
                        <p className="text-xs text-red-600">{reviewError}</p>
                      )}

                      <button
                        type="submit"
                        disabled={isSubmittingReview}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#133329] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f6f1e9] transition hover:bg-[#1e4a3b] disabled:opacity-50"
                      >
                        {isSubmittingReview ? 'Publishing...' : 'Publish Review'}
                      </button>
                    </form>
                  )}
                </div>

                {/* Reviews List */}
                <div className="space-y-3">
                  {productReviews.length === 0 ? (
                    <div className="flex h-full min-h-[160px] items-center justify-center rounded-2xl border border-dashed border-[#133329]/15 bg-white/60 p-6 text-center text-xs text-[#18221e]/55">
                      Clients who inspect or install this piece can share their rating and feedback here.
                    </div>
                  ) : (
                    productReviews.map((review) => {
                      const canDelete =
                        isAdminAuthorized ||
                        (userProfile && review.userId === userProfile.uid);
                      return (
                        <article
                          key={review.id}
                          className="rounded-2xl border border-[#133329]/10 bg-white p-4 shadow-sm"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star
                                    key={star}
                                    className={`h-3.5 w-3.5 ${
                                      star <= review.rating
                                        ? 'fill-[#b9975b] text-[#b9975b]'
                                        : 'text-[#133329]/15'
                                    }`}
                                  />
                                ))}
                              </div>
                              {review.title && (
                                <h3 className="mt-1.5 text-sm font-semibold text-[#133329]">
                                  {review.title}
                                </h3>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] text-[#18221e]/45">
                                {review.createdAt}
                              </span>
                              {canDelete && (
                                <button
                                  type="button"
                                  aria-label="Delete review"
                                  onClick={() => {
                                    deleteProductReview(review.id).catch(() => {});
                                  }}
                                  className="rounded-full p-1 text-[#18221e]/45 transition hover:bg-red-50 hover:text-red-600"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-[#18221e]/75">
                            {review.comment}
                          </p>
                          <div className="mt-2.5 flex items-center gap-2 text-[10px] font-medium text-[#133329]/70">
                            <span>{review.userName}</span>
                            {review.userRole && (
                              <span className="rounded-full bg-[#f6f1e9] px-2 py-0.5 text-[9px] text-[#b9975b]">
                                {review.userRole}
                              </span>
                            )}
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </div>
            </section>
          </main>

          {/* Sticky Mobile/Tablet Bottom Action Bar */}
          <footer className="absolute bottom-0 inset-x-0 z-20 grid grid-cols-[auto_1fr_auto] gap-2 border-t border-[#133329]/10 bg-white/95 px-4 pb-[calc(.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl sm:px-8 sm:py-4 lg:hidden">
            <div className="inline-flex h-12 items-center rounded-full border border-[#133329]/20 bg-[#f6f1e9] px-1.5 text-[#133329]">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                className="flex h-8 w-8 items-center justify-center rounded-full transition hover:bg-white"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[22px] text-center text-xs font-semibold">
                {qty}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((prev) => Math.min(99, prev + 1))}
                className="flex h-8 w-8 items-center justify-center rounded-full transition hover:bg-white"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={(event) => handleAddAndFly(event.currentTarget)}
              className="flex h-12 items-center justify-center gap-2 rounded-full bg-[#133329] text-xs font-semibold uppercase tracking-[0.14em] text-[#f6f1e9]"
            >
              {justAdded ? (
                <>
                  <Check className="h-4 w-4 text-[#d4b475]" strokeWidth={3} />
                  Added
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
              onClick={handleBuyNow}
              className="flex h-12 items-center justify-center gap-1.5 rounded-full bg-[#d4b475] px-4 text-xs font-semibold uppercase tracking-[0.12em] text-[#133329]"
            >
              <Zap className="h-3.5 w-3.5" />
              Buy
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
