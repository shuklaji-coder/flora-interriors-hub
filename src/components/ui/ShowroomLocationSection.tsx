import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Clock,
  Compass,
  ExternalLink,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  Navigation,
  Phone,
  Satellite,
  Video,
} from 'lucide-react';
import { useShowroomStore } from '../../store/useShowroomStore';

type MapViewMode = 'satellite' | 'drone-flyover' | 'roadmap';

const PUNE_ORIGIN_CHIPS = [
  'Hadapsar, Pune',
  'Kharadi, Pune',
  'Magarpatta City, Pune',
  'Koregaon Park, Pune',
  'Viman Nagar, Pune',
  'Pune Railway Station',
  'Swargate, Pune',
];

export function ShowroomLocationSection() {
  const brandInfo = useShowroomStore((s) => s.siteCms.brandInfo);
  const [viewMode, setViewMode] = useState<MapViewMode>('satellite');
  const [originInput, setOriginInput] = useState('');
  const [locatingGps, setLocatingGps] = useState(false);
  const [gpsCoords, setGpsCoords] = useState<string | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);

  const destinationQuery =
    brandInfo.googleMapsQuery ||
    `${brandInfo.name}, ${brandInfo.address}`;

  const encodedDest = encodeURIComponent(destinationQuery);
  const effectiveOrigin = gpsCoords || originInput.trim();

  // Google Maps Embed URLs: t=k loads Aerial Satellite ("Drone") view, t=m loads Roadmap
  const satelliteEmbedUrl = `https://maps.google.com/maps?q=${encodedDest}&t=k&z=18&ie=UTF8&iwloc=&output=embed`;
  const roadmapEmbedUrl = effectiveOrigin
    ? `https://maps.google.com/maps?saddr=${encodeURIComponent(
        effectiveOrigin
      )}&daddr=${encodedDest}&t=m&z=13&output=embed`
    : `https://maps.google.com/maps?q=${encodedDest}&t=m&z=15&ie=UTF8&iwloc=&output=embed`;

  const directionsUrl = effectiveOrigin
    ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
        effectiveOrigin
      )}&destination=${encodedDest}&travelmode=driving`
    : `https://www.google.com/maps/dir/?api=1&destination=${encodedDest}&travelmode=driving`;

  const satelliteExternalUrl = `https://www.google.com/maps/search/?api=1&query=${encodedDest}&basemap=satellite`;

  const handleUseCurrentLocation = () => {
    setGpsError(null);
    if (!navigator.geolocation) {
      setGpsError('GPS is unavailable on this browser. Type your Pune area above.');
      return;
    }
    setLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = `${pos.coords.latitude.toFixed(6)},${pos.coords.longitude.toFixed(6)}`;
        setGpsCoords(coords);
        setOriginInput('My Current GPS Location');
        setLocatingGps(false);
      },
      () => {
        setLocatingGps(false);
        setGpsError('Location permission denied. Select a Pune area or enter your starting point.');
      },
      { timeout: 8000 }
    );
  };

  return (
    <section
      id="showroom-location"
      aria-label="Showroom Drone Aerial View and Google Maps Directions"
      className="mt-14 scroll-mt-24 rounded-2xl border border-[#133329]/12 bg-white/95 p-4 shadow-sm sm:mt-20 sm:rounded-3xl sm:p-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#133329]/12 pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#b9975b]">
            <Compass className="h-3.5 w-3.5" />
            Visit Our Flagship Pune Showroom
          </div>
          <h3 className="mt-1 font-serif text-3xl font-semibold text-[#133329] sm:text-4xl">
            Drone Aerial View &amp;{' '}
            <span className="italic text-[#b9975b]">Live Directions</span>
          </h3>
        </div>

        {/* Interactive View Switcher */}
        <div className="inline-flex flex-wrap gap-1.5 rounded-full border border-[#133329]/12 bg-[#f6f1e9] p-1">
          {[
            {
              id: 'satellite' as const,
              label: 'Satellite / Drone View',
              icon: Satellite,
            },
            {
              id: 'drone-flyover' as const,
              label: 'Showroom Flyover',
              icon: Video,
            },
            {
              id: 'roadmap' as const,
              label: 'Route Map',
              icon: MapIcon,
            },
          ].map((mode) => {
            const Icon = mode.icon;
            const active = viewMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setViewMode(mode.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition ${
                  active
                    ? 'bg-[#133329] text-[#f6f1e9] shadow-sm'
                    : 'text-[#133329]/75 hover:text-[#133329]'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#d4b475]' : 'text-[#b9975b]'}`} />
                {mode.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Live Map / Drone Aerial Viewer */}
        <div className="lg:col-span-7">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#133329]/15 bg-[#0e271f] shadow-md sm:min-h-[390px]">
            {viewMode === 'drone-flyover' ? (
              <div className="relative h-full w-full">
                {brandInfo.droneVideoUrl ? (
                  <video
                    src={brandInfo.droneVideoUrl}
                    poster="/photos/IMG_4845.webp"
                    autoPlay
                    loop
                    muted
                    controls
                    playsInline
                    className="h-full w-full bg-[#0e271f] object-contain"
                  />
                ) : (
                  <motion.img
                    src="/photos/IMG_4845.webp"
                    alt={`${brandInfo.name} Showroom Exterior`}
                    animate={{ scale: [1, 1.09, 1] }}
                    transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
                    className="h-full w-full object-cover"
                  />
                )}
                <div className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-[#d4b475]/50 bg-[#133329]/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#d4b475] backdrop-blur-md">
                  <Video className="h-3 w-3" />
                  Aerial &amp; Storefront Flyover • Pune East Building
                </div>
              </div>
            ) : (
              <>
                <iframe
                  title={
                    viewMode === 'satellite'
                      ? 'Flora Interiors Hub Aerial Satellite Map'
                      : 'Flora Interiors Hub Directions Roadmap'
                  }
                  src={viewMode === 'satellite' ? satelliteEmbedUrl : roadmapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
                <div className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#133329]/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#d4b475] shadow-sm backdrop-blur-md">
                  <Satellite className="h-3 w-3" />
                  {viewMode === 'satellite'
                    ? 'Live Satellite Aerial View • Zoom 18x'
                    : effectiveOrigin
                    ? `Route from ${effectiveOrigin}`
                    : 'Solapur Highway Route Map'}
                </div>
              </>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#18221e]/70">
            <span>
              Tip: Pinch or use <strong>+/-</strong> inside the map for close-up building &amp; toll landmarks.
            </span>
            <a
              href={satelliteExternalUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#133329] underline hover:text-[#b9975b]"
            >
              Open Full 3D / Satellite in Google Maps
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        {/* Right: Directions Planner & Landmark Info */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#133329]/12 bg-[#f6f1e9]/70 p-5 sm:p-6 lg:col-span-5">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#b9975b]">
              Turn-by-Turn Google Navigation
            </div>
            <h4 className="mt-1 font-serif text-2xl font-semibold text-[#133329]">
              Plan Your Showroom Visit
            </h4>

            <div className="mt-4 space-y-2.5 rounded-xl border border-[#133329]/10 bg-white p-3.5 text-xs text-[#18221e]/80">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#b9975b]" />
                <span>{brandInfo.address}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0 text-[#b9975b]" />
                <span>{brandInfo.showroomTimings}</span>
              </div>
              <a
                href={`tel:${brandInfo.phone}`}
                className="flex items-center gap-2 font-medium text-[#133329] hover:text-[#b9975b]"
              >
                <Phone className="h-4 w-4 shrink-0 text-[#b9975b]" />
                <span>Call for Gate / Parking Guidance: +91 {brandInfo.phone}</span>
              </a>
            </div>

            <div className="mt-4">
              <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#133329]/70">
                Your Starting Location (Optional)
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  type="text"
                  value={originInput}
                  onChange={(e) => {
                    setGpsCoords(null);
                    setOriginInput(e.target.value);
                  }}
                  placeholder="e.g. Hadapsar, Kharadi, Baner..."
                  className="w-full rounded-xl border border-[#133329]/15 bg-white px-3.5 py-2.5 text-xs text-[#18221e] placeholder-[#18221e]/45 focus:border-[#b9975b] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  disabled={locatingGps}
                  title="Use my current GPS location"
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#133329]/20 bg-white px-3 py-2 text-[11px] font-semibold text-[#133329] transition hover:border-[#b9975b] disabled:opacity-60"
                >
                  <LocateFixed className="h-3.5 w-3.5 text-[#b9975b]" />
                  {locatingGps ? '...' : 'GPS'}
                </button>
              </div>
              {gpsError && (
                <p className="mt-1 text-[11px] text-amber-700">{gpsError}</p>
              )}

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {PUNE_ORIGIN_CHIPS.map((area) => (
                  <button
                    key={area}
                    type="button"
                    onClick={() => {
                      setGpsCoords(null);
                      setOriginInput(area);
                      setViewMode('roadmap');
                    }}
                    className={`rounded-full border px-2.5 py-1 text-[10px] font-medium transition ${
                      originInput === area
                        ? 'border-[#133329] bg-[#133329] text-[#f6f1e9]'
                        : 'border-[#133329]/15 bg-white text-[#133329]/80 hover:border-[#b9975b]'
                    }`}
                  >
                    {area.replace(', Pune', '')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <a
              href={directionsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#133329] px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f6f1e9] shadow-sm transition hover:bg-[#1e4a3b]"
            >
              <Navigation className="h-3.5 w-3.5 text-[#d4b475]" />
              Start Directions
            </a>
            <button
              type="button"
              onClick={() =>
                setViewMode((prev) =>
                  prev === 'drone-flyover' ? 'satellite' : 'drone-flyover'
                )
              }
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#133329]/25 bg-white px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#133329] transition hover:border-[#b9975b]"
            >
              <Satellite className="h-3.5 w-3.5 text-[#b9975b]" />
              {viewMode === 'drone-flyover' ? 'Satellite Map' : 'Drone Flyover'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
