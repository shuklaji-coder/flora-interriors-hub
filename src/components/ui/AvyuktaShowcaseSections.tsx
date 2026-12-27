import { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BadgePercent,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Package,
  Play,
  ShieldCheck,
  Truck,
  Users,
  Video,
} from 'lucide-react';
import { shopMediaConfig } from '../../config/shopMedia';
import type { ProductCategory, ProductItem } from '../../config/showroomConfig';
import { useShowroomStore } from '../../store/useShowroomStore';
import { ProductCard } from './ProductCard';

const BENTO_COLLECTIONS: Array<{
  id: string;
  tag: string;
  title: string;
  category: ProductCategory;
  imageUrl: string;
  cta: string;
}> = [
  {
    id: 'bento-lights',
    tag: 'Signature Luminaires',
    title: 'Crystal & Brass Chandeliers',
    category: 'Fancy Lights',
    imageUrl: '/photos/IMG_4869.webp',
    cta: 'Shop Collection',
  },
  {
    id: 'bento-kitchen',
    tag: 'Trending Now',
    title: 'Fluted Glass Modular Kitchens',
    category: 'Modular Kitchen',
    imageUrl: '/photos/IMG_4857.webp',
    cta: 'Explore Kitchens',
  },
  {
    id: 'bento-decor',
    tag: 'Curator’s Pick',
    title: 'Sculptures & Collector Art',
    category: 'Decor & Art',
    imageUrl: '/photos/IMG_4882.webp',
    cta: 'Discover Décor',
  },
  {
    id: 'bento-bath',
    tag: 'Authorized Studio',
    title: 'Jaquar & Cera Bath Suites',
    category: 'Bath Fittings',
    imageUrl: '/photos/IMG_4849.webp',
    cta: 'View Bath Range',
  },
  {
    id: 'bento-curtains',
    tag: 'Luxe Living',
    title: 'Belgian Curtains & Wall Clocks',
    category: 'Curtains',
    imageUrl: '/photos/IMG_4862.webp',
    cta: 'Shop Textiles',
  },
];

type BestsellerTab = 'top-selling' | 'trending' | 'recent' | 'top-rated';

export function TrustStripBar() {
  return (
    <div className="border-b border-[#133329]/10 bg-white/80 px-3 py-2.5 sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-1.5 text-[11px] font-medium text-[#133329]/85 sm:text-xs">
        <span className="inline-flex items-center gap-1.5">
          <Users className="h-3.5 w-3.5 text-[#b9975b]" />
          Trusted by 10,000+ Clients &amp; Designers
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Truck className="h-3.5 w-3.5 text-[#b9975b]" />
          Delivering Across Pune &amp; 100+ Cities
        </span>
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-[#b9975b]" />
          100% Genuine Branded Products
        </span>
      </div>
    </div>
  );
}

export function WhatsNewBentoGrid({
  onSelectCategory,
}: {
  onSelectCategory: (cat: ProductCategory) => void;
}) {
  const [lead, ...rest] = BENTO_COLLECTIONS;

  return (
    <section aria-label="Curated Collections Bento Grid" className="mt-12 sm:mt-16">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#133329]/12 pb-4">
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#b9975b]">
            Curated For You
          </div>
          <h3 className="mt-1 font-serif text-2xl font-semibold text-[#133329] sm:text-3xl lg:text-4xl">
            What&apos;s New at Flora{' '}
            <span className="italic text-[#b9975b]">Interiors Hub</span>
          </h3>
        </div>
        <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#133329]/65">
          Tap any look to shop the collection
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3.5 sm:gap-4 lg:grid-cols-12">
        {/* Large Tall Feature Tile (Left) */}
        <motion.button
          type="button"
          whileHover={{ y: -3 }}
          onClick={() => onSelectCategory(lead.category)}
          className="group relative min-h-[280px] overflow-hidden rounded-2xl border border-[#133329]/12 bg-[#133329] text-left shadow-sm lg:col-span-5 lg:min-h-[430px]"
        >
          <img
            src={lead.imageUrl}
            alt={lead.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
            <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#d4b475]">
              {lead.tag}
            </div>
            <h4 className="mt-1 font-serif text-2xl font-semibold text-white sm:text-3xl">
              {lead.title}
            </h4>
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#133329] transition group-hover:bg-[#d4b475]">
              {lead.cta}
              <ArrowRight className="h-3 w-3" />
            </span>
          </div>
        </motion.button>

        {/* 2x2 Grid (Right) */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 lg:col-span-7">
          {rest.map((tile) => (
            <motion.button
              key={tile.id}
              type="button"
              whileHover={{ y: -3 }}
              onClick={() => onSelectCategory(tile.category)}
              className="group relative aspect-[16/10] overflow-hidden rounded-2xl border border-[#133329]/12 bg-[#133329] text-left shadow-sm lg:aspect-auto lg:min-h-[205px]"
            >
              <img
                src={tile.imageUrl}
                alt={tile.title}
                loading="lazy"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                <div className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#d4b475]">
                  {tile.tag}
                </div>
                <h4 className="mt-0.5 font-serif text-xl font-semibold text-white">
                  {tile.title}
                </h4>
                <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#f6f1e9] transition group-hover:text-[#d4b475]">
                  {tile.cta}
                  <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function RealHomesReelsSection() {
  const reelTrackRef = useRef<HTMLDivElement | null>(null);
  const [activeReelId, setActiveReelId] = useState<string | null>(null);
  const reels = useMemo(
    () => shopMediaConfig.videos.filter((v) => Boolean(v.videoUrl)),
    []
  );

  const scrollReels = (dir: -1 | 1) => {
    reelTrackRef.current?.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  return (
    <section
      aria-label="Real Homes Real Transformations Showroom Reels"
      className="mt-14 overflow-hidden rounded-2xl bg-[#133329] px-4 py-10 text-[#f6f1e9] shadow-lg sm:mt-20 sm:rounded-3xl sm:px-8 sm:py-14"
    >
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d4b475]/55 bg-[#d4b475]/10 px-4 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#d4b475]">
          <Video className="h-3 w-3" />
          Follow Our Journey
        </span>
        <h3 className="mt-3 font-serif text-3xl font-semibold text-white sm:text-4xl">
          Real Homes.{' '}
          <span className="italic text-[#d4b475]">Real Transformations.</span>
        </h3>
        <p className="mt-1 text-xs font-medium tracking-widest text-[#d4b475]">
          #MySpaceByFlora • Pune Flagship Walkthroughs
        </p>
      </div>

      <div className="relative mt-8">
        <button
          type="button"
          aria-label="Scroll reels left"
          onClick={() => scrollReels(-1)}
          className="absolute -left-1 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#133329]/90 text-white shadow-lg transition hover:border-[#d4b475] sm:flex"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          aria-label="Scroll reels right"
          onClick={() => scrollReels(1)}
          className="absolute -right-1 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#133329]/90 text-white shadow-lg transition hover:border-[#d4b475] sm:flex"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        <div
          ref={reelTrackRef}
          className="no-scrollbar flex gap-4 overflow-x-auto pb-2 sm:px-4"
        >
          {reels.map((reel) => {
            const isPlaying = activeReelId === reel.id;
            return (
              <div
                key={reel.id}
                className="group relative aspect-[9/14] w-[220px] shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-black shadow-md transition-transform duration-300 hover:-translate-y-1 sm:w-[250px]"
              >
                {isPlaying && reel.videoUrl ? (
                  <video
                    src={reel.videoUrl}
                    poster={reel.posterUrl}
                    controls
                    autoPlay
                    playsInline
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <>
                    <img
                      src={reel.posterUrl}
                      alt={reel.title}
                      loading="lazy"
                      className="h-full w-full object-cover opacity-90 transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/25" />
                    <button
                      type="button"
                      aria-label={`Play ${reel.title}`}
                      onClick={() => setActiveReelId(reel.id)}
                      className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-black/55 text-white backdrop-blur-sm transition group-hover:scale-110 group-hover:border-[#d4b475] group-hover:bg-[#d4b475] group-hover:text-[#133329]"
                    >
                      <Play className="ml-0.5 h-5 w-5 fill-current" />
                    </button>
                    <div className="absolute inset-x-0 bottom-0 p-3.5">
                      <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#d4b475] backdrop-blur-sm">
                        {reel.durationLabel}
                      </span>
                      <div className="mt-1.5 line-clamp-2 font-serif text-base font-medium leading-tight text-white">
                        {reel.title}
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-7 flex justify-center">
        <a
          href="https://wa.me/918655870090?text=Hello%20Flora%20Interiors%20Hub%2C%20please%20share%20live%20showroom%20videos%20and%20catalog%20details."
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-[#d4b475] px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#133329] transition hover:bg-[#e1c489]"
        >
          Request Live Showroom Video Tour
          <ArrowRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </section>
  );
}

export function ElevateLifestyleSection({
  onLaunchVirtualTour,
}: {
  onLaunchVirtualTour: () => void;
}) {
  const setActiveExperienceModal = useShowroomStore((s) => s.setActiveExperienceModal);

  const cards = [
    {
      id: 'exp-bouquet',
      title: 'BOUQUET OF PRODUCTS',
      subtitle: 'Curated Bath, Kitchen & Lighting Bundles',
      imageUrl: '/photos/IMG_4857.webp',
      onClick: () => setActiveExperienceModal('bouquet'),
    },
    {
      id: 'exp-associate',
      title: 'ASSOCIATE WITH US',
      subtitle: 'Architect, Designer & Trade Partner Program',
      imageUrl: '/photos/IMG_4853.webp',
      onClick: () => setActiveExperienceModal('associates'),
    },
    {
      id: 'exp-makeover',
      title: 'SMART MAKEOVER',
      subtitle: 'Room-by-Room Guided Interior Upgrades',
      imageUrl: '/photos/IMG_4862.webp',
      onClick: () => setActiveExperienceModal('makeover'),
    },
    {
      id: 'exp-virtual-tour',
      title: 'VIRTUAL SHOWROOM TOUR',
      subtitle: 'Explore All 6 Pune Showroom Zones Live',
      imageUrl: '/photos/IMG_4848.webp',
      onClick: onLaunchVirtualTour,
    },
  ];

  return (
    <section aria-label="Our Expertise Elevate Your Lifestyle" className="mt-14 sm:mt-20">
      <div className="text-center">
        <div className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#b9975b]">
          Our Expertise
        </div>
        <h3 className="mt-1 font-serif text-3xl font-semibold text-[#133329] sm:text-4xl">
          Elevate Your <span className="italic text-[#b9975b]">Lifestyle</span>
        </h3>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <motion.button
            key={card.id}
            type="button"
            whileHover={{ y: -6 }}
            whileTap={{ scale: 0.98 }}
            onClick={card.onClick}
            className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#133329]/12 bg-[#133329] text-left shadow-sm transition hover:border-[#b9975b] hover:shadow-xl"
          >
            <img
              src={card.imageUrl}
              alt={card.title}
              loading="lazy"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
              <div className="text-[10px] font-medium text-[#ebe2d3]/85">
                {card.subtitle}
              </div>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span className="text-sm font-bold uppercase tracking-[0.1em] text-white">
                  {card.title}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#d4b475] transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </section>
  );
}

export function ShopBestsellersTabs({
  onJumpToZone,
}: {
  onJumpToZone: (product: ProductItem) => void;
}) {
  const [activeTab, setActiveTab] = useState<BestsellerTab>('top-selling');
  const products = useShowroomStore((s) => s.products);
  const reviews = useShowroomStore((s) => s.reviews);
  const wishlistIds = useShowroomStore((s) => s.wishlistIds);
  const toggleWishlist = useShowroomStore((s) => s.toggleWishlist);
  const setSelectedProduct = useShowroomStore((s) => s.setSelectedProduct);
  const addToCart = useShowroomStore((s) => s.addToCart);

  const tabProducts = useMemo(() => {
    if (activeTab === 'top-selling') {
      const list = products.filter((p) => p.bestSeller);
      return (list.length >= 4 ? list : products).slice(0, 8);
    }
    if (activeTab === 'trending') {
      const list = products.filter((p) => p.featured);
      return (list.length >= 4 ? list : products).slice(0, 8);
    }
    if (activeTab === 'recent') {
      return [...products].slice(-8).reverse();
    }
    // top-rated
    const ratingMap = new Map<string, number>();
    for (const r of reviews) {
      ratingMap.set(r.productId, (ratingMap.get(r.productId) || 0) + r.rating);
    }
    return [...products]
      .sort((a, b) => (ratingMap.get(b.id) || 0) - (ratingMap.get(a.id) || 0))
      .slice(0, 8);
  }, [activeTab, products, reviews]);

  const tabs: { id: BestsellerTab; label: string }[] = [
    { id: 'top-selling', label: 'Top Selling' },
    { id: 'trending', label: 'Trending Products' },
    { id: 'recent', label: 'Recently Added' },
    { id: 'top-rated', label: 'Top Rated' },
  ];

  return (
    <section aria-label="Shop Our Bestsellers" className="mt-14 sm:mt-20">
      <div className="text-center">
        <div className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#b9975b]">
          Handpicked For You
        </div>
        <h3 className="mt-1 font-serif text-3xl font-semibold text-[#133329] sm:text-4xl">
          Shop Our <span className="italic text-[#b9975b]">Bestsellers</span>
        </h3>

        <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-[#133329]/15 bg-white/85 p-1.5 shadow-xs backdrop-blur-md">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative rounded-full px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] transition ${
                  active
                    ? 'bg-[#133329] text-[#f6f1e9] shadow-sm'
                    : 'text-[#133329]/75 hover:text-[#133329]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
        {tabProducts.map((product, idx) => (
          <ProductCard
            key={`${activeTab}-${product.id}`}
            product={product}
            isWished={wishlistIds.includes(product.id)}
            onSelect={setSelectedProduct}
            onToggleWishlist={toggleWishlist}
            onAddToCart={addToCart}
            onJumpToZone={onJumpToZone}
            index={idx}
          />
        ))}
      </div>
    </section>
  );
}

export function DigitalVideoShowcase() {
  const featuredVideos = useMemo(
    () => shopMediaConfig.videos.filter((v) => v.aspect === '16:9' && v.videoUrl).slice(0, 4),
    []
  );
  const [selectedVideo, setSelectedVideo] = useState(featuredVideos[0]);

  if (!selectedVideo) return null;

  return (
    <section aria-label="Product Showcase Digital Experience" className="mt-14 sm:mt-20">
      <div className="text-center">
        <div className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#b9975b]">
          Product Showcase
        </div>
        <h3 className="mt-1 font-serif text-3xl font-semibold text-[#133329] sm:text-4xl">
          See the Future of{' '}
          <span className="italic text-[#b9975b]">Digital Showroom</span>
        </h3>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-[#133329]/12 bg-white p-3 shadow-sm sm:rounded-3xl sm:p-5">
        <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-black sm:rounded-2xl">
          <video
            key={selectedVideo.id}
            src={selectedVideo.videoUrl || undefined}
            poster={selectedVideo.posterUrl}
            controls
            playsInline
            className="h-full w-full object-cover"
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {featuredVideos.map((vid) => {
            const active = vid.id === selectedVideo.id;
            return (
              <button
                key={vid.id}
                type="button"
                onClick={() => setSelectedVideo(vid)}
                className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition ${
                  active
                    ? 'border-[#133329] bg-[#133329] text-[#f6f1e9] shadow-sm'
                    : 'border-[#133329]/12 bg-[#f6f1e9]/60 text-[#133329] hover:border-[#b9975b]'
                }`}
              >
                <img
                  src={vid.posterUrl}
                  alt={vid.title}
                  className="h-10 w-14 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0">
                  <div
                    className={`text-[9px] font-semibold uppercase tracking-wider ${
                      active ? 'text-[#d4b475]' : 'text-[#b9975b]'
                    }`}
                  >
                    {vid.categoryLabel}
                  </div>
                  <div className="truncate text-xs font-semibold">{vid.title}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function FooterUspStrip() {
  const usps = [
    {
      icon: Truck,
      title: 'Free Pune Delivery',
      desc: 'Across eligible showroom orders',
    },
    {
      icon: CheckCircle2,
      title: 'Easy Returns',
      desc: 'Hassle-free sealed item support',
    },
    {
      icon: BadgePercent,
      title: 'Best Trade Prices',
      desc: 'Direct dealer & BOQ pricing',
    },
    {
      icon: Package,
      title: '24+ Top Brands',
      desc: 'Widest curated interior supply',
    },
    {
      icon: Award,
      title: '100% Authentic',
      desc: 'Genuine GST & warranty backed',
    },
  ];

  return (
    <div className="border-t border-[#133329]/15 bg-[#133329] px-4 py-6 text-[#f6f1e9] sm:px-8">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {usps.map((usp) => {
          const Icon = usp.icon;
          return (
            <div
              key={usp.title}
              className="flex items-center gap-3 rounded-xl border border-white/12 bg-white/5 px-3.5 py-3"
            >
              <Icon className="h-5 w-5 shrink-0 text-[#d4b475]" />
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-white">
                  {usp.title}
                </div>
                <div className="truncate text-[10px] text-[#ebe2d3]/75">
                  {usp.desc}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function FloatingWhatsAppButton() {
  return (
    <a
      href="https://wa.me/918655870090?text=Hello%20FLORA%20INTERIORS%20HUB%2C%20I%20would%20like%20assistance%20with%20interior%20products%20%26%20pricing."
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      title="Chat with Flora Interiors Hub on WhatsApp"
      className="fixed bottom-[calc(.75rem+env(safe-area-inset-bottom))] left-3 z-30 inline-flex h-11 items-center gap-2 rounded-full bg-[#25D366] px-3.5 text-xs font-semibold text-white shadow-lg transition hover:scale-105 hover:bg-[#1ebe57] sm:bottom-6 sm:left-8 sm:h-12 sm:px-4"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.12c-.24.68-1.41 1.31-1.95 1.39-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.26-4.79-4.18-4.94-4.37-.14-.19-1.18-1.57-1.18-3 0-1.43.75-2.13 1.01-2.42.26-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .89 2.15.07.15.12.32.02.51-.1.19-.15.31-.29.48-.15.17-.3.38-.43.51-.14.14-.29.29-.12.58.17.29.75 1.24 1.61 2.01 1.11.99 2.04 1.3 2.33 1.44.29.15.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.15.26.1 1.68.79 1.97.94.29.14.48.22.55.34.07.12.07.69-.17 1.37z" />
      </svg>
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
