import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  GitCompareArrows,
  Heart,
  Image as ImageIcon,
  Maximize2,
  MessageSquarePlus,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { useShowroomStore } from '../../store/useShowroomStore';
import { getProductPreviewMeta } from '../../utils/productThumbnailRenderer';

export function ProductQuickView() {
  const [mediaTab, setMediaTab] = useState<'photo' | 'video'>('photo');
  const [zoomedPhotoUrl, setZoomedPhotoUrl] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState(false);
  const [qty, setQty] = useState(1);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const selectedProduct = useShowroomStore((s) => s.selectedProduct);
  const setSelectedProduct = useShowroomStore((s) => s.setSelectedProduct);
  const addToCart = useShowroomStore((s) => s.addToCart);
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

  useEffect(() => {
    setMediaTab('photo');
    setZoomedPhotoUrl(null);
    setJustAdded(false);
    setQty(1);
    setReviewRating(5);
    setReviewTitle('');
    setReviewComment('');
    setReviewError(null);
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

  const resolvedPhotoUrl = selectedProduct.imageUrl || previewMeta?.imageUrl;
  const hasVideo = Boolean(selectedProduct.videoUrl);
  const isWishlisted = wishlistIds.includes(selectedProduct.id);
  const isCompared = compareIds.includes(selectedProduct.id);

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

            {/* Client Reviews & Ratings Section */}
            <section className="mx-auto max-w-6xl border-t border-[#133329]/10 px-4 py-7 sm:px-8 sm:py-10">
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

          <footer className="absolute bottom-0 inset-x-0 z-20 grid grid-cols-[auto_1fr_auto_auto] gap-2 border-t border-[#133329]/10 bg-white/95 px-4 pb-[calc(.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl sm:px-8 sm:py-4">
            <div className="inline-flex h-12 items-center rounded-full border border-[#133329]/20 bg-[#f6f1e9] px-1.5 text-[#133329]">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                className="flex h-8 w-8 items-center justify-center rounded-full transition hover:bg-white"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[24px] text-center text-xs font-semibold">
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
              animate={
                justAdded
                  ? { scale: [1, 0.96, 1.04, 1], backgroundColor: ['#133329', '#1e4a3b', '#b9975b', '#133329'] }
                  : { scale: 1 }
              }
              whileTap={{ scale: 0.94 }}
              onClick={(event) => {
                addToCart(selectedProduct, qty);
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
              aria-label="Compare product"
              title="Add to Compare"
              onClick={() => toggleCompare(selectedProduct.id)}
              className={`flex h-12 w-12 items-center justify-center rounded-full border ${
                isCompared
                  ? 'border-[#133329] bg-[#133329] text-[#d4b475]'
                  : 'border-[#133329]/20 bg-white text-[#133329]'
              }`}
            >
              <GitCompareArrows className="h-4 w-4" />
            </button>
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
