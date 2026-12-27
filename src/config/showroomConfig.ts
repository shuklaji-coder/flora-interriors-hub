import baseProducts from './baseProducts.json';

export type ProductCategory =
  | 'Sanitaryware'
  | 'Bath Fittings'
  | 'Modular Kitchen'
  | 'Fancy Hardware'
  | 'Mattress'
  | 'Curtains'
  | 'Pillows'
  | 'Fancy Lights'
  | 'Veneer'
  | 'Laminate'
  | 'Plywood'
  | 'Surface Finishes'
  | 'Kitchen Essentials'
  | 'Architectural Fixtures'
  | 'Seating'
  | 'Dining'
  | 'Tables & Storage'
  | 'Lighting'
  | 'Textiles & Rugs'
  | 'Decor & Art'
  | 'Botanicals';

export type InspectPreset =
  | 'carrara-slab'
  | 'terrazzo-slab'
  | 'oak-plank'
  | 'walnut-slat'
  | 'lime-plaster'
  | 'brass-inlay'
  | 'boucle-rug'
  | 'wool-rug'
  | 'linen-drapery'
  | 'emerald-cabinet'
  | 'track-light'
  | 'downlight'
  | 'cove-led'
  | 'glass-partition';

export type ZoneId =
  | 'reception'
  | 'living'
  | 'dining'
  | 'kitchen'
  | 'decor'
  | 'balcony';

export interface ProductItem {
  id: string;
  sku: string;
  name: string;
  brand?: string;
  category: ProductCategory;
  zoneId: ZoneId;
  dimensions: string;
  material: string;
  priceDisplay: string;
  pricePlaceholderValue: number;
  stock: number;
  featured?: boolean;
  bestSeller?: boolean;
  description: string;
  hotspotPosition: [number, number, number];
  modelId: string;
  imageUrl?: string;
  videoUrl?: string;
  inspectPreset?: InspectPreset;
  supplyUnit?: string;
  attributionSource: string;
  deleted?: boolean;
}

export interface CameraWaypoint {
  position: [number, number, number];
  lookAt: [number, number, number];
}

export interface ZoneConfig {
  id: ZoneId;
  indexLabel: string;
  title: string;
  subtitle: string;
  description: string;
  scrollStart: number;
  scrollEnd: number;
  focusProgress: number;
}

export interface MaterialSwatchSpec {
  id: string;
  name: string;
  type: 'Stone' | 'Flooring' | 'Timber' | 'Textile' | 'Wall' | 'Hardware';
  finish: string;
  swatchColor: string;
}

export const showroomConfig = {
  brand: {
    name: 'FLORA INTERIORS HUB',
    tagline: 'Complete Interior Design Supply, Surfaces, Kitchens & Bespoke Furniture',
    address:
      'GRD. FLOOR, G. NO. 913, "THE PUNE EAST" BUILDING, NEAR LONI KALBHOR TOLL, KADAMWAK WASTI, SOLAPUR ROAD, PUNE - 412201 (MAHARASHTRA).',
    phone: '8655870090',
    email: 'florainteriorshub@gmail.com',
    services: [
      'Sanitary',
      'Hardware',
      'Plywood',
      'Veneer',
      'Laminate',
      'Lights',
      'Decor',
      'Furnishing',
      'Modular Kitchen',
      'Wallpapers',
      'Artifacts',
    ],
    notice:
      'Stock availability and live prices are managed through the showroom admin catalogue.',
  },
  theme: {
    emeraldDeep: '#133329',
    beigeSoft: '#f6f1e9',
    white: '#ffffff',
    goldSubtle: '#b9975b',
  },
  banners: [
    {
      id: 'banner-kitchen',
      title: 'Complete Interior Supply Store — Surfaces, Lighting, Kitchens & Furniture',
      subtitle: 'Explore all 6 showroom zones with real photos & videos, build a Material Swatch Box, or order directly below.',
      active: true,
    },
  ],
  coupons: [
    { code: 'FLORA10', label: '10% Placeholder Trade Privilege', discountPercent: 10 },
    { code: 'SHOWROOM15', label: '15% Placeholder Opening Privilege', discountPercent: 15 },
  ],
  materialSwatches: [
    { id: 'sw-marble', name: 'Carrara Veined Marble', type: 'Stone', finish: 'Honed Matte / Slab', swatchColor: '#ece9e3' },
    { id: 'sw-terrazzo', name: 'Architectural Terrazzo Tile', type: 'Stone', finish: 'Honed 2K Aggregate', swatchColor: '#ded7cb' },
    { id: 'sw-oak', name: 'Herringbone European Oak', type: 'Flooring', finish: 'Brushed Natural Oil', swatchColor: '#b99062' },
    { id: 'sw-walnut', name: 'Smoked Walnut Fluted Veneer', type: 'Timber', finish: 'Satin Architectural Stain', swatchColor: '#6f4e37' },
    { id: 'sw-boucle', name: 'Heavy Wool Bouclé', type: 'Textile', finish: 'Looped Upholstery / Rug', swatchColor: '#ebe4d6' },
    { id: 'sw-herringbone', name: 'Poly-Wool Herringbone Weave', type: 'Textile', finish: 'Tailored Area Rug', swatchColor: '#d9cfbe' },
    { id: 'sw-plaster', name: 'Mineral Lime Plaster', type: 'Wall', finish: 'Troweled Matte Wall Coat', swatchColor: '#f1ebe1' },
    { id: 'sw-brass', name: 'Satin Brushed Brass', type: 'Hardware', finish: 'Architectural Trim & Pulls', swatchColor: '#c8a35e' },
    { id: 'sw-emerald', name: 'Deep Emerald Lacquer', type: 'Hardware', finish: 'Matte Cabinetry Finish', swatchColor: '#133329' },
  ] as MaterialSwatchSpec[],
  camera: {
    fov: 64,
    eyeHeight: 1.5,
    near: 0.1,
    far: 140,
    mouseParallaxStrength: 0.04,
    waypoints: [
      { position: [1.15, 1.55, -6.2], lookAt: [-0.95, 1.42, 0.45] },
      { position: [1.15, 1.55, -2.1], lookAt: [-1.55, 1.38, 0.72] },
      { position: [1.85, 1.55, 2.0], lookAt: [0.25, 1.25, 6.4] },
      { position: [1.75, 1.55, 4.1], lookAt: [-0.25, 1.15, 8.25] },
      { position: [3.45, 1.55, 9.6], lookAt: [2.85, 1.22, 13.8] },
      { position: [2.65, 1.55, 13.7], lookAt: [0.35, 1.02, 16.3] },
      { position: [2.55, 1.55, 19.3], lookAt: [-1.25, 1.15, 23.2] },
      { position: [2.15, 1.55, 22.4], lookAt: [-2.85, 1.08, 23.3] },
      { position: [0.45, 1.55, 28.9], lookAt: [-2.4, 1.25, 32.1] },
      { position: [-0.35, 1.55, 32.3], lookAt: [3.4, 1.35, 33.4] },
      { position: [0.45, 1.55, 36.2], lookAt: [0.65, 1.15, 40.8] },
    ] as CameraWaypoint[],
  },
  zones: [
    {
      id: 'reception',
      indexLabel: '01',
      title: 'Reception & Concierge',
      subtitle: 'Honed Marble, Walnut Millwork & Filtered Daylight',
      description:
        'Sculpted limestone-and-walnut concierge counter past sliding bronze-framed storefront glass with staggered opaline pendants.',
      scrollStart: 0.0,
      scrollEnd: 0.19,
      focusProgress: 0.09,
    },
    {
      id: 'living',
      indexLabel: '02',
      title: 'The Living Gallery',
      subtitle: 'Tactile Bouclé, Smoked Oak & Warm Accent Spots',
      description:
        'Flagship conversation seating on herringbone oak parquet and woven wool bouclé with travertine tables and matte ceramics.',
      scrollStart: 0.19,
      scrollEnd: 0.43,
      focusProgress: 0.3,
    },
    {
      id: 'dining',
      indexLabel: '03',
      title: 'The Dining Atelier',
      subtitle: 'Turned Hardwood, Leather Seating & Chandelier Glow',
      description:
        'Circular dining ensemble anchored beneath an architectural chandelier with porcelain tea service and brass vessels.',
      scrollStart: 0.43,
      scrollEnd: 0.57,
      focusProgress: 0.5,
    },
    {
      id: 'kitchen',
      indexLabel: '04',
      title: 'Modular Kitchen & Essentials',
      subtitle: 'Deep Emerald Lacquer, Carrara Waterfall Island & Cookware',
      description:
        'Full L-shaped bespoke kitchen featuring integrated range, brass cookware, pantry shelving, bar stools, and fresh culinary island styling.',
      scrollStart: 0.57,
      scrollEnd: 0.78,
      focusProgress: 0.66,
    },
    {
      id: 'decor',
      indexLabel: '05',
      title: 'Décor Aisle & Material Library',
      subtitle: 'Curated Vessels, Lighting & 2K PBR Finishes',
      description:
        'Architectural shelving stocked with sculptural ceramics and brass accents opposite tactile marble, oak, walnut, and bouclé swatches.',
      scrollStart: 0.78,
      scrollEnd: 0.92,
      focusProgress: 0.86,
    },
    {
      id: 'balcony',
      indexLabel: '06',
      title: 'Botanical Corner & Consultation',
      subtitle: 'Golden-Hour Daylight & Bespoke Order Desk',
      description:
        'Sunlit indoor foliage beside full-height glass balcony doors paired with the private design consultation and billing desk.',
      scrollStart: 0.92,
      scrollEnd: 1.0,
      focusProgress: 0.99,
    },
  ] as ZoneConfig[],
  products: baseProducts as ProductItem[],
};
