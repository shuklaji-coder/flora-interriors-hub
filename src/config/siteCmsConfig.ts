import { PARTNER_BRANDS, type PartnerBrand } from './partnerBrands';
import { shopMediaConfig, type ShopVideoSlot } from './shopMedia';
import { showroomConfig, type ProductCategory } from './showroomConfig';

export type ThemePresetId =
  | 'royal-emerald'
  | 'coastal-teal'
  | 'warm-charcoal'
  | 'midnight-gold'
  | 'custom';

export interface SiteThemeConfig {
  presetId: ThemePresetId;
  primaryColor: string; // e.g. #133329
  primaryHoverColor: string; // e.g. #1e4a3b
  surfaceColor: string; // e.g. #f6f1e9
  surfaceWarmColor: string; // e.g. #ebe2d3
  accentColor: string; // e.g. #b9975b
  accentBrightColor: string; // e.g. #d4b475
  inkColor: string; // e.g. #18221e
  displayFont: 'Cormorant Garamond' | 'Playfair Display' | 'DM Serif Display';
  cardRadius: 'sharp' | 'rounded' | 'soft';
}

export interface SiteSectionsVisibility {
  showPhotoWalkthrough: boolean;
  showSpecialtiesRibbon: boolean;
  showTrustStrip: boolean;
  showCollectionMarquee: boolean;
  showBrowseCategories: boolean;
  categoriesAutoSlide: boolean;
  categoriesSlideSpeedSec: number;
  showWhatsNewBento: boolean;
  showTrendingMarquee: boolean;
  showBestsellersTabs: boolean;
  showDepartmentsGrid: boolean;
  showRealHomesReels: boolean;
  showElevateLifestyle: boolean;
  showDigitalVideoShowcase: boolean;
  showBrandPartners: boolean;
  showSupplyPromise: boolean;
  showConsultationForm: boolean;
  showLocationMap: boolean;
  showPuneFaq: boolean;
  showFooterUsp: boolean;
  showWhatsAppButton: boolean;
}

export interface BentoCollectionItem {
  id: string;
  tag: string;
  title: string;
  category: ProductCategory;
  imageUrl: string;
  cta: string;
}

export interface BouquetDealItem {
  id: string;
  title: string;
  tag: string;
  savings: string;
  description: string;
  categories: ProductCategory[];
  imageUrl: string;
}

export interface MakeoverPackageItem {
  id: string;
  title: string;
  timeline: string;
  scope: string;
}

export type BrowseCategoryIconKey =
  | 'wallpapers'
  | 'sanitaryware'
  | 'bath'
  | 'fans'
  | 'lights'
  | 'hinges'
  | 'artefacts'
  | 'kitchen'
  | 'veneer'
  | 'laminate'
  | 'plywood'
  | 'curtains'
  | 'mattress';

export interface BrowseCategoryItem {
  id: string;
  label: string;
  category: ProductCategory;
  icon: BrowseCategoryIconKey;
  active: boolean;
}

export interface CmsBrandPartner extends PartnerBrand {
  active: boolean;
  customLogoUrl?: string;
}

export interface CmsUspItem {
  id: string;
  title: string;
  desc: string;
}

export interface CmsFaqItem {
  id: string;
  q: string;
  a: string;
}

export interface SiteCmsConfig {
  theme: SiteThemeConfig;
  sections: SiteSectionsVisibility;
  brandInfo: {
    name: string;
    subtitle: string;
    tagline: string;
    address: string;
    phone: string;
    whatsappNumber: string;
    email: string;
    notice: string;
    servicesRibbon: string[];
    trustBadges: string[];
    instagramHashtag: string;
    heroEyebrow: string;
    heroHeading: string;
    heroDescription: string;
    partnersEyebrow: string;
    partnersHeading: string;
    partnersDescription: string;
    showroomTimings: string;
    googleMapsQuery: string;
    droneVideoUrl: string;
  };
  categories: BrowseCategoryItem[];
  bentoItems: BentoCollectionItem[];
  brands: CmsBrandPartner[];
  bouquets: BouquetDealItem[];
  makeovers: MakeoverPackageItem[];
  videos: ShopVideoSlot[];
  usps: CmsUspItem[];
  faqs: CmsFaqItem[];
}

export const THEME_PRESETS: Array<{
  id: Exclude<ThemePresetId, 'custom'>;
  name: string;
  description: string;
  theme: SiteThemeConfig;
}> = [
  {
    id: 'royal-emerald',
    name: 'Royal Emerald & Gold',
    description: 'Flora signature architectural palette',
    theme: {
      presetId: 'royal-emerald',
      primaryColor: '#133329',
      primaryHoverColor: '#1e4a3b',
      surfaceColor: '#f6f1e9',
      surfaceWarmColor: '#ebe2d3',
      accentColor: '#b9975b',
      accentBrightColor: '#d4b475',
      inkColor: '#18221e',
      displayFont: 'Cormorant Garamond',
      cardRadius: 'rounded',
    },
  },
  {
    id: 'coastal-teal',
    name: 'Coastal Teal & Ice Slate',
    description: 'Avyukta-inspired crisp showroom palette',
    theme: {
      presetId: 'coastal-teal',
      primaryColor: '#0d3d4d',
      primaryHoverColor: '#006f8a',
      surfaceColor: '#f4f6fa',
      surfaceWarmColor: '#e6eef2',
      accentColor: '#0088a8',
      accentBrightColor: '#04b0d8',
      inkColor: '#253d4e',
      displayFont: 'Cormorant Garamond',
      cardRadius: 'rounded',
    },
  },
  {
    id: 'warm-charcoal',
    name: 'Warm Charcoal & Champagne',
    description: 'Minimalist modern luxury gallery',
    theme: {
      presetId: 'warm-charcoal',
      primaryColor: '#1f2937',
      primaryHoverColor: '#374151',
      surfaceColor: '#faf8f5',
      surfaceWarmColor: '#ede8de',
      accentColor: '#b88c4a',
      accentBrightColor: '#dfb874',
      inkColor: '#111827',
      displayFont: 'Playfair Display',
      cardRadius: 'soft',
    },
  },
  {
    id: 'midnight-gold',
    name: 'Midnight Navy & Brass',
    description: 'Bold architectural dark navy & amber',
    theme: {
      presetId: 'midnight-gold',
      primaryColor: '#14213d',
      primaryHoverColor: '#1e325c',
      surfaceColor: '#f8fafc',
      surfaceWarmColor: '#e5e7eb',
      accentColor: '#c47f17',
      accentBrightColor: '#fca311',
      inkColor: '#0f172a',
      displayFont: 'DM Serif Display',
      cardRadius: 'sharp',
    },
  },
];

export const DEFAULT_SITE_CMS_CONFIG: SiteCmsConfig = {
  theme: THEME_PRESETS[0].theme,
  sections: {
    showPhotoWalkthrough: true,
    showSpecialtiesRibbon: true,
    showTrustStrip: true,
    showCollectionMarquee: true,
    showBrowseCategories: true,
    categoriesAutoSlide: true,
    categoriesSlideSpeedSec: 38,
    showWhatsNewBento: true,
    showTrendingMarquee: true,
    showBestsellersTabs: true,
    showDepartmentsGrid: true,
    showRealHomesReels: true,
    showElevateLifestyle: true,
    showDigitalVideoShowcase: true,
    showBrandPartners: true,
    showSupplyPromise: true,
    showConsultationForm: true,
    showLocationMap: true,
    showPuneFaq: true,
    showFooterUsp: true,
    showWhatsAppButton: true,
  },
  brandInfo: {
    name: showroomConfig.brand.name,
    subtitle: 'Architectural Showroom',
    tagline: showroomConfig.brand.tagline,
    address: showroomConfig.brand.address,
    phone: showroomConfig.brand.phone,
    whatsappNumber: '918655870090',
    email: showroomConfig.brand.email,
    notice: showroomConfig.brand.notice,
    servicesRibbon: showroomConfig.brand.services,
    trustBadges: [
      'Trusted by 10,000+ Clients & Designers',
      'Delivering Across Pune & 100+ Cities',
      '100% Genuine Branded Products',
    ],
    instagramHashtag: '#MySpaceByFlora • Pune Flagship Walkthroughs',
    heroEyebrow: 'Complete Interior Design Supply Store',
    heroHeading: 'Everything for Interior Designing',
    heroDescription:
      'Source architectural marble slabs, herringbone oak flooring, fluted walnut wall panels, modular kitchens, lighting, textiles, furniture, and botanicals in one showroom.',
    partnersEyebrow: 'Flora Curated Partners',
    partnersHeading: 'Global Reach. Local Delivery',
    partnersDescription:
      "We partner directly with India's and Europe's most trusted sanitaryware, modular kitchen, architectural hardware, surface, and lighting brands — all stocked and supported from our Pune flagship showroom.",
    showroomTimings: 'Open Daily • 10:00 AM – 8:30 PM',
    googleMapsQuery:
      'Flora Interiors Hub, The Pune East Building, Near Loni Kalbhor Toll, Solapur Road, Pune 412201',
    droneVideoUrl: '/videos/7ECC8B8F-091D-42D9-933C-E5AB789CEABD.MP4',
  },
  categories: [
    { id: 'cat-wallpapers', label: 'Wallpapers', category: 'Surface Finishes', icon: 'wallpapers', active: true },
    { id: 'cat-sanitaryware', label: 'Sanitaryware', category: 'Sanitaryware', icon: 'sanitaryware', active: true },
    { id: 'cat-bath', label: 'Bath Fittings', category: 'Bath Fittings', icon: 'bath', active: true },
    { id: 'cat-fans', label: 'Fans & Fixtures', category: 'Architectural Fixtures', icon: 'fans', active: true },
    { id: 'cat-lights', label: 'Fancy Lights', category: 'Fancy Lights', icon: 'lights', active: true },
    { id: 'cat-hinges', label: 'Hardware & Hinges', category: 'Fancy Hardware', icon: 'hinges', active: true },
    { id: 'cat-artefacts', label: 'Artefacts', category: 'Decor & Art', icon: 'artefacts', active: true },
    { id: 'cat-kitchen', label: 'Modular Kitchen', category: 'Modular Kitchen', icon: 'kitchen', active: true },
    { id: 'cat-veneer', label: 'Veneer', category: 'Veneer', icon: 'veneer', active: true },
    { id: 'cat-laminate', label: 'Laminate', category: 'Laminate', icon: 'laminate', active: true },
    { id: 'cat-plywood', label: 'Plywood', category: 'Plywood', icon: 'plywood', active: true },
    { id: 'cat-curtains', label: 'Curtains', category: 'Curtains', icon: 'curtains', active: true },
    { id: 'cat-mattress', label: 'Mattress & Pillows', category: 'Mattress', icon: 'mattress', active: true },
  ],
  bentoItems: [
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
  ],
  brands: PARTNER_BRANDS.map((b) => ({ ...b, active: true })),
  bouquets: [
    {
      id: 'bouquet-bath',
      title: 'Signature Bath & Sanitary Suite',
      tag: 'Bath Bouquet Deal',
      savings: 'Save up to 15% on Bundle',
      description:
        'Coordinated Rimless WC, table-top wash basin, Jaquar/Cera thermostatic rain shower, and brushed brass accessories.',
      categories: ['Sanitaryware', 'Bath Fittings'],
      imageUrl: '/photos/IMG_4849.webp',
    },
    {
      id: 'bouquet-kitchen',
      title: 'Modular Kitchen & Hardware Pack',
      tag: 'Kitchen Bouquet Deal',
      savings: 'BOQ Trade Pricing',
      description:
        'IS:710 marine plywood carcass, Greenlam 1mm matte laminates, Häfele/Hettich soft-close channels, and quartz/SS sink.',
      categories: ['Modular Kitchen', 'Fancy Hardware', 'Plywood', 'Laminate'],
      imageUrl: '/photos/IMG_4857.webp',
    },
    {
      id: 'bouquet-lighting',
      title: 'Grand Chandelier & Luminaire Bundle',
      tag: 'Lighting Bouquet Deal',
      savings: 'Complimentary Site Check',
      description:
        'Statement living room crystal chandelier paired with architectural COB downlights, cove LEDs, and designer wall sconces.',
      categories: ['Fancy Lights', 'Lighting'],
      imageUrl: '/photos/IMG_4869.webp',
    },
    {
      id: 'bouquet-sleep',
      title: 'Master Suite Drapery & Comfort Pack',
      tag: 'Textiles Bouquet Deal',
      savings: 'Bundle Privilege',
      description:
        'Orthopedic memory foam mattress, cloud microfiber pillows, Belgian sheer drapery, and blackout curtain tracks.',
      categories: ['Mattress', 'Curtains', 'Pillows'],
      imageUrl: '/photos/IMG_4862.webp',
    },
  ],
  makeovers: [
    {
      id: 'mk-living',
      title: 'Living & Foyer Smart Makeover',
      timeline: '7–14 Days',
      scope: 'Feature wall veneer/wallpaper, statement chandelier, drapery & curated décor artifacts.',
    },
    {
      id: 'mk-kitchen',
      title: 'Modular Kitchen Upgrade',
      timeline: '15–21 Days',
      scope: 'Fluted glass shutters, Hafele/Hettich tandem drawers, quartz sink & under-cabinet LEDs.',
    },
    {
      id: 'mk-bath',
      title: 'Luxury Bathroom Refresh',
      timeline: '5–10 Days',
      scope: 'Jaquar/Cera mixers, concealed cisterns, designer wash basins & PVD bath hardware.',
    },
    {
      id: 'mk-full',
      title: 'Turnkey 2/3 BHK Interior Supply',
      timeline: 'Custom Schedule',
      scope: 'Complete IS:710 plywood, laminates, veneers, hardware, lighting, curtains & sanitaryware.',
    },
  ],
  videos: shopMediaConfig.videos,
  usps: [
    { id: 'usp-1', title: 'Free Pune Delivery', desc: 'Across eligible showroom orders' },
    { id: 'usp-2', title: 'Easy Returns', desc: 'Hassle-free sealed item support' },
    { id: 'usp-3', title: 'Best Trade Prices', desc: 'Direct dealer & BOQ pricing' },
    { id: 'usp-4', title: '24+ Top Brands', desc: 'Widest curated interior supply' },
    { id: 'usp-5', title: '100% Authentic', desc: 'Genuine GST & warranty backed' },
  ],
  faqs: [
    {
      id: 'faq-1',
      q: 'Where is FLORA INTERIORS HUB showroom located in Pune?',
      a: 'FLORA INTERIORS HUB is located at Ground Floor, G. No. 913, The Pune East Building, Near Loni Kalbhor Toll, Kadamwak Wasti, Solapur Road, Pune - 412201, Maharashtra. Call or WhatsApp +91 8655870090 for directions or a site visit.',
    },
    {
      id: 'faq-2',
      q: 'What interior products and brands are available at FLORA INTERIORS HUB?',
      a: 'We supply Sanitaryware, Jaquar & Cera Bath Fittings, Modular Kitchen systems (Hafele & Hettich hardware), Fancy Door/Wardrobe Hardware, Mattresses, Belgian Curtains, Pillows, Crystal Chandeliers & Fancy Lights, Natural Veneers, Greenlam Laminates, and IS:710 Marine Plywood.',
    },
    {
      id: 'faq-3',
      q: 'Do you support architects, interior designers, and bulk BOQ orders?',
      a: 'Yes. Homeowners, interior designers, and turnkey contractors can request itemized BOQ quotes, schedule Pune site measurements, and order swatch selections directly through our Trade Desk or WhatsApp (+91 8655870090).',
    },
    {
      id: 'faq-4',
      q: 'Which areas around Pune do you deliver interior materials to?',
      a: 'We deliver across Loni Kalbhor, Hadapsar, Kharadi, Magarpatta, Viman Nagar, Koregaon Park, Solapur Road, Baner, Wakad, Pimpri-Chinchwad, and pan-Maharashtra project sites.',
    },
  ],
};

export function mergeSiteCmsConfig(partial?: Partial<SiteCmsConfig> | null): SiteCmsConfig {
  if (!partial) return DEFAULT_SITE_CMS_CONFIG;
  const legacyPattern = /\/videos\/IMG_4\d+\.mp4/i;
  const rawDrone = partial.brandInfo?.droneVideoUrl;
  const safeDroneUrl =
    rawDrone && !legacyPattern.test(rawDrone)
      ? rawDrone
      : DEFAULT_SITE_CMS_CONFIG.brandInfo.droneVideoUrl;

  const incomingVideos = Array.isArray(partial.videos)
    ? partial.videos.filter((v) => v?.videoUrl && !legacyPattern.test(v.videoUrl))
    : [];

  return {
    theme: { ...DEFAULT_SITE_CMS_CONFIG.theme, ...(partial.theme || {}) },
    sections: { ...DEFAULT_SITE_CMS_CONFIG.sections, ...(partial.sections || {}) },
    brandInfo: {
      ...DEFAULT_SITE_CMS_CONFIG.brandInfo,
      ...(partial.brandInfo || {}),
      droneVideoUrl: safeDroneUrl,
      servicesRibbon:
        Array.isArray(partial.brandInfo?.servicesRibbon) && partial.brandInfo.servicesRibbon.length > 0
          ? partial.brandInfo.servicesRibbon
          : DEFAULT_SITE_CMS_CONFIG.brandInfo.servicesRibbon,
      trustBadges:
        Array.isArray(partial.brandInfo?.trustBadges) && partial.brandInfo.trustBadges.length > 0
          ? partial.brandInfo.trustBadges
          : DEFAULT_SITE_CMS_CONFIG.brandInfo.trustBadges,
    },
    categories:
      Array.isArray(partial.categories) && partial.categories.length > 0
        ? partial.categories
        : DEFAULT_SITE_CMS_CONFIG.categories,
    bentoItems:
      Array.isArray(partial.bentoItems) && partial.bentoItems.length > 0
        ? partial.bentoItems
        : DEFAULT_SITE_CMS_CONFIG.bentoItems,
    brands:
      Array.isArray(partial.brands) && partial.brands.length > 0
        ? partial.brands
        : DEFAULT_SITE_CMS_CONFIG.brands,
    bouquets:
      Array.isArray(partial.bouquets) && partial.bouquets.length > 0
        ? partial.bouquets
        : DEFAULT_SITE_CMS_CONFIG.bouquets,
    makeovers:
      Array.isArray(partial.makeovers) && partial.makeovers.length > 0
        ? partial.makeovers
        : DEFAULT_SITE_CMS_CONFIG.makeovers,
    videos:
      incomingVideos.length > 0
        ? incomingVideos
        : DEFAULT_SITE_CMS_CONFIG.videos,
    usps:
      Array.isArray(partial.usps) && partial.usps.length > 0
        ? partial.usps
        : DEFAULT_SITE_CMS_CONFIG.usps,
    faqs:
      Array.isArray(partial.faqs) && partial.faqs.length > 0
        ? partial.faqs
        : DEFAULT_SITE_CMS_CONFIG.faqs,
  };
}
