import type { ZoneId } from './showroomConfig';

export interface ShopVideoSlot {
  id: string;
  title: string;
  subtitle: string;
  zoneId?: ZoneId;
  aspect: '16:9' | '9:16';
  durationLabel: string;
  videoUrl: string | null;
  posterUrl: string;
  categoryLabel: string;
}

export interface ShopGalleryPhoto {
  id: string;
  title: string;
  caption: string;
  zoneId?: ZoneId;
  imageUrl: string;
  tag: string;
}

/**
 * Real Flora Interiors Showroom Photos & Videos (served from /public).
 */
export const shopMediaConfig = {
  /** 14 Real Shop Walkthrough Angles (Entrance -> Ground Floor -> Kitchen -> Upper Lighting -> Decor -> Sculptures) */
  walkthroughScenes: [
    '/photos/IMG_4848.JPG.jpeg', // 01: Open Glass Doors & Marble Floor Lobby
    '/photos/IMG_4853.JPG.jpeg', // 02: Reception Counter & Ground Gallery
    '/photos/IMG_4849.JPG.jpeg', // 03: Jaquar, Cera & Toyo Bath Fittings
    '/photos/IMG_4852.JPG.jpeg', // 04: Hardware Desk, Door Handles & Greenlam Laminates
    '/photos/IMG_4857.JPG.jpeg', // 05: Hafele / Hettich / Blum Modular Kitchen Studio
    '/photos/IMG_4855.JPG.jpeg', // 06: Fluted Glass & Sage Modular Kitchen
    '/photos/IMG_4862.JPG.jpeg', // 07: Upper Showroom, Curtains & Wall Clocks
    '/photos/IMG_4868.JPG.jpeg', // 08: Crystal Chandeliers & Wall Sconce Studio
    '/photos/IMG_4865.JPG.jpeg', // 09: Rugs, Carpets & Statement Chandeliers
    '/photos/IMG_4860.JPG.jpeg', // 10: Curated Artifacts & Sculpture Shelving
    '/photos/IMG_4882.JPG.jpeg', // 11: Saffron Meditating Buddha & Sculpture Gallery
    '/photos/IMG_4883.JPG.jpeg', // 13: Admiral Bulldog & Golden Lions Collector Piece
    '/photos/IMG_4886.JPG.jpeg', // 14: Saxophone Rabbit & Gentleman Eagle Figurines
  ],

  /** Real Shop Tour Videos & Zone Reels */
  videos: [
    {
      id: 'vid-full-tour',
      title: 'Upper Showroom, Chandeliers & Décor Tour',
      subtitle: 'Walkthrough past designer wall clocks, woven rugs, crystal chandeliers & curved consultation desk',
      zoneId: 'dining',
      aspect: '16:9',
      durationLabel: 'Shop Tour',
      videoUrl: '/IMG_4907.mov',
      posterUrl: '/photos/IMG_4866.JPG.jpeg',
      categoryLabel: 'Featured Tour',
    },
    {
      id: 'vid-lighting-studio',
      title: 'Chandelier & Wall Sconce Gallery',
      subtitle: 'Crystal chandeliers, modern LED rings, brass sconces & ambient lighting wall',
      zoneId: 'dining',
      aspect: '16:9',
      durationLabel: 'Lighting Studio',
      videoUrl: '/IMG_4908.mov',
      posterUrl: '/photos/IMG_4868.JPG.jpeg',
      categoryLabel: 'Lighting',
    },
    {
      id: 'vid-kitchen-demo',
      title: 'Fluted Glass Modular Kitchen',
      subtitle: 'Fluted amber glass uppers, pastel sage shutters & patterned backsplash',
      zoneId: 'kitchen',
      aspect: '16:9',
      durationLabel: 'Kitchen Clip',
      videoUrl: '/IMG_4894.mov',
      posterUrl: '/photos/IMG_4855.JPG.jpeg',
      categoryLabel: 'Modular Kitchen',
    },
    {
      id: 'vid-laminates-rack',
      title: 'Greenlam Laminates & Veneer Panels',
      subtitle: 'Sliding architectural laminate & fluted timber swatch racks',
      zoneId: 'kitchen',
      aspect: '16:9',
      durationLabel: 'Materials Clip',
      videoUrl: '/IMG_4898.mov',
      posterUrl: '/photos/IMG_4852.JPG.jpeg',
      categoryLabel: 'Surface Library',
    },
    {
      id: 'vid-sanitary-tour',
      title: 'Sanitaryware, Faucets & Reception',
      subtitle: 'Jaquar, Cera & Toyo rain showers, faucets, designer basins & lobby pan',
      zoneId: 'living',
      aspect: '16:9',
      durationLabel: 'Bath Studio',
      videoUrl: '/IMG_4890.mov',
      posterUrl: '/photos/IMG_4849.JPG.jpeg',
      categoryLabel: 'Bath & Sanitary',
    },
    {
      id: 'vid-artifacts-walk',
      title: 'Artifacts, Statues & Décor Shelving',
      subtitle: 'Full aisle walk through curated sculptures, brass accents & botanical shelves',
      zoneId: 'decor',
      aspect: '16:9',
      durationLabel: '28s Walkthrough',
      videoUrl: '/IMG_4904.mov',
      posterUrl: '/photos/IMG_4860.JPG.jpeg',
      categoryLabel: 'Décor & Art',
    },
    {
      id: 'vid-lamps-wall',
      title: 'Designer Wall Lights & Table Lamps',
      subtitle: 'Architectural brass lamps, modern neon sculptures & tiered crystal fixtures',
      zoneId: 'dining',
      aspect: '16:9',
      durationLabel: 'Lighting Pan',
      videoUrl: '/IMG_4910.mov',
      posterUrl: '/photos/IMG_4870.JPG.jpeg',
      categoryLabel: 'Architectural Lights',
    },
    {
      id: 'vid-curtains-clocks',
      title: 'Curtains, Fabrics & Wall Clocks Floor',
      subtitle: 'Drapery collections, decorative clocks, framed wall art & wooden consultation counter',
      zoneId: 'balcony',
      aspect: '16:9',
      durationLabel: 'Textiles & Décor',
      videoUrl: '/IMG_4905.mov',
      posterUrl: '/photos/IMG_4863.JPG.jpeg',
      categoryLabel: 'Curtains & Décor',
    },
    {
      id: 'vid-closeup-chandelier',
      title: 'Crystal & Brass Chandelier Closeup',
      subtitle: 'Hand-faceted crystal petals & brushed gold frame in close detail',
      zoneId: 'dining',
      aspect: '9:16',
      durationLabel: 'Closeup Reel',
      videoUrl: '/IMG_4911.mov',
      posterUrl: '/photos/IMG_4869.JPG.jpeg',
      categoryLabel: 'Closeup • Lighting',
    },
    {
      id: 'vid-closeup-sculpture',
      title: 'Brass Pedestal Artifact Closeup',
      subtitle: 'Sculptural matte-black figurative stand with spun brass tray',
      zoneId: 'decor',
      aspect: '9:16',
      durationLabel: 'Closeup Reel',
      videoUrl: '/IMG_4925.mov',
      posterUrl: '/photos/IMG_4882.JPG.jpeg',
      categoryLabel: 'Closeup • Décor',
    },
  ] as ShopVideoSlot[],

  /** Featured 16:9 Landscape Closeup Videos on Home Page (Scroll-Triggered) */
  closeupVideos: [
    {
      id: 'home-closeup-kitchen',
      title: 'Fluted Glass & Modular Kitchen Closeup',
      subtitle: 'Amber fluted glass uppers, sage cabinetry & patterned backsplash',
      zoneId: 'kitchen',
      aspect: '16:9',
      durationLabel: 'Closeup 01',
      videoUrl: '/IMG_4894.mov',
      posterUrl: '/photos/IMG_4855.JPG.jpeg',
      categoryLabel: 'Kitchen Closeup',
    },
    {
      id: 'home-closeup-decor',
      title: 'Wall Clocks & Décor Shelving Closeup',
      subtitle: 'Curated designer clocks, sculptural artifacts & warm shelf lighting',
      zoneId: 'decor',
      aspect: '16:9',
      durationLabel: 'Closeup 02',
      videoUrl: '/IMG_4896.mov',
      posterUrl: '/photos/IMG_4860.JPG.jpeg',
      categoryLabel: 'Décor Closeup',
    },
  ] as ShopVideoSlot[],

  /** Curated 4x4 (16 Photos) Real-Shop Photo Gallery */
  galleryPhotos: [
    {
      id: 'gal-admiral-dog',
      title: 'Admiral Bulldog & Golden Lions',
      caption: 'Hand-painted maritime bulldog collector statue flanked by gold lions',
      zoneId: 'decor',
      imageUrl: '/photos/IMG_4883.JPG.jpeg',
      tag: 'Collector Décor',
    },
    {
      id: 'gal-jazz-duo',
      title: 'Saxophone Rabbit & Gentleman Eagle',
      caption: 'Boutique metallic resin & hand-finished tabletop figurines',
      zoneId: 'decor',
      imageUrl: '/photos/IMG_4886.JPG.jpeg',
      tag: 'Signature Artifacts',
    },
    {
      id: 'gal-saffron-buddha',
      title: 'Saffron Meditating Buddha',
      caption: 'Statement textured saffron-robe Buddha centerpiece & gallery sculptures',
      zoneId: 'decor',
      imageUrl: '/photos/IMG_4882.JPG.jpeg',
      tag: 'Spiritual Art',
    },
    {
      id: 'gal-radha-krishna',
      title: 'Radha Krishna Marble Finishes',
      caption: 'Intricately detailed porcelain & gold-leaf devotional idols',
      zoneId: 'decor',
      imageUrl: '/photos/IMG_4881.JPG.jpeg',
      tag: 'Sculptures & Art',
    },
    {
      id: 'gal-facade',
      title: 'Flora Interiors Facade',
      caption: 'Double-height glass storefront showcasing drapery & crystal chandeliers',
      zoneId: 'reception',
      imageUrl: '/photos/IMG_4845.JPG.jpeg',
      tag: 'Storefront',
    },
    {
      id: 'gal-entrance',
      title: 'Showroom Grand Entrance',
      caption: 'Black marble flooring leading to reception, bath & kitchen galleries',
      zoneId: 'reception',
      imageUrl: '/photos/IMG_4848.JPG.jpeg',
      tag: 'Reception & Lobby',
    },
    {
      id: 'gal-reception',
      title: 'Reception & Ground Gallery',
      caption: 'Architectural reception counter, seating & curated accent wall',
      zoneId: 'reception',
      imageUrl: '/photos/IMG_4853.JPG.jpeg',
      tag: 'Concierge Desk',
    },
    {
      id: 'gal-sanitary',
      title: 'Bath Fittings & Basins',
      caption: 'Jaquar, Cera & Toyo rain showers, mixers & countertop basins',
      zoneId: 'living',
      imageUrl: '/photos/IMG_4849.JPG.jpeg',
      tag: 'Bath & Sanitary',
    },
    {
      id: 'gal-hardware',
      title: 'Hardware & Greenlam Laminates',
      caption: 'Architectural door handles, hinges & laminate sample racks',
      zoneId: 'kitchen',
      imageUrl: '/photos/IMG_4852.JPG.jpeg',
      tag: 'Hardware & Surfaces',
    },
    {
      id: 'gal-kitchen-u',
      title: 'Modular Kitchen Studio',
      caption: 'U-shaped bespoke kitchen with Hafele, Hettich & Blum fittings',
      zoneId: 'kitchen',
      imageUrl: '/photos/IMG_4857.JPG.jpeg',
      tag: 'Modular Kitchen',
    },
    {
      id: 'gal-kitchen-fluted',
      title: 'Fluted Glass & Sage Kitchen',
      caption: 'Amber fluted glass cabinetry, patterned tile backsplash & quartz counter',
      zoneId: 'kitchen',
      imageUrl: '/photos/IMG_4855.JPG.jpeg',
      tag: 'Bespoke Cabinetry',
    },
    {
      id: 'gal-clocks-curtains',
      title: 'Upper Showroom & Wall Clocks',
      caption: 'Curated drapery textiles, wall clocks & decorative lighting floor',
      zoneId: 'balcony',
      imageUrl: '/photos/IMG_4862.JPG.jpeg',
      tag: 'Upper Gallery',
    },
    {
      id: 'gal-lighting-wall',
      title: 'Crystal Chandeliers & Sconces',
      caption: 'Illuminated designer wall sconces & cascading crystal fixtures',
      zoneId: 'dining',
      imageUrl: '/photos/IMG_4868.JPG.jpeg',
      tag: 'Wall & Ceiling Lights',
    },
    {
      id: 'gal-chandeliers',
      title: 'Chandeliers & Butterfly Pendant',
      caption: 'Statement crystal, brass & modern LED ceiling luminaires',
      zoneId: 'dining',
      imageUrl: '/photos/IMG_4869.JPG.jpeg',
      tag: 'Lighting Studio',
    },
    {
      id: 'gal-chandelier-black',
      title: 'Black & Brass Tiered Chandelier',
      caption: 'Architectural fluted matte-black & crystal prism chandelier',
      zoneId: 'dining',
      imageUrl: '/photos/IMG_4872.JPG.jpeg',
      tag: 'Signature Fixture',
    },
    {
      id: 'gal-rugs',
      title: 'Rugs, Carpets & Chandeliers',
      caption: 'Hand-tufted area rugs, designer wall clocks & lighting displays',
      zoneId: 'balcony',
      imageUrl: '/photos/IMG_4865.JPG.jpeg',
      tag: 'Textiles & Rugs',
    },
  ] as ShopGalleryPhoto[],
};
