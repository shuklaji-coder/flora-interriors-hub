import type { ProductCategory } from './showroomConfig';

export interface PartnerBrand {
  id: string;
  name: string;
  subtitle?: string;
  specialty: string;
  primaryCategory: ProductCategory;
  searchKeywords: string[];
  badgeStyle:
    | 'hindware'
    | 'cera'
    | 'jaquar'
    | 'sleek'
    | 'blanco'
    | 'crompton'
    | 'nilaya'
    | 'atomberg'
    | 'asianpaints'
    | 'hafele'
    | 'nirali'
    | 'anchor'
    | 'syska'
    | 'havells'
    | 'racold'
    | 'topsan'
    | 'shapes'
    | 'decorpulls'
    | 'vittoria'
    | 'simoll'
    | 'foram'
    | 'salus'
    | 'duravit'
    | 'gm';
}

export const PARTNER_BRANDS: PartnerBrand[] = [
  // Row 1
  {
    id: 'brand-hindware',
    name: 'Hindware',
    specialty: 'Sanitaryware & Bath',
    primaryCategory: 'Sanitaryware',
    searchKeywords: ['sanitary', 'basin', 'closet', 'wc', 'hindware'],
    badgeStyle: 'hindware',
  },
  {
    id: 'brand-cera',
    name: 'CERA',
    specialty: 'Sanitaryware & Faucets',
    primaryCategory: 'Sanitaryware',
    searchKeywords: ['cera', 'sanitary', 'basin', 'faucet'],
    badgeStyle: 'cera',
  },
  {
    id: 'brand-jaquar',
    name: 'Jaquar',
    specialty: 'Bath Fittings & Showers',
    primaryCategory: 'Bath Fittings',
    searchKeywords: ['jaquar', 'shower', 'mixer', 'faucet', 'bath'],
    badgeStyle: 'jaquar',
  },
  {
    id: 'brand-sleek',
    name: 'Sleek by Asian Paints',
    subtitle: 'Kitchens • Wardrobes',
    specialty: 'Modular Kitchens',
    primaryCategory: 'Modular Kitchen',
    searchKeywords: ['kitchen', 'modular', 'sleek', 'wardrobe'],
    badgeStyle: 'sleek',
  },
  {
    id: 'brand-blanco',
    name: 'BLANCO',
    specialty: 'Kitchen Sinks & Taps',
    primaryCategory: 'Modular Kitchen',
    searchKeywords: ['sink', 'kitchen', 'blanco'],
    badgeStyle: 'blanco',
  },
  {
    id: 'brand-crompton',
    name: 'Crompton',
    specialty: 'Lighting & Fans',
    primaryCategory: 'Fancy Lights',
    searchKeywords: ['light', 'led', 'fan', 'crompton'],
    badgeStyle: 'crompton',
  },

  // Row 2
  {
    id: 'brand-nilaya',
    name: 'Nilaya',
    subtitle: 'Wallcoverings by Asian Paints',
    specialty: 'Wallpapers & Décor',
    primaryCategory: 'Decor & Art',
    searchKeywords: ['wallpaper', 'wall', 'nilaya', 'decor'],
    badgeStyle: 'nilaya',
  },
  {
    id: 'brand-atomberg',
    name: 'atomberg',
    subtitle: '"Why not?"',
    specialty: 'BLDC Fans & Appliances',
    primaryCategory: 'Architectural Fixtures',
    searchKeywords: ['fan', 'atomberg', 'ceiling'],
    badgeStyle: 'atomberg',
  },
  {
    id: 'brand-asianpaints',
    name: 'asianpaints',
    specialty: 'Surfaces & Textures',
    primaryCategory: 'Surface Finishes',
    searchKeywords: ['surface', 'plaster', 'texture', 'asian'],
    badgeStyle: 'asianpaints',
  },
  {
    id: 'brand-hafele',
    name: 'HÄFELE',
    specialty: 'Kitchen & Architectural Hardware',
    primaryCategory: 'Fancy Hardware',
    searchKeywords: ['hafele', 'hardware', 'kitchen', 'hinge', 'tandem'],
    badgeStyle: 'hafele',
  },
  {
    id: 'brand-nirali',
    name: 'NIRALI NG',
    subtitle: 'Stainless Steel Kitchen Sinks',
    specialty: 'Kitchen Sinks',
    primaryCategory: 'Modular Kitchen',
    searchKeywords: ['sink', 'nirali', 'kitchen'],
    badgeStyle: 'nirali',
  },
  {
    id: 'brand-anchor',
    name: 'ANCHOR',
    specialty: 'Switches & Lighting',
    primaryCategory: 'Architectural Fixtures',
    searchKeywords: ['switch', 'light', 'anchor'],
    badgeStyle: 'anchor',
  },

  // Row 3
  {
    id: 'brand-syska',
    name: 'SYSKA LED',
    subtitle: 'Light Years Ahead',
    specialty: 'Architectural LED Lighting',
    primaryCategory: 'Fancy Lights',
    searchKeywords: ['led', 'light', 'syska', 'panel'],
    badgeStyle: 'syska',
  },
  {
    id: 'brand-havells',
    name: 'HAVELLS',
    specialty: 'Fans, Lights & Electricals',
    primaryCategory: 'Fancy Lights',
    searchKeywords: ['havells', 'light', 'fan', 'electrical'],
    badgeStyle: 'havells',
  },
  {
    id: 'brand-racold',
    name: 'Racold',
    specialty: 'Water Heaters',
    primaryCategory: 'Bath Fittings',
    searchKeywords: ['water heater', 'bath', 'racold'],
    badgeStyle: 'racold',
  },
  {
    id: 'brand-topsan',
    name: 'TOPSAN',
    subtitle: 'Bath Solutions',
    specialty: 'Bath Solutions',
    primaryCategory: 'Bath Fittings',
    searchKeywords: ['bath', 'topsan', 'sanitary'],
    badgeStyle: 'topsan',
  },
  {
    id: 'brand-shapes',
    name: 'SHAPES',
    subtitle: 'Vision for Future',
    specialty: 'Hardware & Bath Accessories',
    primaryCategory: 'Fancy Hardware',
    searchKeywords: ['hardware', 'shapes', 'bath'],
    badgeStyle: 'shapes',
  },
  {
    id: 'brand-decorpulls',
    name: 'Decor Pulls',
    specialty: 'Cabinet & Door Pulls',
    primaryCategory: 'Fancy Hardware',
    searchKeywords: ['handle', 'pull', 'knob', 'hardware'],
    badgeStyle: 'decorpulls',
  },

  // Row 4
  {
    id: 'brand-vittoria',
    name: 'vittoria',
    specialty: 'Luxury Sanitaryware',
    primaryCategory: 'Sanitaryware',
    searchKeywords: ['vittoria', 'sanitary', 'basin'],
    badgeStyle: 'vittoria',
  },
  {
    id: 'brand-simoll',
    name: 'SIMOLL',
    subtitle: 'Bath Innovations',
    specialty: 'Bath Innovations',
    primaryCategory: 'Bath Fittings',
    searchKeywords: ['simoll', 'bath', 'faucet'],
    badgeStyle: 'simoll',
  },
  {
    id: 'brand-foram',
    name: 'FORAM',
    subtitle: 'Hardware Fittings',
    specialty: 'Hardware Fittings',
    primaryCategory: 'Fancy Hardware',
    searchKeywords: ['foram', 'hardware', 'hinge'],
    badgeStyle: 'foram',
  },
  {
    id: 'brand-salus',
    name: 'SALUS',
    subtitle: 'Bathrooms',
    specialty: 'Bathrooms & Sanitaryware',
    primaryCategory: 'Sanitaryware',
    searchKeywords: ['salus', 'bath', 'sanitary'],
    badgeStyle: 'salus',
  },
  {
    id: 'brand-duravit',
    name: 'DURAVIT',
    specialty: 'Designer Bathrooms',
    primaryCategory: 'Sanitaryware',
    searchKeywords: ['duravit', 'sanitary', 'basin', 'wc'],
    badgeStyle: 'duravit',
  },
  {
    id: 'brand-gm',
    name: 'GM',
    subtitle: 'Switch to a Better World',
    specialty: 'Modular Switches & Lights',
    primaryCategory: 'Architectural Fixtures',
    searchKeywords: ['gm', 'switch', 'light'],
    badgeStyle: 'gm',
  },
];
