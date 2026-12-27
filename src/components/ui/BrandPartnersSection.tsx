import { motion } from 'framer-motion';
import { Award, Globe, ShieldCheck } from 'lucide-react';
import type { CmsBrandPartner } from '../../config/siteCmsConfig';
import { useShowroomStore } from '../../store/useShowroomStore';

interface BrandPartnersSectionProps {
  selectedBrand: string | null;
  onSelectBrand: (brand: CmsBrandPartner) => void;
}

function BrandLogoMark({ brand }: { brand: CmsBrandPartner }) {
  if (brand.customLogoUrl) {
    return (
      <img
        src={brand.customLogoUrl}
        alt={brand.name}
        loading="lazy"
        className="max-h-12 max-w-[112px] object-contain"
      />
    );
  }
  switch (brand.badgeStyle) {
    case 'hindware':
      return (
        <span className="font-sans text-[19px] font-medium tracking-[-0.04em] text-[#111111] sm:text-[21px]">
          hindware
        </span>
      );

    case 'cera':
      return (
        <span className="inline-flex h-9 w-28 items-center justify-center rounded-[2px] bg-[#006db7] px-3 font-sans text-[16px] font-bold tracking-[0.22em] text-white">
          CERA
        </span>
      );

    case 'jaquar':
      return (
        <div className="flex items-center gap-1.5">
          <svg viewBox="0 0 24 28" className="h-6 w-5 shrink-0" aria-hidden="true">
            <path
              d="M6 25 C10 18, 11 10, 12 3 C12 12, 11 19, 4 26 Z"
              fill="#005e60"
            />
            <path
              d="M12 24 C16 17, 17 9, 18 2 C18 11, 17 18, 10 25 Z"
              fill="#007f7b"
            />
          </svg>
          <span className="font-serif text-[21px] font-bold italic tracking-tight text-[#0d3b3e]">
            Jaquar
          </span>
        </div>
      );

    case 'sleek':
      return (
        <div className="flex h-14 w-16 flex-col items-center justify-center rounded-[3px] bg-[#e32636] px-1.5 text-center text-white shadow-xs">
          <span className="font-serif text-[13px] font-semibold italic leading-none tracking-tight">
            Sleek
          </span>
          <span className="mt-0.5 text-[7px] font-medium opacity-90">by</span>
          <span className="text-[7.5px] font-bold leading-none">asianpaints</span>
          <span className="mt-1 text-[5.5px] uppercase tracking-wider opacity-85">
            Kitchens • Wardrobes
          </span>
        </div>
      );

    case 'blanco':
      return (
        <span className="font-sans text-[18px] font-black tracking-[0.06em] text-[#282b72]">
          BLANCO
        </span>
      );

    case 'crompton':
      return (
        <div
          className="inline-flex h-8 items-center bg-[#00589c] px-3.5 text-white"
          style={{ clipPath: 'polygon(0 0, 100% 0, 88% 100%, 0% 100%)' }}
        >
          <span className="pr-1.5 font-sans text-[14px] font-bold tracking-tight">
            Crompton
          </span>
        </div>
      );

    case 'nilaya':
      return (
        <div className="flex flex-col items-center">
          <div className="border border-dashed border-[#6b7280]/55 px-3 py-1">
            <span className="font-sans text-[16px] font-light tracking-[0.22em] text-[#4b5563]">
              nilaya
            </span>
          </div>
          <span className="mt-1 text-[6.5px] tracking-wide text-[#6b7280]">
            Wallcoverings by Asian Paints
          </span>
        </div>
      );

    case 'atomberg':
      return (
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-1.5">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#fbbf24] text-[11px] font-black text-[#111827]">
              a
            </span>
            <span className="font-sans text-[15px] font-bold tracking-tight text-[#111827]">
              atomberg
            </span>
          </div>
          <span className="mt-0.5 text-[8px] font-medium text-[#4b5563]">
            &ldquo;Why not?&rdquo;
          </span>
        </div>
      );

    case 'asianpaints':
      return (
        <div className="flex flex-col items-center leading-none">
          <div className="bg-gradient-to-r from-[#d93829] via-[#7c3aed] to-[#f59e0b] bg-clip-text font-serif text-[25px] font-bold italic text-transparent">
            ap
          </div>
          <span className="mt-0.5 font-sans text-[12px] font-bold tracking-tight text-[#dc2626]">
            asianpaints
          </span>
        </div>
      );

    case 'hafele':
      return (
        <span className="font-sans text-[18px] font-extrabold tracking-[0.06em] text-[#7c7f82]">
          H<span className="text-[#d9232a]">Ä</span>FELE
        </span>
      );

    case 'nirali':
      return (
        <div className="flex flex-col items-center text-center leading-none">
          <span className="text-[7px] font-semibold text-[#1e3a8a]">India&apos;s No. 1</span>
          <span className="mt-0.5 font-serif text-[19px] font-black tracking-tight text-[#1e3a8a]">
            NIRALI
          </span>
          <span className="text-[8px] font-extrabold tracking-widest text-[#1e3a8a]">NG</span>
          <span className="mt-0.5 border-t border-[#1e3a8a]/35 pt-0.5 text-[5.5px] font-semibold uppercase tracking-wider text-[#1e3a8a]">
            Stainless Steel Kitchen Sinks
          </span>
        </div>
      );

    case 'anchor':
      return (
        <div className="flex items-center gap-1.5">
          <span className="flex h-5 w-5 items-center justify-center rounded-[3px] bg-[#d9232a] text-[11px] font-bold text-white">
            ⚓
          </span>
          <span className="font-sans text-[15px] font-black tracking-[0.04em] text-[#d9232a]">
            ANCHOR
          </span>
        </div>
      );

    case 'syska':
      return (
        <div className="flex flex-col items-center leading-none">
          <div className="flex items-center gap-1">
            <span className="h-3.5 w-3.5 rounded-full bg-gradient-to-tr from-[#0284c7] to-[#84cc16]" />
            <span className="font-sans text-[13px] font-bold tracking-[0.14em] text-[#4b5563]">
              SYSKA LED
            </span>
          </div>
          <span className="mt-1 text-[6px] font-semibold uppercase tracking-[0.2em] text-[#d97706]">
            Light Years Ahead
          </span>
        </div>
      );

    case 'havells':
      return (
        <div className="flex flex-col items-center leading-none">
          <div className="flex items-center gap-1 text-[#d9232a]">
            <span className="inline-flex h-5 w-6 items-center justify-center rounded-full bg-[#d9232a] text-[11px] font-black text-white">
              H
            </span>
          </div>
          <span className="mt-1 font-sans text-[12px] font-black tracking-[0.1em] text-[#d9232a]">
            HAVELLS
          </span>
        </div>
      );

    case 'racold':
      return (
        <span className="inline-flex items-center gap-1 rounded-[3px] bg-[#d9232a] px-3 py-1 font-sans text-[12px] font-bold tracking-wide text-white">
          <span className="inline-block h-2.5 w-2.5 rounded-full border border-white/80" />
          Racold
        </span>
      );

    case 'topsan':
      return (
        <div className="flex flex-col items-center leading-none">
          <span className="font-sans text-[15px] font-black italic tracking-tight text-[#111827]">
            TOPSAN
          </span>
          <span className="mt-0.5 text-[7px] font-bold uppercase tracking-[0.18em] text-[#374151]">
            Bath Solutions
          </span>
        </div>
      );

    case 'shapes':
      return (
        <div className="flex flex-col items-center leading-none">
          <span className="font-sans text-[18px] font-extrabold tracking-[0.12em] text-transparent [-webkit-text-stroke:1px_#4b5563]">
            SHAPES
          </span>
          <span className="mt-0.5 text-[6px] font-semibold uppercase tracking-[0.22em] text-[#6b7280]">
            Vision for Future
          </span>
        </div>
      );

    case 'decorpulls':
      return (
        <div className="flex h-10 w-28 items-center justify-center rounded-[3px] bg-[#4b5055] px-2 text-center shadow-xs">
          <span className="font-serif text-[14px] font-bold italic text-[#c4d600]">
            Decor <span className="text-[9px] font-normal text-white">Pulls</span>
          </span>
        </div>
      );

    case 'vittoria':
      return (
        <div className="flex h-14 w-16 items-center justify-center rounded-[4px] bg-[#db0075] px-2 text-white shadow-xs">
          <span className="font-sans text-[13px] font-bold tracking-tight">vittoria</span>
        </div>
      );

    case 'simoll':
      return (
        <div className="flex flex-col items-center leading-none">
          <span className="font-sans text-[16px] font-black italic tracking-wider text-[#0e7490]">
            SiMOLL
          </span>
          <span className="mt-0.5 text-[6.5px] font-semibold uppercase tracking-[0.18em] text-[#0891b2]">
            Bath Innovations
          </span>
        </div>
      );

    case 'foram':
      return (
        <div className="flex flex-col items-center leading-none">
          <span className="font-sans text-[14px] font-semibold tracking-[0.26em] text-[#1f2937]">
            F<span className="text-[#dc2626]">O</span>RAM
          </span>
          <span className="mt-1 text-[7px] font-medium tracking-wider text-[#6b7280]">
            hardware fittings
          </span>
        </div>
      );

    case 'salus':
      return (
        <div className="flex flex-col items-center leading-none">
          <span className="font-sans text-[15px] font-black tracking-[0.12em] text-[#111827]">
            SALUS
          </span>
          <span className="mt-0.5 text-[6px] font-semibold uppercase tracking-[0.2em] text-[#9f1239]">
            Bathrooms
          </span>
        </div>
      );

    case 'duravit':
      return (
        <div className="flex items-center gap-1 text-[#1d4ed8]">
          <svg viewBox="0 0 24 20" className="h-4 w-5 shrink-0" aria-hidden="true">
            <path d="M2 16 L8 4 L14 16 Z" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M10 16 L16 4 L22 16 Z" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
          <span className="font-sans text-[13px] font-extrabold tracking-[0.06em]">
            DURAVIT
          </span>
        </div>
      );

    case 'gm':
      return (
        <div className="flex flex-col items-center leading-none">
          <div className="inline-flex h-8 w-16 items-center justify-center rounded-[2px] bg-[#dc2626] px-2 font-sans text-[16px] font-black tracking-wider text-white">
            GM
          </div>
          <span className="mt-1 text-[5.5px] font-bold uppercase tracking-wider text-[#dc2626]">
            Switch to a Better World
          </span>
        </div>
      );
  }
}

export function BrandPartnersSection({
  selectedBrand,
  onSelectBrand,
}: BrandPartnersSectionProps) {
  const brands = useShowroomStore((s) => s.siteCms.brands);
  const brandInfo = useShowroomStore((s) => s.siteCms.brandInfo);
  const activeBrands = brands.filter((b) => b.active);

  return (
    <section
      id="curated-partners"
      aria-label="Curated Brand Partners"
      className="mt-16 scroll-mt-24 rounded-2xl border border-[#133329]/12 bg-white/90 p-5 shadow-xs sm:mt-20 sm:rounded-3xl sm:p-8 lg:p-10"
    >
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left Narrative + Warranty Pillars (35%) */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-4"
        >
          <div className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#b9975b]">
            {brandInfo.partnersEyebrow}
          </div>
          <h3 className="mt-2 font-serif text-3xl font-semibold leading-tight text-[#133329] sm:text-4xl">
            {brandInfo.partnersHeading}
          </h3>
          <p className="mt-3 text-xs leading-relaxed text-[#18221e]/75 sm:text-sm">
            {brandInfo.partnersDescription}
          </p>

          <div className="mt-6 space-y-3.5 border-t border-[#133329]/10 pt-5">
            {[
              {
                icon: ShieldCheck,
                title: 'Genuine Warranty',
                desc: '100% authorized showroom supply with official manufacturer warranty.',
              },
              {
                icon: Globe,
                title: 'International Standards',
                desc: 'Curated German, Italian, and Indian architectural-grade fittings.',
              },
              {
                icon: Award,
                title: 'Premium Quality',
                desc: 'Verified finishes, IS:710 compliance, and dedicated trade desk support.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#b9975b]/35 bg-[#f6f1e9] text-[#133329]">
                    <Icon className="h-4 w-4 text-[#b9975b]" />
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-[#133329]">
                      {item.title}
                    </div>
                    <div className="mt-0.5 text-[11px] leading-snug text-[#18221e]/65">
                      {item.desc}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Right 6x4 Brand Grid (65%) */}
        <div className="lg:col-span-8">
          <div className="overflow-hidden rounded-2xl border border-[#133329]/12 bg-[#133329]/10 shadow-sm">
            <div className="grid grid-cols-2 gap-px sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
              {activeBrands.map((brand) => {
                const isSelected = selectedBrand === brand.name;
                return (
                  <button
                    key={brand.id}
                    type="button"
                    onClick={() => onSelectBrand(brand)}
                    title={`Explore ${brand.name} (${brand.specialty})`}
                    className={`group relative flex h-24 flex-col items-center justify-center p-3 transition duration-200 focus:outline-none sm:h-28 ${
                      isSelected
                        ? 'bg-[#f6f1e9] ring-2 ring-inset ring-[#b9975b]'
                        : 'bg-white hover:bg-[#f6f1e9]/60'
                    }`}
                  >
                    <div className="transition-transform duration-200 group-hover:scale-105">
                      <BrandLogoMark brand={brand} />
                    </div>
                    <span className="pointer-events-none absolute inset-x-1 bottom-1.5 truncate text-center text-[9px] font-medium uppercase tracking-wider text-[#133329]/70 opacity-0 transition-opacity group-hover:opacity-100">
                      {brand.specialty}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          <p className="mt-2.5 text-right text-[11px] text-[#18221e]/55">
            Tap any partner brand above to filter matching collections in our showroom catalogue.
          </p>
        </div>
      </div>
    </section>
  );
}
