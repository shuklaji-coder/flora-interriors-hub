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
    '/photos/IMG_4848.webp', // 01: Open Glass Doors & Marble Floor Lobby
    '/photos/IMG_4853.webp', // 02: Reception Counter & Ground Gallery
    '/photos/IMG_4849.webp', // 03: Jaquar, Cera & Toyo Bath Fittings
    '/photos/IMG_4852.webp', // 04: Hardware Desk, Door Handles & Greenlam Laminates
    '/photos/IMG_4857.webp', // 05: Hafele / Hettich / Blum Modular Kitchen Studio
    '/photos/IMG_4855.webp', // 06: Fluted Glass & Sage Modular Kitchen
    '/photos/IMG_4862.webp', // 07: Upper Showroom, Curtains & Wall Clocks
    '/photos/IMG_4868.webp', // 08: Crystal Chandeliers & Wall Sconce Studio
    '/photos/IMG_4865.webp', // 09: Rugs, Carpets & Statement Chandeliers
    '/photos/IMG_4860.webp', // 10: Curated Artifacts & Sculpture Shelving
    '/photos/IMG_4882.webp', // 11: Saffron Meditating Buddha & Sculpture Gallery
    '/photos/IMG_4883.webp', // 13: Admiral Bulldog & Golden Lions Collector Piece
    '/photos/IMG_4886.webp', // 14: Saxophone Rabbit & Gentleman Eagle Figurines
  ],

  /** Real Shop Tour Videos & Zone Reels */
  videos: [
    {
      id: 'vid-lighting-wall',
      title: 'Chandeliers, LED Wall Sconces & Accent Lighting',
      subtitle: 'Crystal tiered chandeliers, modern geometric LED wall lights, astronaut kids lamps & feather sconces',
      zoneId: 'dining',
      aspect: '9:16',
      durationLabel: '20s Lighting Reel',
      videoUrl: '/videos/7ECC8B8F-091D-42D9-933C-E5AB789CEABD.MP4',
      posterUrl: '/videos/posters/7ECC8B8F-091D-42D9-933C-E5AB789CEABD.jpg',
      categoryLabel: 'Fancy Lights',
    },
    {
      id: 'vid-kitchen-shutter',
      title: 'Modular Kitchen Rolling Shutter & Hardware Demo',
      subtitle: 'Smooth aluminium tambour rolling shutter unit, pantry storage & modern modular kitchen fittings',
      zoneId: 'kitchen',
      aspect: '9:16',
      durationLabel: '29s Kitchen Reel',
      videoUrl: '/videos/DFF18AD3-F4E7-42C3-A62C-6B9EBB44CE76.MP4',
      posterUrl: '/videos/posters/DFF18AD3-F4E7-42C3-A62C-6B9EBB44CE76.jpg',
      categoryLabel: 'Modular Kitchen',
    },
    {
      id: 'vid-wash-basins',
      title: 'Designer Ceramic & Gold-Rim Wash Basins',
      subtitle: 'Table-top designer basins in marble vein, matte black, gold geometric & ceramic patterns',
      zoneId: 'living',
      aspect: '9:16',
      durationLabel: '8s Bath Reel',
      videoUrl: '/videos/FDD55220-B8C6-4DA5-ABA3-4121D9C90D7C.MP4',
      posterUrl: '/videos/posters/FDD55220-B8C6-4DA5-ABA3-4121D9C90D7C.jpg',
      categoryLabel: 'Sanitaryware',
    },
    {
      id: 'vid-nirali-sinks',
      title: 'Nirali NG Kitchen Sinks & Bath Display',
      subtitle: 'Extra-deep Nirali stainless steel & colored kitchen sinks alongside showroom faucet displays',
      zoneId: 'kitchen',
      aspect: '9:16',
      durationLabel: '12s Sink Reel',
      videoUrl: '/videos/F3DBA053-86BA-4422-A25C-EBF38443FBD0.MP4',
      posterUrl: '/videos/posters/F3DBA053-86BA-4422-A25C-EBF38443FBD0.jpg',
      categoryLabel: 'Kitchen Sinks',
    },
    {
      id: 'vid-wall-clocks',
      title: 'Designer Wall Clocks & Timepiece Gallery',
      subtitle: 'Rotating gear clocks, gold-accent luxury frames & statement living room wall clocks',
      zoneId: 'balcony',
      aspect: '9:16',
      durationLabel: '10s Décor Reel',
      videoUrl: '/videos/93D5AC3D-E7C2-48AF-A609-649BB65499F1.MP4',
      posterUrl: '/videos/posters/93D5AC3D-E7C2-48AF-A609-649BB65499F1.jpg',
      categoryLabel: 'Wall Clocks & Décor',
    },
    {
      id: 'vid-bedsheets-curtains',
      title: 'Luxury Bedsheets, Curtains & Soft Furnishings',
      subtitle: '100% cotton boxed bedsheet sets, sheer curtains & coordinated bedroom soft furnishings',
      zoneId: 'balcony',
      aspect: '9:16',
      durationLabel: '12s Textiles Reel',
      videoUrl: '/videos/0784A28A-2BD7-403B-89F5-70DA485C9E29.MP4',
      posterUrl: '/videos/posters/0784A28A-2BD7-403B-89F5-70DA485C9E29.jpg',
      categoryLabel: 'Curtains & Bedding',
    },
    {
      id: 'vid-sculptures-idol',
      title: 'Chhatrapati Shivaji Maharaj & Collector Sculptures',
      subtitle: 'Hand-crafted antique bronze Janta Raja Shivaji Maharaj idol, crystal trees & glass showcase sculptures',
      zoneId: 'decor',
      aspect: '9:16',
      durationLabel: '29s Collector Reel',
      videoUrl: '/videos/EC916C63-7C2C-4E28-9929-406562457B0E.MP4',
      posterUrl: '/videos/posters/EC916C63-7C2C-4E28-9929-406562457B0E.jpg',
      categoryLabel: 'Sculptures & Art',
    },
  ] as ShopVideoSlot[],

  /** Featured Closeup Videos on Home Page */
  closeupVideos: [
    {
      id: 'home-closeup-kitchen',
      title: 'Modular Kitchen Rolling Shutter Closeup',
      subtitle: 'Smooth tambour rolling shutter & modern modular kitchen storage',
      zoneId: 'kitchen',
      aspect: '9:16',
      durationLabel: 'Closeup 01',
      videoUrl: '/videos/DFF18AD3-F4E7-42C3-A62C-6B9EBB44CE76.MP4',
      posterUrl: '/videos/posters/DFF18AD3-F4E7-42C3-A62C-6B9EBB44CE76.jpg',
      categoryLabel: 'Kitchen Closeup',
    },
    {
      id: 'home-closeup-lights',
      title: 'Crystal Chandeliers & Wall Lights Closeup',
      subtitle: 'Live illuminated showroom chandelier & designer wall sconce gallery',
      zoneId: 'dining',
      aspect: '9:16',
      durationLabel: 'Closeup 02',
      videoUrl: '/videos/7ECC8B8F-091D-42D9-933C-E5AB789CEABD.MP4',
      posterUrl: '/videos/posters/7ECC8B8F-091D-42D9-933C-E5AB789CEABD.jpg',
      categoryLabel: 'Lighting Closeup',
    },
  ] as ShopVideoSlot[],

  /** Curated 4x4 (16 Photos) Real-Shop Photo Gallery */
  galleryPhotos: [
    {
      id: 'gal-admiral-dog',
      title: 'Admiral Bulldog & Golden Lions',
      caption: 'Hand-painted maritime bulldog collector statue flanked by gold lions',
      zoneId: 'decor',
      imageUrl: '/photos/IMG_4883.webp',
      tag: 'Collector Décor',
    },
    {
      id: 'gal-jazz-duo',
      title: 'Saxophone Rabbit & Gentleman Eagle',
      caption: 'Boutique metallic resin & hand-finished tabletop figurines',
      zoneId: 'decor',
      imageUrl: '/photos/IMG_4886.webp',
      tag: 'Signature Artifacts',
    },
    {
      id: 'gal-saffron-buddha',
      title: 'Saffron Meditating Buddha',
      caption: 'Statement textured saffron-robe Buddha centerpiece & gallery sculptures',
      zoneId: 'decor',
      imageUrl: '/photos/IMG_4882.webp',
      tag: 'Spiritual Art',
    },
    {
      id: 'gal-radha-krishna',
      title: 'Radha Krishna Marble Finishes',
      caption: 'Intricately detailed porcelain & gold-leaf devotional idols',
      zoneId: 'decor',
      imageUrl: '/photos/IMG_4881.webp',
      tag: 'Sculptures & Art',
    },
    {
      id: 'gal-facade',
      title: 'Flora Interiors Facade',
      caption: 'Double-height glass storefront showcasing drapery & crystal chandeliers',
      zoneId: 'reception',
      imageUrl: '/photos/IMG_4845.webp',
      tag: 'Storefront',
    },
    {
      id: 'gal-entrance',
      title: 'Showroom Grand Entrance',
      caption: 'Black marble flooring leading to reception, bath & kitchen galleries',
      zoneId: 'reception',
      imageUrl: '/photos/IMG_4848.webp',
      tag: 'Reception & Lobby',
    },
    {
      id: 'gal-reception',
      title: 'Reception & Ground Gallery',
      caption: 'Architectural reception counter, seating & curated accent wall',
      zoneId: 'reception',
      imageUrl: '/photos/IMG_4853.webp',
      tag: 'Concierge Desk',
    },
    {
      id: 'gal-sanitary',
      title: 'Bath Fittings & Basins',
      caption: 'Jaquar, Cera & Toyo rain showers, mixers & countertop basins',
      zoneId: 'living',
      imageUrl: '/photos/IMG_4849.webp',
      tag: 'Bath & Sanitary',
    },
    {
      id: 'gal-hardware',
      title: 'Hardware & Greenlam Laminates',
      caption: 'Architectural door handles, hinges & laminate sample racks',
      zoneId: 'kitchen',
      imageUrl: '/photos/IMG_4852.webp',
      tag: 'Hardware & Surfaces',
    },
    {
      id: 'gal-kitchen-u',
      title: 'Modular Kitchen Studio',
      caption: 'U-shaped bespoke kitchen with Hafele, Hettich & Blum fittings',
      zoneId: 'kitchen',
      imageUrl: '/photos/IMG_4857.webp',
      tag: 'Modular Kitchen',
    },
    {
      id: 'gal-kitchen-fluted',
      title: 'Fluted Glass & Sage Kitchen',
      caption: 'Amber fluted glass cabinetry, patterned tile backsplash & quartz counter',
      zoneId: 'kitchen',
      imageUrl: '/photos/IMG_4855.webp',
      tag: 'Bespoke Cabinetry',
    },
    {
      id: 'gal-clocks-curtains',
      title: 'Upper Showroom & Wall Clocks',
      caption: 'Curated drapery textiles, wall clocks & decorative lighting floor',
      zoneId: 'balcony',
      imageUrl: '/photos/IMG_4862.webp',
      tag: 'Upper Gallery',
    },
    {
      id: 'gal-lighting-wall',
      title: 'Crystal Chandeliers & Sconces',
      caption: 'Illuminated designer wall sconces & cascading crystal fixtures',
      zoneId: 'dining',
      imageUrl: '/photos/IMG_4868.webp',
      tag: 'Wall & Ceiling Lights',
    },
    {
      id: 'gal-chandeliers',
      title: 'Chandeliers & Butterfly Pendant',
      caption: 'Statement crystal, brass & modern LED ceiling luminaires',
      zoneId: 'dining',
      imageUrl: '/photos/IMG_4869.webp',
      tag: 'Lighting Studio',
    },
    {
      id: 'gal-chandelier-black',
      title: 'Black & Brass Tiered Chandelier',
      caption: 'Architectural fluted matte-black & crystal prism chandelier',
      zoneId: 'dining',
      imageUrl: '/photos/IMG_4872.webp',
      tag: 'Signature Fixture',
    },
    {
      id: 'gal-rugs',
      title: 'Rugs, Carpets & Chandeliers',
      caption: 'Hand-tufted area rugs, designer wall clocks & lighting displays',
      zoneId: 'balcony',
      imageUrl: '/photos/IMG_4865.webp',
      tag: 'Textiles & Rugs',
    },
  ] as ShopGalleryPhoto[],
};
