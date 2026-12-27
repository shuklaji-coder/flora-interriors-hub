import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Building2,
  CheckCircle2,
  Gift,
  Layers,
  MapPin,
  PackageCheck,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { showroomConfig, type ProductCategory } from '../../config/showroomConfig';
import { useShowroomStore } from '../../store/useShowroomStore';

interface BouquetPackage {
  id: string;
  title: string;
  tag: string;
  savings: string;
  description: string;
  categories: ProductCategory[];
  imageUrl: string;
}

const BOUQUET_PACKAGES: BouquetPackage[] = [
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
];

const MAKEOVER_PACKAGES = [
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
];

export function ExperienceModals() {
  const activeModal = useShowroomStore((s) => s.activeExperienceModal);
  const setActiveModal = useShowroomStore((s) => s.setActiveExperienceModal);
  const products = useShowroomStore((s) => s.products);
  const addToCart = useShowroomStore((s) => s.addToCart);
  const setCatalogueCategory = useShowroomStore((s) => s.setCatalogueCategory);
  const submitEnquiry = useShowroomStore((s) => s.submitEnquiry);
  const showToast = useShowroomStore((s) => s.showToast);

  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formState, setFormState] = useState({
    name: '',
    phone: '',
    email: '',
    city: 'Pune',
    scope: 'Architect / Interior Designer Partner',
    notes: '',
  });

  const close = () => {
    setSubmittedId(null);
    setActiveModal(null);
  };

  const handleAddBouquet = (pkg: BouquetPackage) => {
    const matched = pkg.categories
      .map((cat) => products.find((p) => p.category === cat))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));

    if (matched.length > 0) {
      matched.forEach((item) => addToCart(item, 1));
      showToast({
        title: `${pkg.title} Added`,
        subtitle: `${matched.length} coordinated showroom pieces added to bag`,
        actionType: 'open-cart',
      });
    } else {
      setCatalogueCategory(pkg.categories[0]);
      close();
      document.getElementById('catalogue-index')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleExperienceSubmit = async (
    e: FormEvent,
    role: 'Homeowner' | 'Interior Designer / Trade',
    interestPrefix: string
  ) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const rec = await submitEnquiry({
        name: formState.name,
        email: formState.email,
        phone: formState.phone,
        city: formState.city,
        clientRole: role,
        interest: `${interestPrefix}: ${formState.scope}`,
        notes: formState.notes || `Submitted via ${interestPrefix} desk.`,
        type: 'quote',
      });
      setSubmittedId(rec.id);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {activeModal && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-3 z-50 mx-auto flex max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#133329]/15 bg-[#f6f1e9] shadow-2xl sm:inset-6 sm:rounded-3xl"
          >
            <header className="flex items-center justify-between border-b border-[#133329]/12 bg-white/95 px-5 py-4 sm:px-8">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#b9975b]">
                  {activeModal === 'bouquet' && 'Curated Room & Supply Bundles'}
                  {activeModal === 'makeover' && 'Turnkey Interior Transformation'}
                  {activeModal === 'associates' && 'Architects, Designers & Contractors'}
                  {activeModal === 'about' && 'Pune Flagship Architectural Showroom'}
                  {activeModal === 'policies' && 'Delivery, Returns & Trade Assurance'}
                </div>
                <h2 className="mt-0.5 font-serif text-2xl font-semibold text-[#133329] sm:text-3xl">
                  {activeModal === 'bouquet' && 'Bouquet of Products'}
                  {activeModal === 'makeover' && 'Smart Makeover Studio'}
                  {activeModal === 'associates' && 'Associate With Us'}
                  {activeModal === 'about' && 'About Flora Interiors Hub'}
                  {activeModal === 'policies' && 'Showroom Policies & Support'}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={close}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#133329]/15 bg-white text-[#133329] transition hover:bg-[#133329] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto p-4 sm:p-8">
              {/* BOUQUET DEALS */}
              {activeModal === 'bouquet' && (
                <div className="space-y-6">
                  <p className="max-w-2xl text-xs leading-relaxed text-[#18221e]/75 sm:text-sm">
                    Save time and lock coordinated finishes with our curated multi-category Bouquet Deals — add an entire room bundle directly to your selection bag or explore its individual pieces.
                  </p>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {BOUQUET_PACKAGES.map((pkg) => (
                      <div
                        key={pkg.id}
                        className="flex flex-col overflow-hidden rounded-2xl border border-[#133329]/12 bg-white shadow-sm"
                      >
                        <div className="relative aspect-[16/9] overflow-hidden bg-[#133329]">
                          <img
                            src={pkg.imageUrl}
                            alt={pkg.title}
                            className="h-full w-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                          <span className="absolute left-3 top-3 rounded-full bg-[#d4b475] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#133329]">
                            {pkg.savings}
                          </span>
                          <div className="absolute bottom-3 left-3 right-3 text-white">
                            <div className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#d4b475]">
                              {pkg.tag}
                            </div>
                            <h3 className="font-serif text-xl font-semibold">{pkg.title}</h3>
                          </div>
                        </div>
                        <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                          <div>
                            <p className="text-xs leading-relaxed text-[#18221e]/75">
                              {pkg.description}
                            </p>
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {pkg.categories.map((cat) => (
                                <button
                                  key={cat}
                                  type="button"
                                  onClick={() => {
                                    setCatalogueCategory(cat);
                                    close();
                                    document
                                      .getElementById('catalogue-index')
                                      ?.scrollIntoView({ behavior: 'smooth' });
                                  }}
                                  className="rounded-full border border-[#133329]/15 bg-[#f6f1e9] px-2.5 py-0.5 text-[10px] font-medium text-[#133329] hover:border-[#b9975b]"
                                >
                                  {cat}
                                </button>
                              ))}
                            </div>
                          </div>
                          <div className="mt-4 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => handleAddBouquet(pkg)}
                              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#133329] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#f6f1e9] transition hover:bg-[#1e4a3b]"
                            >
                              <ShoppingBag className="h-3.5 w-3.5 text-[#d4b475]" />
                              Add Bundle to Bag
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                close();
                                document
                                  .getElementById('consultation-enquiry-form')
                                  ?.scrollIntoView({ behavior: 'smooth' });
                              }}
                              className="rounded-full border border-[#133329]/20 bg-white px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#133329] hover:border-[#b9975b]"
                            >
                              Custom Quote
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SMART MAKEOVER */}
              {activeModal === 'makeover' && (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="space-y-4 lg:col-span-7">
                    <p className="text-xs leading-relaxed text-[#18221e]/75 sm:text-sm">
                      Upgrade an existing room or furnish a newly handed-over flat with guided material curation, 3D/photo reference planning, and coordinated delivery from our Solapur Road showroom.
                    </p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {MAKEOVER_PACKAGES.map((mk) => (
                        <button
                          key={mk.id}
                          type="button"
                          onClick={() =>
                            setFormState((prev) => ({ ...prev, scope: mk.title }))
                          }
                          className={`rounded-2xl border p-4 text-left transition ${
                            formState.scope === mk.title
                              ? 'border-[#133329] bg-[#133329] text-[#f6f1e9] shadow-md'
                              : 'border-[#133329]/12 bg-white text-[#133329] hover:border-[#b9975b]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <Sparkles className="h-4 w-4 text-[#d4b475]" />
                            <span className="rounded-full bg-[#b9975b]/20 px-2 py-0.5 text-[10px] font-semibold text-[#b9975b]">
                              {mk.timeline}
                            </span>
                          </div>
                          <h3 className="mt-2.5 font-serif text-lg font-semibold">
                            {mk.title}
                          </h3>
                          <p
                            className={`mt-1 text-xs leading-relaxed ${
                              formState.scope === mk.title
                                ? 'text-[#ebe2d3]/80'
                                : 'text-[#18221e]/70'
                            }`}
                          >
                            {mk.scope}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#133329]/12 bg-white p-5 shadow-sm lg:col-span-5">
                    {submittedId ? (
                      <div className="flex flex-col items-center justify-center py-8 text-center">
                        <CheckCircle2 className="h-10 w-10 text-[#b9975b]" />
                        <h3 className="mt-3 font-serif text-2xl font-semibold text-[#133329]">
                          Makeover Request Logged ({submittedId})
                        </h3>
                        <p className="mt-1.5 text-xs text-[#18221e]/70">
                          Our Pune showroom specialist will call you to schedule your site measurement & material walkthrough.
                        </p>
                      </div>
                    ) : (
                      <form
                        onSubmit={(e) =>
                          handleExperienceSubmit(e, 'Homeowner', 'Smart Makeover')
                        }
                        className="space-y-3"
                      >
                        <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#b9975b]">
                          Book Free Consultation
                        </div>
                        <h3 className="font-serif text-xl font-semibold text-[#133329]">
                          Schedule Your Makeover Plan
                        </h3>
                        <input
                          required
                          type="text"
                          placeholder="Your Full Name"
                          value={formState.name}
                          onChange={(e) =>
                            setFormState({ ...formState, name: e.target.value })
                          }
                          className="w-full rounded-xl border border-[#133329]/15 bg-[#f6f1e9]/60 px-3.5 py-2.5 text-xs focus:border-[#b9975b] focus:outline-none"
                        />
                        <div className="grid grid-cols-2 gap-2.5">
                          <input
                            required
                            type="tel"
                            placeholder="Phone Number"
                            value={formState.phone}
                            onChange={(e) =>
                              setFormState({ ...formState, phone: e.target.value })
                            }
                            className="w-full rounded-xl border border-[#133329]/15 bg-[#f6f1e9]/60 px-3.5 py-2.5 text-xs focus:border-[#b9975b] focus:outline-none"
                          />
                          <input
                            required
                            type="email"
                            placeholder="Email Address"
                            value={formState.email}
                            onChange={(e) =>
                              setFormState({ ...formState, email: e.target.value })
                            }
                            className="w-full rounded-xl border border-[#133329]/15 bg-[#f6f1e9]/60 px-3.5 py-2.5 text-xs focus:border-[#b9975b] focus:outline-none"
                          />
                        </div>
                        <input
                          type="text"
                          value={formState.scope}
                          onChange={(e) =>
                            setFormState({ ...formState, scope: e.target.value })
                          }
                          placeholder="Selected Makeover Scope"
                          className="w-full rounded-xl border border-[#133329]/15 bg-[#f6f1e9]/60 px-3.5 py-2.5 text-xs focus:border-[#b9975b] focus:outline-none"
                        />
                        <textarea
                          rows={3}
                          placeholder="Room sizes, locality in Pune, preferred brands..."
                          value={formState.notes}
                          onChange={(e) =>
                            setFormState({ ...formState, notes: e.target.value })
                          }
                          className="w-full rounded-xl border border-[#133329]/15 bg-[#f6f1e9]/60 px-3.5 py-2.5 text-xs focus:border-[#b9975b] focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={submitting}
                          className="w-full rounded-full bg-[#133329] py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#f6f1e9] transition hover:bg-[#1e4a3b] disabled:opacity-60"
                        >
                          {submitting ? 'Submitting...' : 'Request Smart Makeover'}
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              )}

              {/* ASSOCIATES / ARCHITECTS */}
              {activeModal === 'associates' && (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="space-y-4 lg:col-span-6">
                    <h3 className="font-serif text-2xl font-semibold text-[#133329]">
                      Partner With Flora Interiors Hub Trade Desk
                    </h3>
                    <p className="text-xs leading-relaxed text-[#18221e]/75 sm:text-sm">
                      Built for architects, interior designers, turnkey builders, and civil contractors across Pune and Maharashtra. Get dedicated account management, instant BOQ pricing across 24+ partner brands, and priority showroom client walkthroughs.
                    </p>
                    <div className="space-y-3">
                      {[
                        {
                          icon: Layers,
                          title: 'Curated Sample & Swatch Library',
                          desc: 'Borrow Greenlam laminates, Burma teak veneers, hardware finishes & upholstery swatches for client presentations.',
                        },
                        {
                          icon: Gift,
                          title: 'Special Trade & Project Discounts',
                          desc: 'Volume BOQ pricing across Jaquar, Cera, Häfele, Hindware, Nilaya, Duravit & IS:710 plywood.',
                        },
                        {
                          icon: Building2,
                          title: 'Private Client Consultation Lounge',
                          desc: 'Bring your clients to our Solapur Road showroom for live chandelier, bath & modular kitchen selections.',
                        },
                      ].map((item) => {
                        const Icon = item.icon;
                        return (
                          <div
                            key={item.title}
                            className="flex items-start gap-3 rounded-xl border border-[#133329]/10 bg-white p-3.5"
                          >
                            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#b9975b]" />
                            <div>
                              <div className="text-xs font-semibold text-[#133329]">
                                {item.title}
                              </div>
                              <div className="mt-0.5 text-[11px] text-[#18221e]/70">
                                {item.desc}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#133329]/12 bg-[#133329] p-5 text-[#f6f1e9] sm:p-6 lg:col-span-6">
                    {submittedId ? (
                      <div className="flex flex-col items-center justify-center py-10 text-center">
                        <CheckCircle2 className="h-10 w-10 text-[#d4b475]" />
                        <h3 className="mt-3 font-serif text-2xl text-white">
                          Trade Partner Registered ({submittedId})
                        </h3>
                        <p className="mt-1.5 text-xs text-[#ebe2d3]/80">
                          Our Trade Desk will share your architect privilege rate card & swatch catalogue shortly.
                        </p>
                      </div>
                    ) : (
                      <form
                        onSubmit={(e) =>
                          handleExperienceSubmit(
                            e,
                            'Interior Designer / Trade',
                            'Associate Registration'
                          )
                        }
                        className="space-y-3"
                      >
                        <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d4b475]">
                          <Users className="h-3.5 w-3.5" />
                          Architect &amp; Trade Registration
                        </div>
                        <h3 className="font-serif text-2xl text-white">
                          Apply as an Associate
                        </h3>
                        <input
                          required
                          type="text"
                          placeholder="Architect / Studio / Firm Name"
                          value={formState.name}
                          onChange={(e) =>
                            setFormState({ ...formState, name: e.target.value })
                          }
                          className="w-full rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs text-white placeholder-white/50 focus:border-[#d4b475] focus:outline-none"
                        />
                        <div className="grid grid-cols-2 gap-2.5">
                          <input
                            required
                            type="tel"
                            placeholder="Phone / WhatsApp"
                            value={formState.phone}
                            onChange={(e) =>
                              setFormState({ ...formState, phone: e.target.value })
                            }
                            className="w-full rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs text-white placeholder-white/50 focus:border-[#d4b475] focus:outline-none"
                          />
                          <input
                            required
                            type="email"
                            placeholder="Studio Email"
                            value={formState.email}
                            onChange={(e) =>
                              setFormState({ ...formState, email: e.target.value })
                            }
                            className="w-full rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs text-white placeholder-white/50 focus:border-[#d4b475] focus:outline-none"
                          />
                        </div>
                        <input
                          required
                          type="text"
                          placeholder="Primary City / Practice Area"
                          value={formState.city}
                          onChange={(e) =>
                            setFormState({ ...formState, city: e.target.value })
                          }
                          className="w-full rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs text-white placeholder-white/50 focus:border-[#d4b475] focus:outline-none"
                        />
                        <textarea
                          rows={3}
                          placeholder="Active project types (Residential, Commercial, Turnkey) & key categories needed..."
                          value={formState.notes}
                          onChange={(e) =>
                            setFormState({ ...formState, notes: e.target.value })
                          }
                          className="w-full rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs text-white placeholder-white/50 focus:border-[#d4b475] focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={submitting}
                          className="w-full rounded-full bg-[#d4b475] py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#133329] transition hover:bg-[#e1c489] disabled:opacity-60"
                        >
                          {submitting ? 'Registering...' : 'Register as Trade Associate'}
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              )}

              {/* ABOUT US */}
              {activeModal === 'about' && (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="overflow-hidden rounded-2xl border border-[#133329]/12 bg-white lg:col-span-5">
                    <img
                      src="/photos/IMG_4845.webp"
                      alt="Flora Interiors Hub Pune Showroom"
                      className="h-64 w-full object-cover sm:h-full"
                    />
                  </div>
                  <div className="space-y-4 lg:col-span-7">
                    <h3 className="font-serif text-3xl font-semibold text-[#133329]">
                      One Destination for Complete Interior Supply in Pune
                    </h3>
                    <p className="text-xs leading-relaxed text-[#18221e]/75 sm:text-sm">
                      FLORA INTERIORS HUB is an architectural supply &amp; lifestyle showroom located at Ground Floor, The Pune East Building, Solapur Road (near Loni Kalbhor Toll), Pune. Designed as a single-roof studio for homeowners, interior designers, and turnkey contractors, our space brings together 24+ leading national &amp; international brands across sanitaryware, bath fittings, modular kitchens, PVD hardware, chandeliers, textiles, veneers, laminates, and IS:710 marine plywood.
                    </p>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {[
                        ['24+', 'Curated Partner Brands'],
                        ['11+', 'Interior Departments'],
                        ['100%', 'Genuine Branded Supply'],
                      ].map(([val, lbl]) => (
                        <div
                          key={lbl}
                          className="rounded-xl border border-[#133329]/12 bg-white p-3.5 text-center"
                        >
                          <div className="font-serif text-2xl font-semibold text-[#133329]">
                            {val}
                          </div>
                          <div className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-[#b9975b]">
                            {lbl}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="space-y-2 rounded-2xl border border-[#133329]/12 bg-white p-4 text-xs text-[#18221e]/80">
                      <div className="flex items-start gap-2">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#b9975b]" />
                        <span>{showroomConfig.brand.address}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 shrink-0 text-[#b9975b]" />
                        <span>+91 {showroomConfig.brand.phone}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* POLICIES */}
              {activeModal === 'policies' && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {[
                    {
                      icon: Truck,
                      title: 'Shipping & Delivery Policy',
                      body: 'Same-week dispatch across Pune, Loni Kalbhor, Hadapsar, Kharadi, Magarpatta, PCMC, and pan-Maharashtra project sites. Fragile sanitaryware and chandeliers ship in protective crating.',
                    },
                    {
                      icon: PackageCheck,
                      title: 'Returns & Inspection Support',
                      body: 'Unused, sealed fittings and hardware in original brand packaging are eligible for hassle-free exchange or return within 14 days of delivery, subject to showroom inspection.',
                    },
                    {
                      icon: ShieldCheck,
                      title: '100% Authentic Manufacturer Warranty',
                      body: 'Every product supplied by FLORA INTERIORS HUB is 100% genuine and backed by official manufacturer warranty cards and GST tax invoices.',
                    },
                    {
                      icon: Award,
                      title: 'Trade BOQ & Privacy Commitment',
                      body: 'Your architectural drawings, room schedules, and contact details shared with our Trade Desk are kept strictly confidential and used solely for quote preparation and fulfillment.',
                    },
                  ].map((pol) => {
                    const Icon = pol.icon;
                    return (
                      <div
                        key={pol.title}
                        className="rounded-2xl border border-[#133329]/12 bg-white p-5 shadow-sm"
                      >
                        <Icon className="h-5 w-5 text-[#b9975b]" />
                        <h3 className="mt-3 font-serif text-xl font-semibold text-[#133329]">
                          {pol.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#18221e]/75">
                          {pol.body}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
