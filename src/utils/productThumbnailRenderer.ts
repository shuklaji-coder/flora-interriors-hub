import type { InspectPreset, ProductCategory, ZoneId } from '../config/showroomConfig';
import { getCarraraMarbleDataUrl } from './carraraMarbleTexture';
import { getWarmPlasterDataUrl } from './plasterTexture';

export interface ProductPreviewMeta {
  imageUrl?: string;
  objectPosition?: string;
  swatchGradient?: string;
  badgeLabel: string;
}

function getPresetImage(preset?: InspectPreset): ProductPreviewMeta | null {
  if (!preset) return null;

  if (preset === 'carrara-slab') {
    return {
      imageUrl: getCarraraMarbleDataUrl(),
      badgeLabel: 'Honed Carrara',
    };
  }
  if (preset === 'lime-plaster') {
    return {
      imageUrl: getWarmPlasterDataUrl(),
      badgeLabel: 'Lime Plaster',
    };
  }
  if (preset === 'terrazzo-slab') {
    return {
      imageUrl: '/assets/textures/terrazzo_tiles/map.jpg',
      badgeLabel: '2K Terrazzo',
    };
  }
  if (preset === 'oak-plank') {
    return {
      imageUrl: '/assets/textures/herringbone_parquet/map.jpg',
      badgeLabel: 'European Oak',
    };
  }
  if (preset === 'walnut-slat') {
    return {
      imageUrl: '/assets/textures/walnut_veneer_02/map.jpg',
      badgeLabel: 'Smoked Walnut',
    };
  }
  if (preset === 'boucle-rug') {
    return {
      imageUrl: '/assets/textures/wool_boucle/map.jpg',
      badgeLabel: 'Wool Bouclé',
    };
  }
  if (preset === 'wool-rug') {
    return {
      imageUrl: '/assets/textures/poly_wool_herringbone/map.jpg',
      badgeLabel: 'Herringbone Wool',
    };
  }
  if (preset === 'brass-inlay') {
    return {
      swatchGradient:
        'linear-gradient(135deg, #2a2824 0%, #2a2824 44%, #d4b475 45%, #b9975b 55%, #2a2824 56%, #2a2824 100%)',
      badgeLabel: 'PVD Brushed Brass',
    };
  }
  if (preset === 'linen-drapery') {
    return {
      imageUrl: '/photos/IMG_4863.JPG.jpeg',
      objectPosition: '88% 45%',
      badgeLabel: 'Belgian Linen Drapery',
    };
  }
  if (preset === 'emerald-cabinet') {
    return {
      imageUrl: '/photos/IMG_4855.JPG.jpeg',
      objectPosition: '50% 60%',
      badgeLabel: 'Fluted Glass & Cabinetry',
    };
  }
  if (preset === 'track-light') {
    return {
      imageUrl: '/photos/IMG_4862.JPG.jpeg',
      objectPosition: '50% 18%',
      badgeLabel: 'Architectural Track',
    };
  }
  if (preset === 'downlight') {
    return {
      imageUrl: '/photos/IMG_4867.JPG.jpeg',
      objectPosition: '50% 15%',
      badgeLabel: 'Ceiling Spotlights',
    };
  }
  if (preset === 'cove-led') {
    return {
      imageUrl: '/photos/IMG_4868.JPG.jpeg',
      objectPosition: '50% 50%',
      badgeLabel: 'Ambient LED Glow',
    };
  }
  if (preset === 'glass-partition') {
    return {
      imageUrl: '/photos/IMG_4846.JPG.jpeg',
      objectPosition: '50% 50%',
      badgeLabel: 'Showroom Glass Doors',
    };
  }
  return null;
}

const PRODUCT_SCENE_FOCUS: Record<string, { url: string; pos: string }> = {
  'prod-reception-armchair': { url: '/photos/IMG_4853.JPG.jpeg', pos: '55% 70%' },
  'prod-reception-lamp': { url: '/photos/IMG_4870.JPG.jpeg', pos: '70% 55%' },
  'prod-living-sofa': { url: '/photos/IMG_4866.JPG.jpeg', pos: '55% 65%' },
  'prod-living-ottoman': { url: '/photos/IMG_4865.JPG.jpeg', pos: '52% 72%' },
  'prod-living-lounge-chair': { url: '/photos/IMG_4852.JPG.jpeg', pos: '42% 65%' },
  'prod-living-coffee-table': { url: '/photos/IMG_4850.JPG.jpeg', pos: '62% 72%' },
  'prod-living-round-table': { url: '/photos/IMG_4850.JPG.jpeg', pos: '75% 74%' },
  'prod-living-cabinet': { url: '/photos/IMG_4863.JPG.jpeg', pos: '75% 70%' },
  'prod-living-pendant': { url: '/photos/IMG_4879.JPG.jpeg', pos: '50% 45%' },
  'prod-living-sconce': { url: '/photos/IMG_4873.JPG.jpeg', pos: '50% 45%' },
  'prod-living-plant': { url: '/photos/IMG_4852.JPG.jpeg', pos: '15% 65%' },
  'prod-dining-table': { url: '/photos/IMG_4866.JPG.jpeg', pos: '62% 68%' },
  'prod-dining-chair': { url: '/photos/IMG_4853.JPG.jpeg', pos: '60% 80%' },
  'prod-dining-chandelier': { url: '/photos/IMG_4871.JPG.jpeg', pos: '50% 45%' },
  'prod-dining-bistro-lamp': { url: '/photos/IMG_4878.JPG.jpeg', pos: '50% 45%' },
  'prod-dining-decanter': { url: '/photos/IMG_4860.JPG.jpeg', pos: '50% 50%' },
  'prod-kitchen-stove': { url: '/photos/IMG_4858.JPG.jpeg', pos: '50% 60%' },
  'prod-kitchen-stool': { url: '/photos/IMG_4857.JPG.jpeg', pos: '50% 65%' },
  'prod-kitchen-cookware': { url: '/photos/IMG_4858.JPG.jpeg', pos: '42% 55%' },
  'prod-kitchen-brass-pan': { url: '/photos/IMG_4857.JPG.jpeg', pos: '35% 60%' },
  'prod-kitchen-enamel-pot': { url: '/photos/IMG_4855.JPG.jpeg', pos: '30% 58%' },
  'prod-kitchen-prep': { url: '/photos/IMG_4857.JPG.jpeg', pos: '55% 65%' },
  'prod-kitchen-tea': { url: '/photos/IMG_4863.JPG.jpeg', pos: '68% 60%' },
  'prod-decor-shelves': { url: '/photos/IMG_4860.JPG.jpeg', pos: '50% 50%' },
  'prod-decor-oak-cube': { url: '/photos/IMG_4860.JPG.jpeg', pos: '65% 50%' },
  'prod-decor-vessels': { url: '/photos/IMG_4881.JPG.jpeg', pos: '50% 50%' },
  'prod-decor-brass-amphora': { url: '/photos/IMG_4882.JPG.jpeg', pos: '50% 50%' },
  'prod-decor-wall-art': { url: '/photos/IMG_4854.JPG.jpeg', pos: '52% 36%' },
  'prod-light-imperial': { url: '/photos/IMG_4872.JPG.jpeg', pos: '50% 48%' },
  'prod-bot-ficus': { url: '/photos/IMG_4864.JPG.jpeg', pos: '88% 58%' },
  'prod-balcony-botanical': { url: '/photos/IMG_4864.JPG.jpeg', pos: '85% 62%' },
  'prod-balcony-fern': { url: '/photos/IMG_4867.JPG.jpeg', pos: '78% 60%' },
  'prod-bot-tropical': { url: '/photos/IMG_4864.JPG.jpeg', pos: '82% 55%' },
};

const ZONE_FALLBACK_SCENE: Record<ZoneId, string> = {
  reception: '/photos/IMG_4848.JPG.jpeg',
  living: '/photos/IMG_4849.JPG.jpeg',
  dining: '/photos/IMG_4869.JPG.jpeg',
  kitchen: '/photos/IMG_4857.JPG.jpeg',
  decor: '/photos/IMG_4860.JPG.jpeg',
  balcony: '/photos/IMG_4865.JPG.jpeg',
};

export function getProductPreviewMeta(opts: {
  productId?: string;
  zoneId?: ZoneId;
  category: ProductCategory;
  inspectPreset?: InspectPreset;
}): ProductPreviewMeta {
  const presetMeta = getPresetImage(opts.inspectPreset);
  if (presetMeta) return presetMeta;

  if (opts.productId && PRODUCT_SCENE_FOCUS[opts.productId]) {
    const focus = PRODUCT_SCENE_FOCUS[opts.productId];
    return {
      imageUrl: focus.url,
      objectPosition: focus.pos,
      badgeLabel: opts.category,
    };
  }

  return {
    imageUrl: opts.zoneId ? ZONE_FALLBACK_SCENE[opts.zoneId] : '/photos/IMG_4848.JPG.jpeg',
    objectPosition: '50% 50%',
    badgeLabel: opts.category,
  };
}
