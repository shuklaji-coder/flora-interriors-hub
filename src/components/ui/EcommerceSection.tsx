import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Camera,
  CheckCircle2,
  ChevronDown,
  Mail,
  MapPin,
  Maximize2,
  MessageCircle,
  Pause,
  Phone,
  Play,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { shopMediaConfig } from '../../config/shopMedia';
import { PARTNER_BRANDS, type PartnerBrand } from '../../config/partnerBrands';
import {
  showroomConfig,
  type ProductCategory,
  type ProductItem,
  type ZoneId,
} from '../../config/showroomConfig';
import { getWhatsAppShareUrl } from '../../services/firestoreShop';
import { useShowroomStore } from '../../store/useShowroomStore';
import {
  BrowseByCategoriesSection,
  DigitalVideoShowcase,
  ElevateLifestyleSection,
  FooterUspStrip,
  RealHomesReelsSection,
  ShopBestsellersTabs,
  TrustStripBar,
  WhatsNewBentoGrid,
} from './AvyuktaShowcaseSections';
import { BrandPartnersSection } from './BrandPartnersSection';
import { ProductCard } from './ProductCard';

interface EcommerceSectionProps {
  onJumpToZone: (progress: number) => void;
}

const CATEGORIES: Array<'All' | ProductCategory> = [
  'All',
  'Sanitaryware',
  'Bath Fittings',
  'Modular Kitchen',
  'Fancy Hardware',
  'Mattress',
  'Curtains',
  'Pillows',
  'Fancy Lights',
  'Veneer',
  'Laminate',
  'Plywood',
  'Surface Finishes',
  'Kitchen Essentials',
  'Architectural Fixtures',
  'Lighting',
  'Textiles & Rugs',
  'Seating',
  'Dining',
  'Tables & Storage',
  'Decor & Art',
  'Botanicals',
];

const SHOWROOM_SECTIONS: Array<{
  category: ProductCategory;
  label: string;
  subtitle: string;
  imageUrl: string;
}> = [
  {
    category: 'Sanitaryware',
    label: 'Sanitaryware',
    subtitle: 'Basins, Rimless WCs & Vanity Sets',
    imageUrl: '/photos/IMG_4849.webp',
  },
  {
    category: 'Bath Fittings',
    label: 'Bath Fittings',
    subtitle: 'Jaquar, Cera & Rain Showers',
    imageUrl: '/photos/IMG_4849.webp',
  },
  {
    category: 'Modular Kitchen',
    label: 'Modular Kitchen',
    subtitle: 'Hafele, Hettich & Fluted Islands',
    imageUrl: '/photos/IMG_4857.webp',
  },
  {
    category: 'Fancy Hardware',
    label: 'Fancy Hardware',
    subtitle: 'PVD Handles, Locks & Profiles',
    imageUrl: '/photos/IMG_4852.webp',
  },
  {
    category: 'Mattress',
    label: 'Mattress',
    subtitle: 'Orthopedic, Memory Foam & Latex',
    imageUrl: '/photos/IMG_4866.webp',
  },
  {
    category: 'Curtains',
    label: 'Curtains',
    subtitle: 'Belgian Sheers, Jacquard & Tracks',
    imageUrl: '/photos/IMG_4862.webp',
  },
  {
    category: 'Pillows',
    label: 'Pillows',
    subtitle: 'Cloud Sleeping & Accent Cushions',
    imageUrl: '/photos/IMG_4865.webp',
  },
  {
    category: 'Fancy Lights',
    label: 'Fancy Lights',
    subtitle: 'Crystal Chandeliers & Wall Sconces',
    imageUrl: '/photos/IMG_4869.webp',
  },
  {
    category: 'Veneer',
    label: 'Veneer',
    subtitle: 'Smoked Walnut & Burma Teak Sheets',
    imageUrl: '/assets/textures/walnut_veneer_02/map.jpg',
  },
  {
    category: 'Laminate',
    label: 'Laminate',
    subtitle: 'Greenlam 1mm Matte & Textured HPL',
    imageUrl: '/photos/IMG_4852.webp',
  },
  {
    category: 'Plywood',
    label: 'Plywood',
    subtitle: 'IS:710 Marine & Calibrated BWR',
    imageUrl: '/photos/IMG_4855.webp',
  },
];

export function EcommerceSection({ onJumpToZone }: EcommerceSectionProps) {
  const products = useShowroomStore((s) => s.products);
  const banners = useShowroomStore((s) => s.banners);
  const wishlistIds = useShowroomStore((s) => s.wishlistIds);
  const setSelectedProduct = useShowroomStore((s) => s.setSelectedProduct);
  const addToCart = useShowroomStore((s) => s.addToCart);
  const toggleWishlist = useShowroomStore((s) => s.toggleWishlist);
  const submitEnquiry = useShowroomStore((s) => s.submitEnquiry);

  const selectedCategory = useShowroomStore((s) => s.catalogueCategory);
  const setSelectedCategory = useShowroomStore((s) => s.setCatalogueCategory);
  const selectedBrandFilter = useShowroomStore((s) => s.selectedBrandFilter);
  const setSelectedBrandFilter = useShowroomStore((s) => s.setSelectedBrandFilter);
  const setActiveExperienceModal = useShowroomStore((s) => s.setActiveExperienceModal);
  const setQualityTier = useShowroomStore((s) => s.setQualityTier);
  const [selectedZone, setSelectedZone] = useState<'all' | ZoneId>('all');
  const [catalogueQuery, setCatalogueQuery] = useState('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'name-asc'>('featured');
  const [viewLimit, setViewLimit] = useState<12 | 30 | 'all'>(30);
  const [isProductMarqueePaused, setIsProductMarqueePaused] = useState(false);
  const [isGalleryMarqueePaused, setIsGalleryMarqueePaused] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<{
    url: string;
    title: string;
    caption: string;
  } | null>(null);
  const [clientRole, setClientRole] = useState<'Homeowner' | 'Interior Designer / Trade'>(
    'Homeowner'
  );
  const [enquirySentId, setEnquirySentId] = useState<string | null>(null);
  const [isSubmittingEnquiry, setIsSubmittingEnquiry] = useState(false);
  const [whatsappNotice, setWhatsappNotice] = useState<string | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [enquiryForm, setEnquiryForm] = useState({
    name: '',
    email: '',
    phone: '',
    deliveryAddress: '',
    city: '',
    pincode: '',
    interest: 'Complete Interior Supply & Finishes',
    notes: '',
  });

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: products.length };
    for (const p of products) {
      counts[p.category] = (counts[p.category] || 0) + 1;
    }
    return counts;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = catalogueQuery.trim().toLowerCase();
    const activeBrandObj = selectedBrandFilter
      ? PARTNER_BRANDS.find((b) => b.name === selectedBrandFilter)
      : undefined;

    const matched = products.filter((p) => {
      const catMatch = selectedCategory === 'All' || p.category === selectedCategory;
      const zoneMatch = selectedZone === 'all' || p.zoneId === selectedZone;
      if (!catMatch || !zoneMatch) return false;
      if (activeBrandObj) {
        const text = `${p.name} ${p.material} ${p.description} ${p.category}`.toLowerCase();
        const keywordHit = activeBrandObj.searchKeywords.some((kw) => text.includes(kw));
        const categoryHit = p.category === activeBrandObj.primaryCategory;
        if (!keywordHit && !categoryHit) return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.material.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });

    const sorted = [...matched];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => (a.pricePlaceholderValue || 0) - (b.pricePlaceholderValue || 0));
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => (b.pricePlaceholderValue || 0) - (a.pricePlaceholderValue || 0));
    } else if (sortBy === 'name-asc') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      sorted.sort((a, b) => {
        const aScore = (a.featured ? 2 : 0) + (a.bestSeller ? 1 : 0);
        const bScore = (b.featured ? 2 : 0) + (b.bestSeller ? 1 : 0);
        return bScore - aScore;
      });
    }
    return sorted;
  }, [products, selectedCategory, selectedZone, selectedBrandFilter, catalogueQuery, sortBy]);

  const visibleProducts = useMemo(
    () => (viewLimit === 'all' ? filteredProducts : filteredProducts.slice(0, viewLimit)),
    [filteredProducts, viewLimit]
  );

  const activeFilterCount =
    (selectedCategory !== 'All' ? 1 : 0) +
    (selectedZone !== 'all' ? 1 : 0) +
    (selectedBrandFilter ? 1 : 0) +
    (catalogueQuery.trim() ? 1 : 0);

  const handleSelectBrand = (brand: PartnerBrand) => {
    if (selectedBrandFilter === brand.name) {
      setSelectedBrandFilter(null);
      return;
    }
    setSelectedBrandFilter(brand.name);
    setSelectedCategory('All');
    setSelectedZone('all');
    document.getElementById('catalogue-index')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectCollectionCategory = (cat: 'All' | ProductCategory) => {
    setSelectedBrandFilter(null);
    setSelectedCategory(cat);
    setSelectedZone('all');
    document.getElementById('catalogue-index')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleLaunchVirtualTour = () => {
    setQualityTier('photoreal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => onJumpToZone(0.09), 350);
  };

  const activeBanner = banners.find((b) => b.active);
  const galleryPhotos = shopMediaConfig.galleryPhotos.slice(0, 12);
  const showroomMapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    showroomConfig.brand.address
  )}`;

  const marqueeProducts = useMemo(() => {
    const featured = products.filter((p) => p.featured || p.bestSeller);
    return (featured.length >= 6 ? featured : products).slice(0, 10);
  }, [products]);

  useEffect(() => {
    if (!lightboxPhoto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxPhoto(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxPhoto]);

  const handleJumpToZone = (product: ProductItem) => {
    const zone = showroomConfig.zones.find((z) => z.id === product.zoneId);
    if (zone) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => onJumpToZone(zone.focusProgress), 350);
    }
  };

  return (
    <section
      id="ecommerce-catalogue"
      className="relative z-20 border-t border-[#133329]/15 bg-[#f6f1e9] text-[#18221e]"
    >
      {activeBanner && (
        <div className="bg-[#133329] px-4 py-3 text-center text-xs text-[#f6f1e9]">
          <span className="font-medium text-[#d4b475]">{activeBanner.title}</span>
          <span className="mx-2 text-white/40">•</span>
          <span className="text-[#ebe2d3]/85">{activeBanner.subtitle}</span>
        </div>
      )}

      {/* Animated Specialties Marquee Ribbon */}
      <div className="overflow-hidden border-b border-[#133329]/12 bg-[#0e271f] py-2.5 text-[#f6f1e9]">
        <div
          className="animate-marquee-ltr flex items-center gap-6 text-[10px] font-medium uppercase tracking-[0.26em]"
          style={{ animationDuration: '38s' }}
        >
          {[...showroomConfig.brand.services, ...showroomConfig.brand.services].map(
            (service, idx) => (
              <span key={`${service}-${idx}`} className="inline-flex shrink-0 items-center gap-6">
                <span className="text-[#ebe2d3]/90">{service}</span>
                <span className="h-1.5 w-1.5 rotate-45 bg-[#d4b475]" />
              </span>
            )
          )}
        </div>
      </div>

      <TrustStripBar />

      <div className="mx-auto max-w-7xl px-3 pb-10 pt-8 sm:px-8 sm:py-16 lg:py-20">
        {/* Hero Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-wrap items-end justify-between gap-5 border-b border-[#133329]/12 pb-6 sm:gap-6 sm:pb-8"
        >
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="gold-shimmer inline-flex items-center gap-1.5 rounded-full border border-[#b9975b]/35 bg-[#b9975b]/10 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.24em] text-[#9b7a3d]">
                <Sparkles className="h-3 w-3" />
                Complete Interior Design Supply Store
              </div>
              <span className="inline-flex items-center gap-2 font-serif text-sm tracking-[0.08em] text-[#133329]">
                <img
                  src="/flora-logo.jpg"
                  alt="Flora Interiors Hub"
                  className="h-8 w-9 rounded-lg border border-[#b9975b]/35 bg-[#FEF8EC] p-0.5 object-contain shadow-xs"
                />
                <span>
                  <span className="font-semibold uppercase">Flora Interiors</span>{' '}
                  <span className="italic text-[#b9975b]">Hub</span>
                </span>
              </span>
            </div>
            <h2 className="luxury-reveal mt-3 font-serif text-[2.15rem] leading-[1.02] font-semibold text-[#133329] sm:text-4xl lg:text-5xl">
              Everything for Interior Designing
            </h2>
            <p className="mt-2.5 max-w-2xl text-xs leading-relaxed text-[#18221e]/75 sm:text-sm">
              Source architectural marble slabs, herringbone oak flooring, fluted walnut wall panels, modular kitchens, lighting, textiles, furniture, and botanicals in one showroom.
            </p>
          </div>
          <div className="flex flex-col items-start gap-2.5 sm:items-end sm:gap-3">
            <div className="flex flex-wrap gap-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#133329] sm:gap-2">
              {['6 Showroom Zones', `${products.length} Curated SKUs`, 'Trade & Retail Supply'].map(
                (label, idx) => (
                  <motion.span
                    key={label}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: 0.1 + idx * 0.08 }}
                    whileHover={{ y: -2, borderColor: 'rgba(185, 151, 91, 0.7)' }}
                    className="rounded-full border border-[#133329]/15 bg-white px-2.5 py-1 shadow-xs transition sm:px-3"
                  >
                    {label}
                  </motion.span>
                )
              )}
            </div>
            <p className="max-w-xs text-[11px] leading-relaxed text-[#18221e]/60 sm:text-right">
              {showroomConfig.brand.notice}
            </p>
          </div>
        </motion.div>

        {/* ==================== SHOWROOM PHOTO MARQUEE ==================== */}
        <div id="showroom-photo-grid" className="mt-10 sm:mt-14">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-end justify-between gap-3 border-b border-[#133329]/12 pb-4"
          >
            <div>
              <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#b9975b]">
                <Camera className="h-3.5 w-3.5" />
                Real Showroom Collection
              </div>
              <h3 className="mt-1 font-serif text-2xl font-semibold text-[#133329] sm:text-3xl lg:text-4xl">
                Our Collection
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsGalleryMarqueePaused((paused) => !paused)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#133329]/20 bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#133329] transition hover:border-[#b9975b]"
              >
                {isGalleryMarqueePaused ? (
                  <>
                    <Play className="h-3 w-3 text-[#b9975b]" />
                    Resume
                  </>
                ) : (
                  <>
                    <Pause className="h-3 w-3 text-[#b9975b]" />
                    Pause
                  </>
                )}
              </button>
              <span className="rounded-full border border-[#133329]/15 bg-white px-3 py-1.5 text-[10px] font-medium uppercase tracking-wider text-[#133329]/75">
                Tap Any Photo to Zoom
              </span>
            </div>
          </motion.div>

          <div className="marquee-wrapper relative -mx-4 mt-4 overflow-hidden px-4 sm:mx-0 sm:mt-5 sm:px-0">
            <div
              className="animate-marquee-ltr gap-2.5 sm:gap-4"
              style={{
                animationDuration: '48s',
                animationPlayState: isGalleryMarqueePaused ? 'paused' : undefined,
              }}
            >
              {[...galleryPhotos, ...galleryPhotos].map((photo, idx) => (
                <motion.button
                  key={`${photo.id}-${idx}`}
                  type="button"
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() =>
                    setLightboxPhoto({
                      url: photo.imageUrl,
                      title: photo.title,
                      caption: photo.caption,
                    })
                  }
                  className="flora-sheen-card group relative aspect-[16/11] w-[220px] shrink-0 overflow-hidden rounded-xl border border-[#133329]/12 bg-[#133329] text-left shadow-sm transition-shadow hover:border-[#b9975b] hover:shadow-xl sm:w-[300px] sm:rounded-2xl"
                >
                  <img
                    src={photo.imageUrl}
                    alt={photo.title}
                    loading="lazy"
                    className="h-full w-full object-cover opacity-95 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                  <div className="absolute inset-0 border-[5px] border-white/0 transition group-hover:border-white/10" />
                  <Maximize2 className="absolute right-2.5 top-2.5 hidden h-3.5 w-3.5 text-white/85 opacity-0 transition group-hover:opacity-100 sm:block" />
                  <div className="absolute inset-x-0 bottom-0 p-3 sm:p-3">
                    <div className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#d4b475] sm:text-[9px]">
                      {photo.tag}
                    </div>
                    <div className="mt-0.5 line-clamp-2 font-serif text-[13px] font-medium leading-tight text-white sm:truncate sm:text-base">
                      {photo.title}
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        </div>

        {/* ==================== BROWSE BY CATEGORIES (ICON CAROUSEL) ==================== */}
        <BrowseByCategoriesSection
          selectedCategory={selectedCategory}
          onSelectCategory={handleSelectCollectionCategory}
        />

        {/* ==================== WHAT'S NEW BENTO GRID ==================== */}
        <WhatsNewBentoGrid onSelectCategory={handleSelectCollectionCategory} />

        {/* ==================== PRODUCT AUTO-SCROLLER (LEFT TO RIGHT) ==================== */}
        {marqueeProducts.length > 0 && (
          <div className="mt-14 sm:mt-20">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap items-end justify-between gap-3 border-b border-[#133329]/12 pb-4"
            >
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#b9975b]">
                  Curated Pieces • Live Showcase
                </div>
                <h3 className="mt-1 font-serif text-2xl font-semibold text-[#133329] sm:text-3xl lg:text-4xl">
                  Trending Showroom Products
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsProductMarqueePaused((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#133329]/20 bg-white px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#133329] transition hover:border-[#b9975b]"
              >
                {isProductMarqueePaused ? (
                  <>
                    <Play className="h-3 w-3 text-[#b9975b]" />
                    Resume Products
                  </>
                ) : (
                  <>
                    <Pause className="h-3 w-3 text-[#b9975b]" />
                    Pause Scroll
                  </>
                )}
              </button>
            </motion.div>

            <div className="marquee-wrapper relative -mx-4 mt-5 overflow-hidden px-4 sm:mx-0 sm:mt-6 sm:px-0">
              <div
                className="animate-marquee-ltr gap-3 sm:gap-5"
                style={{
                  animationDuration: '65s',
                  animationPlayState: isProductMarqueePaused ? 'paused' : undefined,
                }}
              >
                {[...marqueeProducts, ...marqueeProducts].map((product, idx) => (
                  <ProductCard
                    key={`${product.id}-marquee-${idx}`}
                    product={product}
                    isWished={wishlistIds.includes(product.id)}
                    onSelect={setSelectedProduct}
                    onToggleWishlist={toggleWishlist}
                    onAddToCart={addToCart}
                    onJumpToZone={handleJumpToZone}
                    animateInView={false}
                    className="w-[184px] shrink-0 sm:w-[230px] md:w-[260px]"
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== SHOP OUR BESTSELLERS (TABBED) ==================== */}
        <ShopBestsellersTabs onJumpToZone={handleJumpToZone} />

        {/* ==================== 2B. SHOWROOM SECTIONS (SHOP BY DEPARTMENT) ==================== */}
        <div className="mt-12 sm:mt-16">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#133329]/12 pb-4">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#b9975b]">
                Shop By Department
              </div>
              <h3 className="mt-1 font-serif text-2xl font-semibold text-[#133329] sm:text-3xl">
                Showroom Sections
              </h3>
            </div>
            {selectedCategory !== 'All' && (
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                className="rounded-full border border-[#133329]/20 bg-white px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#133329] transition hover:border-[#b9975b]"
              >
                Show All Sections
              </button>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-5 sm:grid-cols-3 sm:gap-3.5 lg:grid-cols-4 xl:grid-cols-6">
            {SHOWROOM_SECTIONS.map((sec, idx) => {
              const active = selectedCategory === sec.category;
              const count = categoryCounts[sec.category] || 0;
              return (
                <motion.button
                  key={sec.category}
                  type="button"
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.36,
                    delay: Math.min(idx % 6, 5) * 0.04,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    setSelectedCategory(active ? 'All' : sec.category);
                    setSelectedZone('all');
                    document
                      .getElementById('catalogue-index')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className={`flora-sheen-card group relative overflow-hidden rounded-xl border text-left transition ${
                    active
                      ? 'border-[#133329] bg-[#133329] text-[#f6f1e9] shadow-md'
                      : 'border-[#133329]/12 bg-white text-[#133329] hover:border-[#b9975b] hover:shadow-md'
                  }`}
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#f8f6f2]">
                    <img
                      src={sec.imageUrl}
                      alt={sec.label}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-2.5 sm:p-3">
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate font-serif text-sm font-semibold sm:text-base">
                        {sec.label}
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-semibold ${
                          active
                            ? 'bg-[#d4b475]/25 text-[#d4b475]'
                            : 'bg-[#133329]/8 text-[#133329]/70'
                        }`}
                      >
                        {count}
                      </span>
                    </div>
                    <p
                      className={`mt-0.5 truncate text-[10px] ${
                        active ? 'text-[#ebe2d3]/80' : 'text-[#18221e]/60'
                      }`}
                    >
                      {sec.subtitle}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* ==================== 3. COMPLETE INTERIOR SUPPLY CATALOGUE ==================== */}
        <div id="catalogue-index" className="mt-12 scroll-mt-20 sm:mt-16">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-end justify-between gap-4 border-b border-[#133329]/12 pb-5"
          >
            <div>
              <div className="text-[10px] uppercase tracking-[0.22em] text-[#b9975b]">
                Full Architectural Index
              </div>
              <h3 className="mt-1 font-serif text-3xl font-semibold text-[#133329] sm:text-4xl">
                Interior Supply Catalogue ({filteredProducts.length})
              </h3>
            </div>
            <div className="flex w-full items-center gap-2 rounded-full border border-[#133329]/18 bg-white px-3.5 py-2 shadow-sm transition focus-within:border-[#b9975b] focus-within:shadow-md sm:w-72">
              <Search className="h-3.5 w-3.5 text-[#b9975b]" />
              <input
                type="text"
                value={catalogueQuery}
                onChange={(e) => setCatalogueQuery(e.target.value)}
                placeholder="Filter by name, SKU, or finish..."
                className="w-full bg-transparent text-xs text-[#18221e] placeholder-[#18221e]/45 focus:outline-none"
              />
              {catalogueQuery && (
                <button
                  type="button"
                  onClick={() => setCatalogueQuery('')}
                  className="text-[10px] font-medium text-[#133329]/60 hover:text-[#133329]"
                >
                  Clear
                </button>
              )}
            </div>
          </motion.div>

          {/* Clean 3-Part Boutique Toolbar: FILTER | SORT BY | VIEW */}
          <div className="mt-5 grid grid-cols-3 divide-x divide-[#133329]/12 border-y border-[#133329]/12 bg-white shadow-xs">
            <button
              type="button"
              onClick={() => setIsFilterOpen((prev) => !prev)}
              className={`flex h-11 items-center justify-center gap-1.5 px-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition sm:h-12 sm:text-xs ${
                isFilterOpen || activeFilterCount > 0
                  ? 'bg-[#133329] text-[#f6f1e9]'
                  : 'text-[#133329] hover:bg-[#f6f1e9]/70'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#b9975b]" />
              <span>Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
            </button>

            <div className="relative flex h-11 items-center justify-center px-2 sm:h-12">
              <select
                aria-label="Sort products"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as 'featured' | 'price-asc' | 'price-desc' | 'name-asc'
                  )
                }
                className="h-full w-full cursor-pointer appearance-none bg-transparent pr-4 text-center text-[11px] font-semibold uppercase tracking-[0.12em] text-[#133329] focus:outline-none sm:text-xs"
              >
                <option value="featured">Sort By: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-[#133329]/55 sm:right-3" />
            </div>

            <div className="relative flex h-11 items-center justify-center px-2 sm:h-12">
              <select
                aria-label="Products per view"
                value={String(viewLimit)}
                onChange={(e) => {
                  const val = e.target.value;
                  setViewLimit(val === 'all' ? 'all' : (Number(val) as 12 | 30));
                }}
                className="h-full w-full cursor-pointer appearance-none bg-transparent pr-4 text-center text-[11px] font-semibold uppercase tracking-[0.12em] text-[#133329] focus:outline-none sm:text-xs"
              >
                <option value="12">View: 12</option>
                <option value="30">View: 30</option>
                <option value="all">View: All ({filteredProducts.length})</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-[#133329]/55 sm:right-3" />
            </div>
          </div>

          {/* Expandable Space & Category Filter Panel */}
          <AnimatePresence initial={false}>
            {isFilterOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.24 }}
                className="overflow-hidden border-b border-[#133329]/12 bg-white/80 px-3 py-4 sm:px-5"
              >
                <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9b7a3d]">
                  Showroom Space
                </div>
                <div className="no-scrollbar mt-2 flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
                  <button
                    type="button"
                    onClick={() => setSelectedZone('all')}
                    className={`relative shrink-0 rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                      selectedZone === 'all'
                        ? 'text-white'
                        : 'border border-[#133329]/12 bg-[#fbf8f3] text-[#133329]/75 hover:border-[#b9975b]'
                    }`}
                  >
                    {selectedZone === 'all' && (
                      <motion.span
                        layoutId="catalogue-zone-pill"
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                        className="absolute inset-0 -z-0 rounded-full bg-[#b9975b] shadow-sm"
                      />
                    )}
                    <span className="relative z-10">All Spaces</span>
                  </button>
                  {showroomConfig.zones.map((z) => {
                    const active = selectedZone === z.id;
                    return (
                      <button
                        key={z.id}
                        type="button"
                        onClick={() => setSelectedZone(z.id)}
                        className={`relative shrink-0 rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                          active
                            ? 'text-white'
                            : 'border border-[#133329]/12 bg-[#fbf8f3] text-[#133329]/75 hover:border-[#b9975b]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="catalogue-zone-pill"
                            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                            className="absolute inset-0 -z-0 rounded-full bg-[#b9975b] shadow-sm"
                          />
                        )}
                        <span className="relative z-10">
                          {z.indexLabel}. {z.title}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9b7a3d]">
                  Category
                </div>
                <div className="no-scrollbar mt-2 flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
                  {CATEGORIES.map((cat) => {
                    const count = categoryCounts[cat] || 0;
                    const active = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`relative shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                          active
                            ? 'text-[#f6f1e9]'
                            : 'border border-[#133329]/15 bg-white text-[#133329]/80 hover:border-[#b9975b]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="catalogue-category-pill"
                            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                            className="absolute inset-0 -z-0 rounded-full bg-[#133329] shadow-sm"
                          />
                        )}
                        <span className="relative z-10">
                          {cat}
                          <span
                            className={`ml-1.5 text-[10px] ${
                              active ? 'text-[#d4b475]' : 'text-[#18221e]/45'
                            }`}
                          >
                            {count}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {activeFilterCount > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="mt-3 flex flex-wrap items-center gap-2 text-[11px]"
              >
                {selectedZone !== 'all' && (
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedZone('all')}
                    className="inline-flex items-center gap-1 rounded-full border border-[#133329]/15 bg-white px-2.5 py-1 text-[#133329] transition hover:border-[#b9975b]"
                  >
                    Space: {showroomConfig.zones.find((z) => z.id === selectedZone)?.title}
                    <X className="h-3 w-3" />
                  </motion.button>
                )}
                {selectedCategory !== 'All' && (
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedCategory('All')}
                    className="inline-flex items-center gap-1 rounded-full border border-[#133329]/15 bg-white px-2.5 py-1 text-[#133329] transition hover:border-[#b9975b]"
                  >
                    {selectedCategory}
                    <X className="h-3 w-3" />
                  </motion.button>
                )}
                {selectedBrandFilter && (
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedBrandFilter(null)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#b9975b] bg-[#133329] px-2.5 py-1 text-[#d4b475] transition"
                  >
                    Brand: {selectedBrandFilter}
                    <X className="h-3 w-3" />
                  </motion.button>
                )}
                {catalogueQuery.trim() && (
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setCatalogueQuery('')}
                    className="inline-flex items-center gap-1 rounded-full border border-[#133329]/15 bg-white px-2.5 py-1 text-[#133329] transition hover:border-[#b9975b]"
                  >
                    &ldquo;{catalogueQuery.trim()}&rdquo;
                    <X className="h-3 w-3" />
                  </motion.button>
                )}
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setSelectedZone('all');
                    setSelectedCategory('All');
                    setSelectedBrandFilter(null);
                    setCatalogueQuery('');
                  }}
                  className="font-semibold text-[#9b7a3d] underline hover:text-[#133329]"
                >
                  Clear All
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div
            key={`${selectedCategory}-${selectedZone}-${sortBy}-${viewLimit}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 grid grid-cols-2 gap-3 sm:mt-8 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4"
          >
            {visibleProducts.map((product, idx) => (
              <ProductCard
                key={product.id}
                product={product}
                isWished={wishlistIds.includes(product.id)}
                onSelect={setSelectedProduct}
                onToggleWishlist={toggleWishlist}
                onAddToCart={addToCart}
                onJumpToZone={handleJumpToZone}
                index={idx}
              />
            ))}
          </motion.div>

          {visibleProducts.length < filteredProducts.length && (
            <div className="mt-8 flex justify-center">
              <motion.button
                type="button"
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setViewLimit('all')}
                className="rounded-full border border-[#133329]/25 bg-white px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#133329] transition hover:border-[#133329] hover:bg-[#133329] hover:text-[#f6f1e9]"
              >
                View All {filteredProducts.length} Pieces
              </motion.button>
            </div>
          )}
          {filteredProducts.length === 0 && (
            <div className="mt-8 rounded-2xl border border-dashed border-[#133329]/20 bg-white/80 px-6 py-12 text-center">
              <p className="font-serif text-xl font-medium text-[#133329]">
                Closeup photos for {selectedCategory === 'All' ? 'this filter' : selectedCategory} coming soon
              </p>
              <p className="mx-auto mt-1.5 max-w-md text-xs text-[#18221e]/65">
                We are adding closeup product shots for every showroom section. View all available closeup pieces or message us on WhatsApp for live showroom photos.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSelectedZone('all');
                  setSelectedBrandFilter(null);
                  setCatalogueQuery('');
                }}
                className="mt-5 rounded-full bg-[#133329] px-6 py-2 text-xs font-semibold uppercase tracking-wider text-[#f6f1e9] transition hover:bg-[#1e4a3b]"
              >
                Show All Closeup Pieces
              </button>
            </div>
          )}
        </div>

        {/* ==================== REAL HOMES REELS + ELEVATE LIFESTYLE + VIDEO SHOWCASE + 24 BRANDS ==================== */}
        <RealHomesReelsSection />

        <ElevateLifestyleSection onLaunchVirtualTour={handleLaunchVirtualTour} />

        <DigitalVideoShowcase />

        <BrandPartnersSection
          selectedBrand={selectedBrandFilter}
          onSelectBrand={handleSelectBrand}
        />

        {/* ==================== 3B. ARCHITECTURAL SUPPLY PROMISE ==================== */}
        <div id="showroom-promise" className="mt-20 grid scroll-mt-20 grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              tag: '01 • Material Authenticity',
              title: 'Curated Stone, Timber & Textiles',
              copy: 'Inspect real surface finishes, request a custom 5-piece swatch box, and match exact tones before ordering.',
            },
            {
              tag: '02 • Bespoke Millwork',
              title: 'Modular Kitchens & Architectural Fit-Out',
              copy: 'Marine-ply cabinetry, honed waterfall islands, soft-close hardware, and coordinated 3000K lighting plans.',
            },
            {
              tag: '03 • Direct Trade Desk',
              title: 'BOQ Estimation & Site Support',
              copy: 'Built for homeowners, interior designers, and architects with instant BOQ calculations and WhatsApp quote support.',
            },
          ].map((card, i) => (
            <motion.div
              key={card.tag}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -4 }}
              className="flora-sheen-card rounded-2xl border border-[#133329]/10 bg-white p-6 shadow-sm transition-shadow hover:border-[#b9975b]/45 hover:shadow-md"
            >
              <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#b9975b]">
                {card.tag}
              </div>
              <h4 className="mt-2 font-serif text-xl font-medium text-[#133329]">
                {card.title}
              </h4>
              <p className="mt-1.5 text-xs leading-relaxed text-[#18221e]/70">
                {card.copy}
              </p>
            </motion.div>
          ))}
        </div>

        {/* ==================== 4. TRADE & HOMEOWNER CONSULTATION FORM ==================== */}
        <motion.div
          id="consultation-enquiry-form"
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.18 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mt-14 grid grid-cols-1 gap-6 rounded-2xl border border-[#133329]/15 bg-[#133329] p-4 text-[#f6f1e9] sm:mt-24 sm:gap-10 sm:rounded-3xl sm:p-8 lg:grid-cols-2 lg:p-12"
        >
          <div>
            <div className="text-[10px] uppercase tracking-[0.26em] text-[#d4b475]">
              Trade &amp; Homeowner Supply Desk
            </div>
            <h2 className="mt-2 font-serif text-3xl font-medium text-white sm:text-4xl">
              Request Material Quote or Site Visit
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#ebe2d3]/80">
              Whether you are an architect sourcing marble slabs and custom millwork or a homeowner furnishing a new residence, submit your room schedule or BOQ below.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              {(['Homeowner', 'Interior Designer / Trade'] as const).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setClientRole(role)}
                  className={`min-h-10 rounded-full px-2.5 py-2 text-[10px] font-medium leading-tight transition sm:min-h-0 sm:px-3.5 sm:py-1.5 sm:text-xs ${
                    clientRole === role
                      ? 'bg-[#d4b475] text-[#133329]'
                      : 'border border-white/25 text-white/80'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
            <div className="mt-6 space-y-2 text-xs text-[#ebe2d3]/85">
              <a
                href={showroomMapUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-start gap-2 transition hover:text-[#d4b475]"
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#d4b475]" />
                <span>Showroom: {showroomConfig.brand.address}</span>
              </a>
              <a
                href={`tel:${showroomConfig.brand.phone}`}
                className="flex items-center gap-2 transition hover:text-[#d4b475]"
              >
                <Phone className="h-4 w-4 shrink-0 text-[#d4b475]" />
                <span>Telephone: {showroomConfig.brand.phone}</span>
              </a>
              <a
                href={`mailto:${showroomConfig.brand.email}`}
                className="flex items-center gap-2 transition hover:text-[#d4b475]"
              >
                <Mail className="h-4 w-4 shrink-0 text-[#d4b475]" />
                <span>Email: {showroomConfig.brand.email}</span>
              </a>
            </div>
            <div className="mt-6 space-y-2">
              <button
                type="button"
                onClick={() => {
                  const summary = `Hello FLORA INTERIORS HUB! (${clientRole}) Enquiry for: ${enquiryForm.interest}. ${enquiryForm.notes ? `Notes: ${enquiryForm.notes}` : ''}`;
                  const url = getWhatsAppShareUrl(summary);
                  if (url) {
                    setWhatsappNotice(null);
                    window.open(url, '_blank', 'noopener,noreferrer');
                  } else {
                    setWhatsappNotice(
                      'Configure VITE_WHATSAPP_NUMBER in .env (e.g. 91XXXXXXXXXX) to enable direct WhatsApp chat.'
                    );
                  }
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#d4b475] bg-[#d4b475]/15 px-4 py-3 text-[11px] font-medium uppercase tracking-[0.12em] text-[#d4b475] transition hover:bg-[#d4b475] hover:text-[#133329] sm:w-auto"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Trade Desk
              </button>
              {whatsappNotice && (
                <p className="text-[11px] text-[#ebe2d3]/80">{whatsappNotice}</p>
              )}
            </div>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const phoneDigits = enquiryForm.phone.replace(/\D/g, '');
              if (phoneDigits.length < 10) {
                setWhatsappNotice('Please enter a valid 10-digit phone number.');
                return;
              }
              if (enquiryForm.deliveryAddress.trim().length < 8) {
                setWhatsappNotice('Please enter the complete delivery address.');
                return;
              }
              if (!/^\d{6}$/.test(enquiryForm.pincode.trim())) {
                setWhatsappNotice('Please enter a valid 6-digit pincode.');
                return;
              }
              setWhatsappNotice(null);
              setIsSubmittingEnquiry(true);
              try {
                const record = await submitEnquiry({
                  name: enquiryForm.name,
                  email: enquiryForm.email,
                  phone: enquiryForm.phone,
                  deliveryAddress: enquiryForm.deliveryAddress,
                  city: enquiryForm.city,
                  pincode: enquiryForm.pincode,
                  clientRole,
                  interest: enquiryForm.interest,
                  notes: enquiryForm.notes,
                  type: 'quote',
                });
                setEnquirySentId(record.id);
              } finally {
                setIsSubmittingEnquiry(false);
              }
            }}
            className="space-y-4 rounded-xl bg-white/8 p-3.5 sm:rounded-2xl sm:p-6"
          >
            <AnimatePresence mode="wait">
              {enquirySentId ? (
                <motion.div
                  key="enquiry-sent"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.3 }}
                  className="flex flex-col items-center justify-center py-10 text-center"
                >
                  <CheckCircle2 className="h-10 w-10 text-[#d4b475]" />
                  <h3 className="mt-3 font-serif text-2xl text-white">
                    Project Quote Saved ({enquirySentId})
                  </h3>
                  <p className="mt-1 text-xs text-[#ebe2d3]/80">
                    {clientRole} enquiry logged to showroom backend for {enquiryForm.interest}.
                  </p>
                  <button
                    type="button"
                    onClick={() => setEnquirySentId(null)}
                    className="mt-4 rounded-full border border-white/25 px-4 py-1.5 text-xs text-white"
                  >
                    Send Another Request
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="enquiry-fields"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      required
                      type="text"
                      placeholder="Name / Studio Name"
                      value={enquiryForm.name}
                      onChange={(e) =>
                        setEnquiryForm({ ...enquiryForm, name: e.target.value })
                      }
                      className="rounded-lg border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs text-white placeholder-white/50 focus:border-[#d4b475] focus:outline-none"
                    />
                    <input
                      required
                      type="email"
                      placeholder="Email Address"
                      value={enquiryForm.email}
                      onChange={(e) =>
                        setEnquiryForm({ ...enquiryForm, email: e.target.value })
                      }
                      className="rounded-lg border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs text-white placeholder-white/50 focus:border-[#d4b475] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      required
                      type="tel"
                      inputMode="numeric"
                      placeholder="Phone Number"
                      value={enquiryForm.phone}
                      onChange={(e) =>
                        setEnquiryForm({ ...enquiryForm, phone: e.target.value })
                      }
                      className="rounded-lg border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs text-white placeholder-white/50 focus:border-[#d4b475] focus:outline-none"
                    />
                    <input
                      required
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="Pincode"
                      value={enquiryForm.pincode}
                      onChange={(e) =>
                        setEnquiryForm({
                          ...enquiryForm,
                          pincode: e.target.value.replace(/\D/g, '').slice(0, 6),
                        })
                      }
                      className="rounded-lg border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs text-white placeholder-white/50 focus:border-[#d4b475] focus:outline-none"
                    />
                  </div>
                  <textarea
                    required
                    rows={2}
                    placeholder="Full Delivery / Site Address"
                    value={enquiryForm.deliveryAddress}
                    onChange={(e) =>
                      setEnquiryForm({ ...enquiryForm, deliveryAddress: e.target.value })
                    }
                    className="w-full rounded-lg border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs text-white placeholder-white/50 focus:border-[#d4b475] focus:outline-none"
                  />
                  <input
                    required
                    type="text"
                    placeholder="City"
                    value={enquiryForm.city}
                    onChange={(e) =>
                      setEnquiryForm({ ...enquiryForm, city: e.target.value })
                    }
                    className="w-full rounded-lg border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs text-white placeholder-white/50 focus:border-[#d4b475] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={enquiryForm.interest}
                    onChange={(e) =>
                      setEnquiryForm({ ...enquiryForm, interest: e.target.value })
                    }
                    placeholder="Project Scope (e.g. Modular Kitchen, Surface Finishes)"
                    className="w-full rounded-lg border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs text-white placeholder-white/50 focus:border-[#d4b475] focus:outline-none"
                  />
                  <textarea
                    rows={4}
                    placeholder="Room dimensions, BOQ quantities, marble/wood preferences, or delivery city..."
                    value={enquiryForm.notes}
                    onChange={(e) =>
                      setEnquiryForm({ ...enquiryForm, notes: e.target.value })
                    }
                    className="w-full rounded-lg border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs text-white placeholder-white/50 focus:border-[#d4b475] focus:outline-none"
                  />
                  <motion.button
                    type="submit"
                    disabled={isSubmittingEnquiry}
                    whileTap={{ scale: 0.98 }}
                    className="w-full rounded-full bg-[#d4b475] py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#133329] transition hover:bg-[#e1c489] disabled:opacity-60"
                  >
                    {isSubmittingEnquiry ? 'Saving Request...' : `Request ${clientRole} Quote`}
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </motion.div>

        {/* ==================== 5. PUNE SHOWROOM GUIDE & FAQ (LOCAL SEO) ==================== */}
        <section
          aria-label="Pune Interior Supply Guide and Frequently Asked Questions"
          className="mt-14 rounded-2xl border border-[#133329]/12 bg-white/85 p-5 shadow-xs sm:mt-20 sm:rounded-3xl sm:p-8 lg:p-10"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#b9975b]">
                Pune Architectural Supply Guide
              </div>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-[#133329] sm:text-3xl">
                One-Stop Interior Showroom on Solapur Road, Pune
              </h2>
              <p className="mt-3 text-xs leading-relaxed text-[#18221e]/75 sm:text-sm">
                From IS:710 Marine Plywood, Greenlam 1mm Laminates, and Natural Burma Teak Veneers to Jaquar &amp; Cera Sanitaryware, Hafele Modular Kitchens, Fancy PVD Hardware, Chandeliers, Curtains, Mattresses, and Décor — FLORA INTERIORS HUB supplies complete residential and commercial projects across Pune.
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {[
                  'Loni Kalbhor',
                  'Hadapsar',
                  'Kharadi',
                  'Magarpatta',
                  'Koregaon Park',
                  'Solapur Road',
                  'Pune & PCMC',
                ].map((area) => (
                  <span
                    key={area}
                    className="rounded-full border border-[#133329]/12 bg-[#f6f1e9] px-2.5 py-1 text-[10px] font-medium text-[#133329]"
                  >
                    {area}
                  </span>
                ))}
              </div>
            </div>

            <div className="divide-y divide-[#133329]/12 lg:col-span-7">
              {[
                {
                  q: 'Where is FLORA INTERIORS HUB showroom located in Pune?',
                  a: 'FLORA INTERIORS HUB is located at Ground Floor, G. No. 913, The Pune East Building, Near Loni Kalbhor Toll, Kadamwak Wasti, Solapur Road, Pune - 412201, Maharashtra. Call or WhatsApp +91 8655870090 for directions or a site visit.',
                },
                {
                  q: 'What interior products and brands are available at FLORA INTERIORS HUB?',
                  a: 'We supply Sanitaryware, Jaquar & Cera Bath Fittings, Modular Kitchen systems (Hafele & Hettich hardware), Fancy Door/Wardrobe Hardware, Mattresses, Belgian Curtains, Pillows, Crystal Chandeliers & Fancy Lights, Natural Veneers, Greenlam Laminates, and IS:710 Marine Plywood.',
                },
                {
                  q: 'Do you support architects, interior designers, and bulk BOQ orders?',
                  a: 'Yes. Homeowners, interior designers, and turnkey contractors can request itemized BOQ quotes, schedule Pune site measurements, and order swatch selections directly through our Trade Desk or WhatsApp (+91 8655870090).',
                },
                {
                  q: 'Which areas around Pune do you deliver interior materials to?',
                  a: 'We deliver across Loni Kalbhor, Hadapsar, Kharadi, Magarpatta, Viman Nagar, Koregaon Park, Solapur Road, Baner, Wakad, Pimpri-Chinchwad, and pan-Maharashtra project sites.',
                },
              ].map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={faq.q} className="py-3 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-3 py-1 text-left"
                    >
                      <span className="font-serif text-base font-semibold text-[#133329] sm:text-lg">
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#b9975b] transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.22 }}
                          className="overflow-hidden"
                        >
                          <p className="pb-1.5 pt-1 text-xs leading-relaxed text-[#18221e]/75 sm:text-[13px]">
                            {faq.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* USP Strip + Luxury Footer */}
      <FooterUspStrip />

      <footer
        id="showroom-footer"
        className="scroll-mt-20 border-t border-[#133329]/15 bg-[#ebe2d3]/75 px-4 py-12 text-xs text-[#18221e]/75 sm:px-8"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#b9975b]/35 bg-[#FEF8EC] p-1 shadow-sm">
                <img
                  src="/flora-logo.jpg"
                  alt="Flora Interiors Hub Logo"
                  className="h-full w-full object-contain"
                />
              </div>
              <span className="font-serif text-xl font-semibold tracking-[0.14em] text-[#133329]">
                {showroomConfig.brand.name}
              </span>
            </div>
            <p className="mt-2.5 max-w-md text-xs leading-relaxed text-[#18221e]/70">
              {showroomConfig.brand.tagline}
            </p>
            <p className="mt-3 text-[11px] text-[#18221e]/55">
              Complete Interior Design Supply • 24+ Partner Brands • Photo &amp; Video Showroom Showcase
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {[
                { label: 'About Us', modal: 'about' as const },
                { label: 'Bouquet Deals', modal: 'bouquet' as const },
                { label: 'Smart Makeover', modal: 'makeover' as const },
                { label: 'Associate With Us', modal: 'associates' as const },
                { label: 'Policies & Delivery', modal: 'policies' as const },
              ].map((link) => (
                <button
                  key={link.label}
                  type="button"
                  onClick={() => setActiveExperienceModal(link.modal)}
                  className="rounded-full border border-[#133329]/15 bg-white/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#133329] transition hover:border-[#b9975b]"
                >
                  {link.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#b9975b]">
              Showroom Zones
            </div>
            <ul className="mt-3 space-y-1.5">
              {showroomConfig.zones.map((z) => (
                <li key={z.id}>
                  <button
                    type="button"
                    onClick={() => {
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                      setTimeout(() => onJumpToZone(z.focusProgress), 350);
                    }}
                    className="text-left text-xs text-[#133329]/80 transition hover:text-[#b9975b]"
                  >
                    {z.indexLabel}. {z.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#b9975b]">
              Products &amp; Services
            </div>
            <ul className="mt-3 space-y-1.5">
              {showroomConfig.brand.services.map((service) => (
                <li key={service}>{service}</li>
              ))}
            </ul>
          </div>

          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#b9975b]">
              Trade &amp; Showroom Desk
            </div>
            <div className="mt-3 space-y-1.5 text-xs text-[#18221e]/75">
              <a
                href={showroomMapUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-start gap-1.5 transition hover:text-[#b9975b]"
              >
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{showroomConfig.brand.address}</span>
              </a>
              <a
                href={`tel:${showroomConfig.brand.phone}`}
                className="flex items-center gap-1.5 transition hover:text-[#b9975b]"
              >
                <Phone className="h-3.5 w-3.5 shrink-0" />
                <span>{showroomConfig.brand.phone}</span>
              </a>
              <a
                href={`mailto:${showroomConfig.brand.email}`}
                className="flex items-center gap-1.5 transition hover:text-[#b9975b]"
              >
                <Mail className="h-3.5 w-3.5 shrink-0" />
                <span className="break-all">{showroomConfig.brand.email}</span>
              </a>
            </div>
          </div>
        </div>
      </footer>


      <AnimatePresence>
        {lightboxPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxPhoto(null)}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-3 backdrop-blur-md sm:p-6"
          >
            <button
              type="button"
              aria-label="Close photo preview"
              onClick={() => setLightboxPhoto(null)}
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20 sm:right-6 sm:top-6"
            >
              <X className="h-5 w-5" />
            </button>
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-[#133329] shadow-2xl"
            >
              <img
                src={lightboxPhoto.url}
                alt={lightboxPhoto.title}
                className="max-h-[70dvh] w-full bg-black object-contain sm:max-h-[76vh]"
              />
              <div className="px-4 py-3 text-[#f6f1e9] sm:px-5 sm:py-3.5">
                <div className="font-serif text-lg font-medium text-white sm:text-xl">
                  {lightboxPhoto.title}
                </div>
                <div className="mt-0.5 text-xs text-[#ebe2d3]/80">
                  {lightboxPhoto.caption}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}