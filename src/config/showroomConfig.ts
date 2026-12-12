export type ProductCategory =
  | 'Surface Finishes'
  | 'Modular Kitchen'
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

function getDeterministicDemoPrice(
  product: ProductItem,
  index: number
): { value: number; display: string } {
  const ranges: Record<ProductCategory, [number, number]> = {
    'Surface Finishes': [650, 4200],
    'Modular Kitchen': [35000, 220000],
    'Kitchen Essentials': [800, 18000],
    'Architectural Fixtures': [1200, 85000],
    'Lighting': [1800, 65000],
    'Textiles & Rugs': [2200, 48000],
    'Seating': [9000, 125000],
    'Dining': [18000, 180000],
    'Tables & Storage': [12000, 150000],
    'Decor & Art': [1500, 95000],
    'Botanicals': [800, 14000],
  };

  const [min, max] = ranges[product.category];
  const seed = product.id.split('').reduce((sum, char) => sum + char.charCodeAt(0), index);
  const span = max - min;
  const raw = min + ((seed * 97 + 331) % (span + 1));
  const step = raw >= 50000 ? 1000 : raw >= 10000 ? 500 : raw >= 1000 ? 100 : 50;
  const value = Math.round(raw / step) * step;
  const unit = product.supplyUnit
    ? ` / ${product.supplyUnit.replace(/^Per\s+/i, '')}`
    : '';

  return {
    value,
    display: `₹${value.toLocaleString('en-IN')}${unit}`,
  };
}

const baseShowroomConfig = {
  brand: {
    name: 'FLORA HUB INTERIORS',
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
  products: [
    // Surface Finishes & Architectural Materials (Zone 05 Material Library)
    {
      id: 'prod-mat-marble',
      sku: 'FH-MAT-001',
      name: 'Honed Carrara Marble Slab & Countertop',
      category: 'Surface Finishes',
      zoneId: 'decor',
      dimensions: '2.40 m × 1.20 m × 20 mm Slab',
      material: 'Natural Honed Carrara Stone (2K PBR)',
      priceDisplay: 'Price Placeholder ($— / sq.ft)',
      pricePlaceholderValue: 0,
      stock: 42,
      featured: true,
      description:
        'Architectural grade Carrara marble specified for kitchen waterfall islands, reception counters, and bathroom vanities.',
      hotspotPosition: [5.55, 2.22, 31.45],
      modelId: 'modern_coffee_table_01',
      inspectPreset: 'carrara-slab',
      supplyUnit: 'Per Sq. Ft. / Full Slab',
      attributionSource: 'Poly Haven — Marble 01 (CC0)',
    },
    {
      id: 'prod-mat-parquet',
      sku: 'FH-MAT-002',
      name: 'European Herringbone Oak Flooring',
      category: 'Surface Finishes',
      zoneId: 'decor',
      dimensions: '600 mm × 120 mm × 15 mm Engineered Plank',
      material: 'Brushed European Oak (2K PBR)',
      priceDisplay: 'Price Placeholder ($— / sq.ft)',
      pricePlaceholderValue: 0,
      stock: 180,
      bestSeller: true,
      description:
        'Precision-milled tongue-and-groove herringbone parquet flooring for living galleries, dining rooms, and executive suites.',
      hotspotPosition: [5.55, 2.22, 33.75],
      modelId: 'modern_wooden_cabinet',
      inspectPreset: 'oak-plank',
      supplyUnit: 'Per Sq. Ft. / Box',
      attributionSource: 'Poly Haven — Herringbone Parquet (CC0)',
    },
    {
      id: 'prod-mat-walnut',
      sku: 'FH-MAT-003',
      name: 'Fluted Smoked Walnut Acoustic Wall Panel',
      category: 'Surface Finishes',
      zoneId: 'decor',
      dimensions: '2.40 m H × 0.60 m W Acoustic Module',
      material: 'Smoked Walnut Veneer on Black Acoustic Felt',
      priceDisplay: 'Price Placeholder ($— / panel)',
      pricePlaceholderValue: 0,
      stock: 64,
      description:
        'Vertical slatted walnut wall paneling for feature walls, reception dividers, and acoustic living room backdrops.',
      hotspotPosition: [5.55, 1.6, 31.45],
      modelId: 'wooden_display_shelves_01',
      inspectPreset: 'walnut-slat',
      supplyUnit: 'Per Acoustic Panel',
      attributionSource: 'Poly Haven — Walnut Veneer 02 (CC0)',
    },
    {
      id: 'prod-mat-terrazzo',
      sku: 'FH-MAT-004',
      name: 'Architectural Micro-Terrazzo Floor Tile',
      category: 'Surface Finishes',
      zoneId: 'decor',
      dimensions: '1.20 m × 1.20 m × 18 mm Honed Tile',
      material: 'Mineral Stone Aggregate & Cement Matrix (2K PBR)',
      priceDisplay: 'Price Placeholder ($— / sq.ft)',
      pricePlaceholderValue: 0,
      stock: 220,
      featured: true,
      description:
        'Seamless honed terrazzo tile specified across high-traffic foyers, modular kitchens, and boutique retail floors.',
      hotspotPosition: [5.55, 2.22, 32.6],
      modelId: 'modern_coffee_table_01',
      inspectPreset: 'terrazzo-slab',
      supplyUnit: 'Per Sq. Ft.',
      attributionSource: 'Poly Haven — Terrazzo Tiles (CC0)',
    },
    {
      id: 'prod-mat-plaster',
      sku: 'FH-MAT-005',
      name: 'Venetian Mineral Lime Plaster Finish',
      category: 'Surface Finishes',
      zoneId: 'decor',
      dimensions: '15 kg Bucket (~120 sq.ft. 2-Coat Coverage)',
      material: 'Natural Slaked Lime & Warm Mineral Pigment',
      priceDisplay: 'Price Placeholder ($— / bucket)',
      pricePlaceholderValue: 0,
      stock: 48,
      description:
        'Breathable hand-troweled warm cream lime plaster delivering soft gallery wall movement without glare.',
      hotspotPosition: [5.55, 0.98, 31.45],
      modelId: 'white_plaster_02',
      inspectPreset: 'lime-plaster',
      supplyUnit: 'Per 15kg Bucket / Sq. Ft.',
      attributionSource: 'Flora Hub — Mineral Lime Plaster Spec',
    },
    {
      id: 'prod-mat-brass-inlay',
      sku: 'FH-MAT-006',
      name: 'Satin Brushed Brass Floor & Wall Inlay Profile',
      category: 'Surface Finishes',
      zoneId: 'decor',
      dimensions: '25 mm W × 3.0 m Length × 8 mm Depth',
      material: 'Solid PVD Brushed Architectural Brass',
      priceDisplay: 'Price Placeholder ($— / length)',
      pricePlaceholderValue: 0,
      stock: 95,
      description:
        'Flush architectural brass divider strip for framing terrazzo thresholds, walnut wall paneling, and stone transitions.',
      hotspotPosition: [5.55, 0.98, 32.6],
      modelId: 'brass_vase_01',
      inspectPreset: 'brass-inlay',
      supplyUnit: 'Per 3m Profile Strip',
      attributionSource: 'Flora Hub — Architectural Trim Profile',
    },
    // Textiles, Curtains & Rugs
    {
      id: 'prod-tex-boucle-rug',
      sku: 'FH-TEX-101',
      name: 'Hand-Loomed Wool Bouclé Area Rug',
      category: 'Textiles & Rugs',
      zoneId: 'living',
      dimensions: '4.90 m × 3.90 m × 18 mm Pile',
      material: '100% Unbleached Loop Wool Bouclé',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 9,
      description:
        'Plush architectural area rug defining living conversation ensembles with soft sound absorption and tactile weave.',
      hotspotPosition: [1.5, 0.28, 6.2],
      modelId: 'throw_pillows_01',
      inspectPreset: 'boucle-rug',
      supplyUnit: 'Custom Size / Piece',
      attributionSource: 'Poly Haven — Wool Bouclé (CC0)',
    },
    {
      id: 'prod-tex-curtains',
      sku: 'FH-TEX-102',
      name: 'Belgian Linen Sheer Floor-to-Ceiling Drapery',
      category: 'Textiles & Rugs',
      zoneId: 'living',
      dimensions: '3.20 m Drop × Custom Track Width (2.5× Fullness)',
      material: '100% Belgian Flax Sheer Linen & Concealed Track',
      priceDisplay: 'Price Placeholder ($— / panel)',
      pricePlaceholderValue: 0,
      stock: 34,
      featured: true,
      bestSeller: true,
      description:
        'Softly filtered floor-to-ceiling pleated linen curtains with silent recessed ceiling track hardware for tall window bays.',
      hotspotPosition: [5.75, 1.9, 5.65],
      modelId: 'throw_pillows_01',
      inspectPreset: 'linen-drapery',
      supplyUnit: 'Per Pleated Panel + Track',
      attributionSource: 'Flora Hub — Belgian Linen Textile Spec',
    },
    {
      id: 'prod-tex-herringbone-rug',
      sku: 'FH-TEX-103',
      name: 'Tailored Poly-Wool Herringbone Rug',
      category: 'Textiles & Rugs',
      zoneId: 'dining',
      dimensions: '4.10 m × 4.10 m Low-Pile Weave',
      material: 'New Zealand Wool & Performance Fiber Blend',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 11,
      description:
        'Crisp geometric herringbone flatweave engineered for dining rooms and reception lounges.',
      hotspotPosition: [-1.2, 0.18, 14.5],
      modelId: 'throw_pillows_01',
      inspectPreset: 'wool-rug',
      supplyUnit: 'Custom Size / Piece',
      attributionSource: 'Poly Haven — Poly-Wool Herringbone (CC0)',
    },
    // Seating & Reception
    {
      id: 'prod-reception-armchair',
      sku: 'FH-PLH-101',
      name: 'Nordic Lounge Armchair',
      category: 'Seating',
      zoneId: 'reception',
      dimensions: '0.76 m W × 0.80 m D × 0.78 m H',
      material: 'Solid Ash Frame & Full-Grain Saddle Leather',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 8,
      featured: true,
      description:
        'Sculpted solid timber lounge chair specified for reception alcoves and private reading corners.',
      hotspotPosition: [2.45, 0.85, -0.35],
      modelId: 'modern_arm_chair_01',
      attributionSource: 'Poly Haven — Modern Arm Chair 01 (CC0)',
    },
    {
      id: 'prod-living-sofa',
      sku: 'FH-PLH-201',
      name: 'Milanese Timber & Leather Sofa',
      category: 'Seating',
      zoneId: 'living',
      dimensions: '2.08 m W × 0.94 m D × 0.82 m H',
      material: 'Kiln-Dried Walnut Base & Supple Upholstery',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 4,
      featured: true,
      bestSeller: true,
      description:
        'Three-seat flagship living gallery sofa combining a visible timber plinth with deep cushioned proportions.',
      hotspotPosition: [0.0, 0.98, 9.45],
      modelId: 'sofa_02',
      attributionSource: 'Poly Haven — Sofa 02 (CC0)',
    },
    {
      id: 'prod-living-ottoman',
      sku: 'FH-PLH-208',
      name: 'Tufted Saddle Leather Gallery Ottoman',
      category: 'Seating',
      zoneId: 'living',
      dimensions: '0.68 m W × 0.56 m D × 0.44 m H',
      material: 'Hand-Tufted Aniline Leather & Solid Timber',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 6,
      description:
        'Companion leather footstool and gallery perch tailored to match our Mid-Century Signature Lounge Chair.',
      hotspotPosition: [-1.65, 0.52, 7.05],
      modelId: 'Ottoman_01',
      attributionSource: 'Poly Haven — Ottoman 01 (CC0)',
    },
    {
      id: 'prod-living-lounge-chair',
      sku: 'FH-PLH-202',
      name: 'Mid-Century Signature Lounge Chair',
      category: 'Seating',
      zoneId: 'living',
      dimensions: '0.84 m W × 0.86 m D × 0.84 m H',
      material: 'Molded Rosewood Shell & Aniline Leather',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 5,
      bestSeller: true,
      description:
        'Low-slung architectural lounge chair paired with a matching upholstered ottoman for effortless gallery relaxation.',
      hotspotPosition: [-2.35, 0.9, 7.65],
      modelId: 'mid_century_lounge_chair',
      attributionSource: 'Poly Haven — Mid Century Lounge Chair (CC0)',
    },
    // Tables & Storage
    {
      id: 'prod-living-coffee-table',
      sku: 'FH-PLH-203',
      name: 'Inlaid Stone & Oak Coffee Table',
      category: 'Tables & Storage',
      zoneId: 'living',
      dimensions: '1.20 m W × 0.60 m D × 0.39 m H',
      material: 'Honed Travertine Stone & Brushed Oak',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 7,
      featured: true,
      description:
        'Low architectural centerpiece balancing mineral travertine veining with warm timber joinery.',
      hotspotPosition: [-0.18, 0.56, 7.45],
      modelId: 'modern_coffee_table_01',
      attributionSource: 'Poly Haven — Modern Coffee Table 01 (CC0)',
    },
    {
      id: 'prod-living-round-table',
      sku: 'FH-PLH-204',
      name: 'Sculpted Marble & Bronze Round Coffee Table',
      category: 'Tables & Storage',
      zoneId: 'living',
      dimensions: '0.72 m Ø × 0.36 m H',
      material: 'Carrara Marble Top & Patina Steel Ribbon Base',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 9,
      featured: true,
      description:
        'Low circular accent table pairing honed Carrara stone with curved architectural blackened steel legs.',
      hotspotPosition: [1.05, 0.45, 6.85],
      modelId: 'coffee_table_round_01',
      attributionSource: 'Poly Haven — Coffee Table Round 01 (CC0)',
    },
    {
      id: 'prod-living-cabinet',
      sku: 'FH-PLH-205',
      name: 'Linear Oak Gallery Credenza',
      category: 'Tables & Storage',
      zoneId: 'living',
      dimensions: '2.44 m W × 0.52 m D × 0.68 m H',
      material: 'Natural European Oak Veneer',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 3,
      description:
        'Minimalist architectural sideboard displaying curated ceramic and brass vessels beneath gallery spot illumination.',
      hotspotPosition: [-5.45, 0.92, 7.75],
      modelId: 'modern_wooden_cabinet',
      attributionSource: 'Poly Haven — Modern Wooden Cabinet (CC0)',
    },
    // Lighting & Fixtures
    {
      id: 'prod-reception-lamp',
      sku: 'FH-PLH-102',
      name: 'Atelier Articulated Desk Lamp',
      category: 'Lighting',
      zoneId: 'reception',
      dimensions: '0.45 m Reach × 0.52 m H',
      material: 'Brushed Steel & Matte Powder Coat',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 14,
      description:
        'Architectural articulated task lamp for concierge desks, study tables, and bedside styling.',
      hotspotPosition: [-1.12, 1.38, -0.18],
      modelId: 'desk_lamp_arm_01',
      attributionSource: 'Poly Haven — Desk Lamp Arm 01 (CC0)',
    },
    {
      id: 'prod-living-pendant',
      sku: 'FH-LGT-206',
      name: 'Opaline Glass Sphere Pendant Luminaire',
      category: 'Lighting',
      zoneId: 'living',
      dimensions: '0.43 m Ø × 0.95 m Drop',
      material: 'Frosted Opal Glass & Matte Brass Stem',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 22,
      bestSeller: true,
      description:
        'Warm 3000K diffused architectural pendant specified over living tables, kitchen islands, and reception desks.',
      hotspotPosition: [0.0, 2.75, 7.55],
      modelId: 'modern_ceiling_lamp_01',
      attributionSource: 'Poly Haven — Modern Ceiling Lamp 01 (CC0)',
    },
    {
      id: 'prod-dining-chandelier',
      sku: 'FH-LGT-305',
      name: 'Atelier Sculpted Dining Chandelier',
      category: 'Lighting',
      zoneId: 'dining',
      dimensions: '0.78 m Ø × 1.04 m Drop',
      material: 'Aged Brass Armature & Warm Candle Diffusers',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 6,
      featured: true,
      description:
        'Statement multi-arm chandelier casting warm downward radiance across formal dining tables and lounge alcoves.',
      hotspotPosition: [0.25, 2.85, 16.0],
      modelId: 'Chandelier_03',
      attributionSource: 'Poly Haven — Chandelier 01 / 02 / 03 (CC0)',
    },
    {
      id: 'prod-dining-bistro-lamp',
      sku: 'FH-LGT-308',
      name: 'Brushed Brass Three-Arm Bistro Chandelier',
      category: 'Lighting',
      zoneId: 'dining',
      dimensions: '0.58 m Ø × 0.72 m Drop',
      material: 'Brushed Aged Brass & Linen Shades',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 8,
      description:
        'Intimate multi-shade brass pendant tailored for breakfast nooks, bistro marble tables, and private studies.',
      hotspotPosition: [3.65, 2.95, 17.55],
      modelId: 'Chandelier_01',
      attributionSource: 'Poly Haven — Chandelier 01 (CC0)',
    },
    {
      id: 'prod-light-imperial',
      sku: 'FH-LGT-507',
      name: 'Imperial Tiered Aged Brass Chandelier',
      category: 'Lighting',
      zoneId: 'decor',
      dimensions: '0.82 m Ø × 0.92 m Drop',
      material: 'Hand-Patinated Brass & Glass Shades',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 5,
      description:
        'Grand multi-tier architectural chandelier curated for foyers, double-height stairwells, and formal dining suites.',
      hotspotPosition: [-1.95, 2.95, 32.2],
      modelId: 'Chandelier_02',
      attributionSource: 'Poly Haven — Chandelier 02 (CC0)',
    },
    {
      id: 'prod-light-track',
      sku: 'FH-LGT-108',
      name: '3000K Magnetic Track Spotlight System',
      category: 'Lighting',
      zoneId: 'reception',
      dimensions: '2.0 m Recessed Rail + 3 × 15W CRI 95+ Heads',
      material: 'Anodized Matte Black Aluminum & Anti-Glare Optic',
      priceDisplay: 'Price Placeholder ($— / kit)',
      pricePlaceholderValue: 0,
      stock: 30,
      bestSeller: true,
      description:
        'Modular ceiling gallery track lighting system with rotatable 3000K spot heads for highlighting art, shelving, and marble counters.',
      hotspotPosition: [-1.8, 3.65, -0.5],
      modelId: 'modern_ceiling_lamp_01',
      inspectPreset: 'track-light',
      supplyUnit: 'Per 2m Rail + 3 Spots',
      attributionSource: 'Flora Hub — Architectural Track System',
    },
    {
      id: 'prod-light-downlight',
      sku: 'FH-LGT-109',
      name: 'Trimless Anti-Glare Recessed Downlight',
      category: 'Lighting',
      zoneId: 'reception',
      dimensions: '95 mm Cutout × 12W 3000K Warm-Dim',
      material: 'Die-Cast Aluminum & Deep Black Baffle',
      priceDisplay: 'Price Placeholder ($— / unit)',
      pricePlaceholderValue: 0,
      stock: 140,
      description:
        'Flush architectural ceiling downlight engineered for zero ceiling glare and crisp warm residential illumination.',
      hotspotPosition: [0.4, 3.72, -1.6],
      modelId: 'modern_ceiling_lamp_01',
      inspectPreset: 'downlight',
      supplyUnit: 'Per Fixture',
      attributionSource: 'Flora Hub — Trimless Downlight Spec',
    },
    {
      id: 'prod-light-cove',
      sku: 'FH-LGT-410',
      name: '2700K Linear Cove & Under-Cabinet LED Profile',
      category: 'Lighting',
      zoneId: 'kitchen',
      dimensions: '2.5 m Aluminum Channel + High-CRI 24V Strip',
      material: 'Extruded Aluminum Diffuser & 2700K COB LED',
      priceDisplay: 'Price Placeholder ($— / running ft.)',
      pricePlaceholderValue: 0,
      stock: 85,
      description:
        'Dot-free continuous architectural LED grazing profile for kitchen backsplashes, ceiling coffers, and reception toe-kicks.',
      hotspotPosition: [-5.5, 1.8, 21.8],
      modelId: 'modern_ceiling_lamp_01',
      inspectPreset: 'cove-led',
      supplyUnit: 'Per Running Ft.',
      attributionSource: 'Flora Hub — Linear Architectural LED',
    },
    {
      id: 'prod-living-sconce',
      sku: 'FH-LGT-209',
      name: 'Architectural Brass Wall Sconce',
      category: 'Lighting',
      zoneId: 'living',
      dimensions: '0.15 m W × 0.25 m D × 0.34 m H',
      material: 'Brushed Brass & Copper Accent Shade',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 20,
      description:
        'Warm wall-mounted architectural sconce flanking framed gallery art in reception and living ensembles.',
      hotspotPosition: [-5.8, 1.72, 6.48],
      modelId: 'industrial_wall_sconce',
      attributionSource: 'Poly Haven — Industrial Wall Sconce (CC0)',
    },
    // Dining
    {
      id: 'prod-dining-table',
      sku: 'FH-PLH-301',
      name: 'Atelier Round Oak Dining Table',
      category: 'Dining',
      zoneId: 'dining',
      dimensions: '1.51 m Ø × 0.76 m H',
      material: 'Turned Hardwood Top & Pedestal Base',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 6,
      featured: true,
      description:
        'Generous circular dining table designed for convivial entertaining beneath warm chandelier lighting.',
      hotspotPosition: [0.45, 0.96, 16.2],
      modelId: 'round_wooden_table_01',
      attributionSource: 'Poly Haven — Round Wooden Table 01 (CC0)',
    },
    {
      id: 'prod-dining-chair',
      sku: 'FH-PLH-302',
      name: 'Tailored Leather Dining Chair',
      category: 'Dining',
      zoneId: 'dining',
      dimensions: '0.44 m W × 0.58 m D × 0.97 m H',
      material: 'Solid Timber Frame & Stitched Leather',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 24,
      bestSeller: true,
      description:
        'Ergonomic high-back dining chair upholstered in supple saddle-toned leather.',
      hotspotPosition: [1.45, 0.92, 16.2],
      modelId: 'dining_chair_02',
      attributionSource: 'Poly Haven — Dining Chair 02 (CC0)',
    },
    {
      id: 'prod-dining-decanter',
      sku: 'FH-DIN-309',
      name: 'Sommelier Reserve Bottle & Cellar Set',
      category: 'Dining',
      zoneId: 'dining',
      dimensions: '0.42 m Credenza Display Set',
      material: 'Hand-Blown Amber & Clear Glassware',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 15,
      description:
        'Curated dining sideboard bottle styling for formal entertaining and hospitality lounges.',
      hotspotPosition: [-5.52, 0.92, 15.45],
      modelId: 'wine_bottles_01',
      attributionSource: 'Poly Haven — Wine Bottles 01 (CC0)',
    },
    // Modular Kitchen & Kitchen Essentials
    {
      id: 'prod-kitchen-stove',
      sku: 'FH-PLH-401',
      name: 'Integrated Induction Range & Oven',
      category: 'Modular Kitchen',
      zoneId: 'kitchen',
      dimensions: '0.68 m W × 0.70 m D × 0.89 m H',
      material: 'Enamel Body & Ceramic Cooktop',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 5,
      featured: true,
      description:
        'Freestanding culinary range integrated seamlessly into the bespoke Carrara marble and deep emerald kitchen run.',
      hotspotPosition: [-5.35, 1.15, 23.2],
      modelId: 'electric_stove',
      attributionSource: 'Poly Haven — Electric Stove (CC0)',
    },
    {
      id: 'prod-kitchen-cabinetry',
      sku: 'FH-KIT-408',
      name: 'Deep Emerald Lacquer & Smoked Walnut Modular Cabinetry',
      category: 'Modular Kitchen',
      zoneId: 'kitchen',
      dimensions: 'Custom Modular Run (Base + Wall + Soft-Close Hardware)',
      material: 'Matte Emerald PU Lacquer, Smoked Walnut & Brushed Brass Pulls',
      priceDisplay: 'Price Placeholder ($— / running ft.)',
      pricePlaceholderValue: 0,
      stock: 20,
      featured: true,
      bestSeller: true,
      description:
        'Bespoke modular kitchen cabinetry combining moisture-resistant marine ply carcass, matte emerald shutters, walnut uppers, and brass hardware.',
      hotspotPosition: [-5.35, 0.72, 21.4],
      modelId: 'modern_wooden_cabinet',
      inspectPreset: 'emerald-cabinet',
      supplyUnit: 'Per Running Ft.',
      attributionSource: 'Flora Hub — Bespoke Modular Millwork',
    },
    {
      id: 'prod-kitchen-stool',
      sku: 'FH-PLH-404',
      name: 'Atelier Leather & Iron Island Stool',
      category: 'Modular Kitchen',
      zoneId: 'kitchen',
      dimensions: '0.39 m Ø × 0.77 m H',
      material: 'Patina Iron Pedestal & Stitched Leather Seat',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 16,
      bestSeller: true,
      description:
        'Swivel-profile island bar stool positioned along the honed Carrara marble waterfall counter.',
      hotspotPosition: [1.52, 0.92, 23.2],
      modelId: 'metal_stool_01',
      attributionSource: 'Poly Haven — Metal Stool 01 (CC0)',
    },
    {
      id: 'prod-kitchen-cookware',
      sku: 'FH-PLH-402',
      name: 'Heritage Hammered Brass Cookware Set',
      category: 'Kitchen Essentials',
      zoneId: 'kitchen',
      dimensions: '0.30 m Ø Stockpot, Braiser & Skillet',
      material: 'Heavy-Gauge Spun Brass & Copper Trim',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 12,
      bestSeller: true,
      description:
        'Chef-grade brass stockpot, shallow braiser, and sauté pan crafted for thermal precision and countertop display.',
      hotspotPosition: [-5.5, 1.28, 22.15],
      modelId: 'brass_pot_01',
      attributionSource: 'Poly Haven — Brass Pot 01 / 02 & Brass Pan 01 (CC0)',
    },
    {
      id: 'prod-kitchen-brass-pan',
      sku: 'FH-KIT-406',
      name: 'Artisan Spun Brass Chef Sauté Pan',
      category: 'Kitchen Essentials',
      zoneId: 'kitchen',
      dimensions: '0.28 m Ø × 0.52 m Handle',
      material: 'Heavy-Gauge Spun Brass & Riveted Handle',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 14,
      description:
        'Balanced chef-grade sauté skillet designed for induction ranges and open copper-and-brass pot racks.',
      hotspotPosition: [-5.48, 1.05, 23.42],
      modelId: 'brass_pan_01',
      attributionSource: 'Poly Haven — Brass Pan 01 (CC0)',
    },
    {
      id: 'prod-kitchen-enamel-pot',
      sku: 'FH-KIT-407',
      name: 'Atelier Enamel Dutch Oven Cocotte',
      category: 'Kitchen Essentials',
      zoneId: 'kitchen',
      dimensions: '0.26 m Ø × 0.16 m H',
      material: 'Vitreous Enamel Cast Iron & Brass Knob',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 11,
      description:
        'Heirloom slow-cooking Dutch oven styled on the Carrara marble perimeter counter.',
      hotspotPosition: [-5.52, 1.05, 22.15],
      modelId: 'pot_enamel_01',
      attributionSource: 'Poly Haven — Pot Enamel 01 (CC0)',
    },
    {
      id: 'prod-kitchen-prep',
      sku: 'FH-PLH-403',
      name: 'Artisan Walnut Prep Board & Bowl Set',
      category: 'Kitchen Essentials',
      zoneId: 'kitchen',
      dimensions: '0.45 m × 0.25 m Board + 0.24 m Bowl',
      material: 'End-Grain Solid Timber & Hand-Carved Spoon',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 18,
      description:
        'Complete island prep ensemble pairing a thick timber chopping board, carved wooden spoon, and turned fruit bowl.',
      hotspotPosition: [0.62, 1.12, 22.65],
      modelId: 'wooden_cutting_board',
      attributionSource: 'Poly Haven — Wooden Cutting Board, Spoon & Bowl 02 (CC0)',
    },
    {
      id: 'prod-kitchen-tea',
      sku: 'FH-PLH-405',
      name: 'Porcelain & Brass Tea Service',
      category: 'Kitchen Essentials',
      zoneId: 'kitchen',
      dimensions: '0.68 m Tray Set',
      material: 'Glazed Porcelain & Gold Rim Detailing',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 9,
      description:
        'Curated hospitality tea and coffee service staged on the marble waterfall island.',
      hotspotPosition: [0.62, 1.14, 24.0],
      modelId: 'tea_set_01',
      attributionSource: 'Poly Haven — Tea Set 01 (CC0)',
    },
    // Décor, Art & Botanicals
    {
      id: 'prod-decor-shelves',
      sku: 'FH-PLH-501',
      name: 'Architectural Steel & Oak Display Rack',
      category: 'Decor & Art',
      zoneId: 'decor',
      dimensions: '2.35 m W × 0.72 m D × 2.31 m H',
      material: 'Blackened Steel Frame & Smoked Timber Shelves',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 6,
      featured: true,
      description:
        'Open architectural shelving system showcasing ceramic vases, brass vessels, and framed photography.',
      hotspotPosition: [-3.95, 1.45, 31.8],
      modelId: 'steel_frame_shelves_03',
      attributionSource: 'Poly Haven — Steel Frame Shelves 03 (CC0)',
    },
    {
      id: 'prod-decor-oak-cube',
      sku: 'FH-DEC-504',
      name: 'Nordic Solid Oak Modular Cube Shelving',
      category: 'Tables & Storage',
      zoneId: 'decor',
      dimensions: '1.15 m W × 0.39 m D × 1.48 m H',
      material: 'Kiln-Dried European Oak & Linen Storage Bins',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 10,
      description:
        'Architectural grid bookcase combining open display cubbies with tailored woven storage drawers.',
      hotspotPosition: [-4.2, 1.15, 34.0],
      modelId: 'wooden_display_shelves_01',
      attributionSource: 'Poly Haven — Wooden Display Shelves 01 (CC0)',
    },
    {
      id: 'prod-decor-brass-amphora',
      sku: 'FH-DEC-505',
      name: 'Fluted Aged Brass Amphora Vessel',
      category: 'Decor & Art',
      zoneId: 'decor',
      dimensions: '0.22 m Ø × 0.44 m H',
      material: 'Hand-Turned Patinated Brass',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 16,
      bestSeller: true,
      description:
        'Slender necked brass amphora casting warm metallic highlights across walnut credenzas and oak shelving.',
      hotspotPosition: [-4.18, 1.35, 34.0],
      modelId: 'brass_vase_02',
      attributionSource: 'Poly Haven — Brass Vase 02 (CC0)',
    },
    {
      id: 'prod-decor-vessels',
      sku: 'FH-DEC-502',
      name: 'Sculpted Ceramic & Brass Vessel Trio',
      category: 'Decor & Art',
      zoneId: 'decor',
      dimensions: '0.29 m – 0.45 m Height Assortment',
      material: 'Kiln-Fired Glazed Clay & Spun Brass',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 20,
      description:
        'Curated tabletop vessels for styling consoles, credenzas, and open shelving niches.',
      hotspotPosition: [-4.1, 1.12, 31.8],
      modelId: 'ceramic_vase_01',
      attributionSource: 'Poly Haven — Ceramic Vase 01–04 & Brass Vase 01–02 (CC0)',
    },
    {
      id: 'prod-decor-wall-art',
      sku: 'FH-DEC-503',
      name: 'Curated Gallery Wall Art & Ornate Mirror',
      category: 'Decor & Art',
      zoneId: 'decor',
      dimensions: '0.60 m × 0.77 m Framed Art / 0.74 m Mirror',
      material: 'Carved Gilded Frame, Canvas & Glass Mirror',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 15,
      featured: true,
      description:
        'Museum-framed botanical and landscape artworks paired with a statement gilded architectural wall mirror.',
      hotspotPosition: [-5.75, 1.55, 32.55],
      modelId: 'ornate_mirror_01',
      attributionSource: 'Poly Haven — Fancy Picture Frame 01/02 & Ornate Mirror 01 (CC0)',
    },
    // Architectural Fixtures (Doors, Glass Partitions & Wall Niches)
    {
      id: 'prod-fix-partition',
      sku: 'FH-ARC-101',
      name: 'Slim Bronze-Framed Acoustic Glass Sliding Partition',
      category: 'Architectural Fixtures',
      zoneId: 'reception',
      dimensions: '1.48 m W × 3.08 m H Leaf (10 mm Laminated Acoustic Glass)',
      material: 'Anodized Dark Bronze Aluminum & Low-Iron Tempered Glass',
      priceDisplay: 'Price Placeholder ($— / panel)',
      pricePlaceholderValue: 0,
      stock: 16,
      featured: true,
      description:
        'Ultra-slim architectural sliding glass door system for storefronts, home offices, dining partitions, and balcony enclosures.',
      hotspotPosition: [3.65, 1.55, -3.72],
      modelId: 'ornate_mirror_01',
      inspectPreset: 'glass-partition',
      supplyUnit: 'Per Sliding Panel + Track',
      attributionSource: 'Flora Hub — Architectural Glazing Spec',
    },
    {
      id: 'prod-bot-ficus',
      sku: 'FH-BOT-310',
      name: 'Sculpted Ficus Tree in Hand-Thrown Planter',
      category: 'Botanicals',
      zoneId: 'dining',
      dimensions: '0.85 m Spread × 1.65 m H',
      material: 'Live Architectural Ficus & Terracotta Vessel',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 8,
      description:
        'Full-canopy indoor ficus specimen softening dining corners and architectural stone wall niches.',
      hotspotPosition: [-4.6, 1.15, 18.8],
      modelId: 'potted_plant_01',
      attributionSource: 'Poly Haven — Potted Plant 01 (CC0)',
    },
    {
      id: 'prod-bot-tropical',
      sku: 'FH-BOT-603',
      name: 'Conservatory Tropical Leaf Planter',
      category: 'Botanicals',
      zoneId: 'balcony',
      dimensions: '0.72 m Spread × 1.15 m H',
      material: 'Broad-Leaf Indoor Botanical & Matte Stone Pot',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 12,
      description:
        'Sunlit tropical foliage specimen curated for balconies, foyers, and biophilic lounge alcoves.',
      hotspotPosition: [1.65, 0.85, 42.2],
      modelId: 'potted_plant_02',
      attributionSource: 'Poly Haven — Potted Plant 02 (CC0)',
    },
    {
      id: 'prod-balcony-botanical',
      sku: 'FH-PLH-601',
      name: 'Golden-Hour Anthurium & Fern Planter',
      category: 'Botanicals',
      zoneId: 'balcony',
      dimensions: '0.55 m Spread × 0.85 m H',
      material: 'Living Tropical Specimen & Kiln-Fired Terracotta',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 11,
      description:
        'Lush broad-leaf botanical pairing curated for sunlit balcony corners and indoor-outdoor living.',
      hotspotPosition: [3.2, 0.95, 40.6],
      modelId: 'anthurium_botany_01',
      attributionSource: 'Poly Haven — Anthurium Botany 01 & Planter Pot Clay (CC0)',
    },
    {
      id: 'prod-living-plant',
      sku: 'FH-BOT-210',
      name: 'Architectural Money Tree (Pachira Aquatica)',
      category: 'Botanicals',
      zoneId: 'living',
      dimensions: '0.95 m Spread × 1.75 m H',
      material: 'Live Braided-Trunk Specimen & Terracotta Planter',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 7,
      featured: true,
      description:
        'Statement indoor botanical tree bringing biophilic height and lush canopy shadows to living corners.',
      hotspotPosition: [3.95, 1.25, 9.85],
      modelId: 'pachira_aquatica_01',
      attributionSource: 'Poly Haven — Pachira Aquatica 01 (CC0)',
    },
    {
      id: 'prod-balcony-fern',
      sku: 'FH-BOT-602',
      name: 'Sunlit Conservatory Boston Fern',
      category: 'Botanicals',
      zoneId: 'balcony',
      dimensions: '0.68 m Spread × 0.65 m H',
      material: 'Cascading Indoor Fern & Hand-Thrown Clay Pot',
      priceDisplay: 'Price Placeholder ($—)',
      pricePlaceholderValue: 0,
      stock: 13,
      description:
        'Feathery conservatory fern styled beside floor-to-ceiling bronze-framed terrace doors.',
      hotspotPosition: [4.6, 0.72, 39.2],
      modelId: 'fern_02',
      attributionSource: 'Poly Haven — Fern 02 (CC0)',
    },
  ] as ProductItem[],
};

export const showroomConfig = {
  ...baseShowroomConfig,
  products: baseShowroomConfig.products.map((product, index) => {
    const demoPrice = getDeterministicDemoPrice(product, index);
    return {
      ...product,
      pricePlaceholderValue: demoPrice.value,
      priceDisplay: demoPrice.display,
    };
  }),
};
