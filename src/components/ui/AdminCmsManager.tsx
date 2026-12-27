import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { type ProductCategory } from '../../config/showroomConfig';
import {
  DEFAULT_SITE_CMS_CONFIG,
  THEME_PRESETS,
  type BrowseCategoryIconKey,
  type CmsBrandPartner,
  type SiteCmsConfig,
  type SiteSectionsVisibility,
} from '../../config/siteCmsConfig';
import { useShowroomStore } from '../../store/useShowroomStore';

interface AdminCmsManagerProps {
  mode: 'theme' | 'brands' | 'content';
  categoriesList: ProductCategory[];
}

const SECTION_LABELS: Array<{ key: keyof SiteSectionsVisibility; label: string }> = [
  { key: 'showPhotoWalkthrough', label: 'Hero Photo Walkthrough' },
  { key: 'showSpecialtiesRibbon', label: 'Top Specialties Marquee Ribbon' },
  { key: 'showTrustStrip', label: '3-Badge Trust Strip Bar' },
  { key: 'showCollectionMarquee', label: 'Showroom Photo Marquee' },
  { key: 'showBrowseCategories', label: 'Browse by Categories Carousel' },
  { key: 'categoriesAutoSlide', label: 'Categories Left-to-Right Auto-Slide' },
  { key: 'showWhatsNewBento', label: "What's New 5-Card Bento Grid" },
  { key: 'showTrendingMarquee', label: 'Trending Products Auto-Scroller' },
  { key: 'showBestsellersTabs', label: 'Shop Our Bestsellers (Tabbed)' },
  { key: 'showDepartmentsGrid', label: 'Showroom Sections (11 Departments)' },
  { key: 'showRealHomesReels', label: 'Real Homes Video Reels Section' },
  { key: 'showElevateLifestyle', label: 'Elevate Your Lifestyle (4 Cards)' },
  { key: 'showDigitalVideoShowcase', label: 'Digital Showroom Video Showcase' },
  { key: 'showBrandPartners', label: '24+ Curated Brand Partners Grid' },
  { key: 'showSupplyPromise', label: 'Architectural Supply Promise Cards' },
  { key: 'showConsultationForm', label: 'Trade & BOQ Consultation Form' },
  { key: 'showLocationMap', label: 'Drone Aerial Map & Directions' },
  { key: 'showPuneFaq', label: 'Pune Showroom Guide & FAQ' },
  { key: 'showFooterUsp', label: 'Footer 5-Card USP Strip' },
  { key: 'showWhatsAppButton', label: 'Floating WhatsApp Chat Button' },
];

const ICON_OPTIONS: BrowseCategoryIconKey[] = [
  'wallpapers',
  'sanitaryware',
  'bath',
  'fans',
  'lights',
  'hinges',
  'artefacts',
  'kitchen',
  'veneer',
  'laminate',
  'plywood',
  'curtains',
  'mattress',
];

export function AdminCmsManager({ mode, categoriesList }: AdminCmsManagerProps) {
  const siteCms = useShowroomStore((s) => s.siteCms);
  const setSiteCms = useShowroomStore((s) => s.setSiteCms);
  const resetSiteCms = useShowroomStore((s) => s.resetSiteCms);

  const [draft, setDraft] = useState<SiteCmsConfig>(siteCms);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // New brand form
  const [newBrandName, setNewBrandName] = useState('');
  const [newBrandSpecialty, setNewBrandSpecialty] = useState('');
  const [newBrandCategory, setNewBrandCategory] = useState<ProductCategory>('Sanitaryware');
  const [newBrandLogoUrl, setNewBrandLogoUrl] = useState('');

  // New category form
  const [newCatLabel, setNewCatLabel] = useState('');
  const [newCatTarget, setNewCatTarget] = useState<ProductCategory>('Sanitaryware');
  const [newCatIcon, setNewCatIcon] = useState<BrowseCategoryIconKey>('sanitaryware');

  // New video reel form
  const [newVidTitle, setNewVidTitle] = useState('');
  const [newVidUrl, setNewVidUrl] = useState('');
  const [newVidPoster, setNewVidPoster] = useState('/photos/IMG_4869.webp');
  const [newVidAspect, setNewVidAspect] = useState<'9:16' | '16:9'>('9:16');

  useEffect(() => {
    setDraft(siteCms);
  }, [siteCms]);

  const applyLive = async (next: SiteCmsConfig, msg = 'Saved & published live!') => {
    setDraft(next);
    setSaving(true);
    setStatusMsg(null);
    try {
      await setSiteCms(next, true);
      setStatusMsg(msg);
    } catch {
      setStatusMsg('Applied locally (check Firestore admin auth for cloud sync).');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCurrent = () => applyLive(draft);

  const handleReset = async () => {
    if (!window.confirm('Reset all theme colors, sections, brands, and CMS text to Flora defaults?')) {
      return;
    }
    setSaving(true);
    try {
      await resetSiteCms();
      setDraft(DEFAULT_SITE_CMS_CONFIG);
      setStatusMsg('Reset to Flora default theme & content.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#133329]/12 bg-white p-4 shadow-sm">
        <div>
          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#b9975b]">
            <Sparkles className="h-3.5 w-3.5" />
            Live Website CMS &amp; Theme Studio
          </div>
          <p className="mt-0.5 text-xs text-[#18221e]/70">
            Changes save directly to Firestore &amp; update the live website instantly.
          </p>
          {statusMsg && (
            <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {statusMsg}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#133329]/20 bg-white px-4 py-2 text-xs font-medium text-[#133329] transition hover:border-[#b9975b]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Defaults
          </button>
          <button
            type="button"
            onClick={handleSaveCurrent}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#133329] px-5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#f6f1e9] shadow-sm transition hover:bg-[#1e4a3b] disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5 text-[#d4b475]" />
            {saving ? 'Publishing...' : 'Save & Publish Live'}
          </button>
        </div>
      </div>

      {/* ==================== TAB: THEME & LAYOUT ==================== */}
      {mode === 'theme' && (
        <div className="space-y-6">
          {/* Curated Theme Presets */}
          <div className="rounded-2xl border border-[#133329]/10 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#b9975b]">
              <Palette className="h-3.5 w-3.5" />
              One-Click Theme Presets
            </div>
            <h4 className="mt-1 font-serif text-xl font-semibold text-[#133329]">
              Choose Website Color Theme
            </h4>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {THEME_PRESETS.map((preset) => {
                const active = draft.theme.presetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      const next = { ...draft, theme: { ...preset.theme } };
                      applyLive(next, `Theme switched to "${preset.name}"!`);
                    }}
                    className={`rounded-2xl border p-4 text-left transition ${
                      active
                        ? 'border-[#133329] bg-[#f6f1e9] ring-2 ring-[#b9975b]'
                        : 'border-[#133329]/12 bg-white hover:border-[#b9975b]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      {[
                        preset.theme.primaryColor,
                        preset.theme.accentColor,
                        preset.theme.accentBrightColor,
                        preset.theme.surfaceColor,
                      ].map((clr, idx) => (
                        <span
                          key={idx}
                          className="h-5 w-5 rounded-full border border-black/15 shadow-xs"
                          style={{ backgroundColor: clr }}
                        />
                      ))}
                    </div>
                    <div className="mt-3 text-xs font-semibold text-[#133329]">
                      {preset.name}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#18221e]/65">
                      {preset.description}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Custom Color Pickers + Typography + Radius */}
            <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#133329]/10 pt-5 sm:grid-cols-4 lg:grid-cols-7">
              {(
                [
                  ['primaryColor', 'Primary'],
                  ['primaryHoverColor', 'Primary Hover'],
                  ['surfaceColor', 'Background'],
                  ['surfaceWarmColor', 'Warm Surface'],
                  ['accentColor', 'Accent Gold'],
                  ['accentBrightColor', 'Bright Highlight'],
                  ['inkColor', 'Body Text'],
                ] as const
              ).map(([field, label]) => (
                <label key={field} className="block text-[10px] font-semibold uppercase tracking-wider text-[#133329]/70">
                  {label}
                  <div className="mt-1.5 flex items-center gap-1.5 rounded-xl border border-[#133329]/15 bg-[#f6f1e9]/50 p-1.5">
                    <input
                      type="color"
                      value={draft.theme[field]}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          theme: {
                            ...draft.theme,
                            presetId: 'custom',
                            [field]: e.target.value,
                          },
                        })
                      }
                      className="h-7 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                    <span className="truncate font-mono text-[10px] text-[#133329]">
                      {draft.theme[field]}
                    </span>
                  </div>
                </label>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#133329]/10 pt-5 sm:grid-cols-2">
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#133329]/70">
                  Display Heading Font
                </label>
                <select
                  value={draft.theme.displayFont}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      theme: {
                        ...draft.theme,
                        displayFont: e.target.value as SiteCmsConfig['theme']['displayFont'],
                      },
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#133329]/15 bg-white px-3 py-2 text-xs text-[#133329]"
                >
                  <option value="Cormorant Garamond">Cormorant Garamond (Editorial Luxury)</option>
                  <option value="Playfair Display">Playfair Display (Classic Serif)</option>
                  <option value="DM Serif Display">DM Serif Display (Modern Bold)</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#133329]/70">
                  Card &amp; Container Corner Style
                </label>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  {(['sharp', 'rounded', 'soft'] as const).map((rad) => (
                    <button
                      key={rad}
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          theme: { ...draft.theme, cardRadius: rad },
                        })
                      }
                      className={`rounded-xl border px-3 py-2 text-xs font-medium capitalize transition ${
                        draft.theme.cardRadius === rad
                          ? 'border-[#133329] bg-[#133329] text-white'
                          : 'border-[#133329]/15 bg-white text-[#133329]'
                      }`}
                    >
                      {rad}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Section Visibility Toggles */}
          <div className="rounded-2xl border border-[#133329]/10 bg-white p-5 shadow-sm">
            <h4 className="font-serif text-xl font-semibold text-[#133329]">
              Show / Hide Website Sections
            </h4>
            <p className="mt-0.5 text-xs text-[#18221e]/65">
              Toggle any homepage section on or off, then click Save &amp; Publish Live.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {SECTION_LABELS.map(({ key, label }) => {
                const enabled = Boolean(draft.sections[key]);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        sections: { ...draft.sections, [key]: !enabled },
                      })
                    }
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                      enabled
                        ? 'border-[#133329]/20 bg-[#f6f1e9]/70 text-[#133329]'
                        : 'border-[#133329]/10 bg-gray-50 text-[#18221e]/50'
                    }`}
                  >
                    <span className="font-medium">{label}</span>
                    {enabled ? (
                      <Eye className="h-4 w-4 shrink-0 text-[#b9975b]" />
                    ) : (
                      <EyeOff className="h-4 w-4 shrink-0 text-gray-400" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#133329]/10 pt-4 text-xs">
              <label className="font-medium text-[#133329]">
                Categories Auto-Slide Speed (seconds):
              </label>
              <input
                type="range"
                min={14}
                max={80}
                value={draft.sections.categoriesSlideSpeedSec}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    sections: {
                      ...draft.sections,
                      categoriesSlideSpeedSec: Number(e.target.value) || 38,
                    },
                  })
                }
                className="accent-[#133329]"
              />
              <span className="font-mono font-semibold text-[#133329]">
                {draft.sections.categoriesSlideSpeedSec}s
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB: BRANDS & CATEGORIES ==================== */}
      {mode === 'brands' && (
        <div className="space-y-6">
          {/* Brands Manager */}
          <div className="rounded-2xl border border-[#133329]/10 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-serif text-xl font-semibold text-[#133329]">
                  Partner Brands Grid ({draft.brands.filter((b) => b.active).length} Active / {draft.brands.length} Total)
                </h4>
                <p className="text-xs text-[#18221e]/65">
                  Toggle visibility, edit specialty, paste a custom logo URL, or add new partner brands.
                </p>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newBrandName.trim()) return;
                const cleanName = newBrandName.trim();
                const newBrand: CmsBrandPartner = {
                  id: `brand-custom-${Date.now()}`,
                  name: cleanName,
                  specialty: newBrandSpecialty.trim() || newBrandCategory,
                  primaryCategory: newBrandCategory,
                  searchKeywords: [cleanName.toLowerCase(), newBrandCategory.toLowerCase()],
                  badgeStyle: 'hindware',
                  customLogoUrl: newBrandLogoUrl.trim() || undefined,
                  active: true,
                };
                const next = { ...draft, brands: [...draft.brands, newBrand] };
                setNewBrandName('');
                setNewBrandSpecialty('');
                setNewBrandLogoUrl('');
                applyLive(next, `Added brand "${cleanName}"!`);
              }}
              className="mt-4 grid grid-cols-1 gap-2.5 rounded-xl border border-[#133329]/10 bg-[#f6f1e9]/60 p-3 sm:grid-cols-5"
            >
              <input
                required
                type="text"
                placeholder="New Brand Name (e.g. Hettich)"
                value={newBrandName}
                onChange={(e) => setNewBrandName(e.target.value)}
                className="rounded-lg border border-[#133329]/15 bg-white px-3 py-2 text-xs"
              />
              <input
                type="text"
                placeholder="Specialty (e.g. Kitchen Hardware)"
                value={newBrandSpecialty}
                onChange={(e) => setNewBrandSpecialty(e.target.value)}
                className="rounded-lg border border-[#133329]/15 bg-white px-3 py-2 text-xs"
              />
              <select
                value={newBrandCategory}
                onChange={(e) => setNewBrandCategory(e.target.value as ProductCategory)}
                className="rounded-lg border border-[#133329]/15 bg-white px-3 py-2 text-xs"
              >
                {categoriesList.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="url"
                placeholder="Logo Image URL (optional)"
                value={newBrandLogoUrl}
                onChange={(e) => setNewBrandLogoUrl(e.target.value)}
                className="rounded-lg border border-[#133329]/15 bg-white px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#133329] px-3 py-2 text-xs font-semibold text-[#f6f1e9] hover:bg-[#1e4a3b]"
              >
                <Plus className="h-3.5 w-3.5 text-[#d4b475]" />
                Add Brand
              </button>
            </form>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {draft.brands.map((b, idx) => (
                <div
                  key={b.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border p-3 text-xs ${
                    b.active
                      ? 'border-[#133329]/15 bg-white'
                      : 'border-[#133329]/10 bg-gray-50 opacity-60'
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <input
                      type="text"
                      value={b.name}
                      onChange={(e) => {
                        const updated = [...draft.brands];
                        updated[idx] = { ...b, name: e.target.value };
                        setDraft({ ...draft, brands: updated });
                      }}
                      className="w-full truncate font-semibold text-[#133329] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={b.specialty}
                      onChange={(e) => {
                        const updated = [...draft.brands];
                        updated[idx] = { ...b, specialty: e.target.value };
                        setDraft({ ...draft, brands: updated });
                      }}
                      className="w-full truncate text-[11px] text-[#18221e]/65 focus:outline-none"
                    />
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        const updated = [...draft.brands];
                        updated[idx] = { ...b, active: !b.active };
                        setDraft({ ...draft, brands: updated });
                      }}
                      className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                        b.active
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {b.active ? 'Shown' : 'Hidden'}
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${b.name}`}
                      onClick={() =>
                        setDraft({
                          ...draft,
                          brands: draft.brands.filter((x) => x.id !== b.id),
                        })
                      }
                      className="rounded-full p-1 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Categories Manager */}
          <div className="rounded-2xl border border-[#133329]/10 bg-white p-5 shadow-sm">
            <h4 className="font-serif text-xl font-semibold text-[#133329]">
              Browse by Categories Carousel ({draft.categories.filter((c) => c.active).length} Active)
            </h4>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newCatLabel.trim()) return;
                const next = {
                  ...draft,
                  categories: [
                    ...draft.categories,
                    {
                      id: `cat-${Date.now()}`,
                      label: newCatLabel.trim(),
                      category: newCatTarget,
                      icon: newCatIcon,
                      active: true,
                    },
                  ],
                };
                setNewCatLabel('');
                applyLive(next, 'Added new category card!');
              }}
              className="mt-4 grid grid-cols-1 gap-2.5 rounded-xl border border-[#133329]/10 bg-[#f6f1e9]/60 p-3 sm:grid-cols-4"
            >
              <input
                required
                type="text"
                placeholder="Display Label (e.g. Wall Clocks)"
                value={newCatLabel}
                onChange={(e) => setNewCatLabel(e.target.value)}
                className="rounded-lg border border-[#133329]/15 bg-white px-3 py-2 text-xs"
              />
              <select
                value={newCatTarget}
                onChange={(e) => setNewCatTarget(e.target.value as ProductCategory)}
                className="rounded-lg border border-[#133329]/15 bg-white px-3 py-2 text-xs"
              >
                {categoriesList.map((c) => (
                  <option key={c} value={c}>
                    Maps to: {c}
                  </option>
                ))}
              </select>
              <select
                value={newCatIcon}
                onChange={(e) => setNewCatIcon(e.target.value as BrowseCategoryIconKey)}
                className="rounded-lg border border-[#133329]/15 bg-white px-3 py-2 text-xs"
              >
                {ICON_OPTIONS.map((ic) => (
                  <option key={ic} value={ic}>
                    Icon: {ic}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#133329] px-3 py-2 text-xs font-semibold text-[#f6f1e9]"
              >
                <Plus className="h-3.5 w-3.5 text-[#d4b475]" />
                Add Category
              </button>
            </form>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {draft.categories.map((cat, idx) => (
                <div
                  key={cat.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#133329]/12 bg-white p-3 text-xs"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <input
                      type="text"
                      value={cat.label}
                      onChange={(e) => {
                        const updated = [...draft.categories];
                        updated[idx] = { ...cat, label: e.target.value };
                        setDraft({ ...draft, categories: updated });
                      }}
                      className="w-full font-semibold text-[#133329] focus:outline-none"
                    />
                    <div className="text-[10px] text-[#b9975b]">
                      Filter: {cat.category} • Icon: {cat.icon}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const updated = [...draft.categories];
                      updated[idx] = { ...cat, active: !cat.active };
                      setDraft({ ...draft, categories: updated });
                    }}
                    className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                      cat.active
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {cat.active ? 'Shown' : 'Hidden'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB: SECTIONS & CONTENT ==================== */}
      {mode === 'content' && (
        <div className="space-y-6">
          {/* Brand Identity & Contact Info */}
          <div className="rounded-2xl border border-[#133329]/10 bg-white p-5 shadow-sm">
            <h4 className="font-serif text-xl font-semibold text-[#133329]">
              Showroom Identity, Contact &amp; Hero Copy
            </h4>
            <div className="mt-4 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
              <label className="space-y-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#133329]/65">
                  Showroom Name
                </span>
                <input
                  type="text"
                  value={draft.brandInfo.name}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      brandInfo: { ...draft.brandInfo, name: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-[#133329]/15 px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#133329]/65">
                  Navbar Subtitle
                </span>
                <input
                  type="text"
                  value={draft.brandInfo.subtitle}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      brandInfo: { ...draft.brandInfo, subtitle: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-[#133329]/15 px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#133329]/65">
                  Phone Number
                </span>
                <input
                  type="text"
                  value={draft.brandInfo.phone}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      brandInfo: { ...draft.brandInfo, phone: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-[#133329]/15 px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#133329]/65">
                  WhatsApp Number (with 91)
                </span>
                <input
                  type="text"
                  value={draft.brandInfo.whatsappNumber}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      brandInfo: { ...draft.brandInfo, whatsappNumber: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-[#133329]/15 px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#133329]/65">
                  Email Address
                </span>
                <input
                  type="email"
                  value={draft.brandInfo.email}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      brandInfo: { ...draft.brandInfo, email: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-[#133329]/15 px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#133329]/65">
                  Hero Heading
                </span>
                <input
                  type="text"
                  value={draft.brandInfo.heroHeading}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      brandInfo: { ...draft.brandInfo, heroHeading: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-[#133329]/15 px-3 py-2"
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#133329]/65">
                  Showroom Full Address
                </span>
                <input
                  type="text"
                  value={draft.brandInfo.address}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      brandInfo: { ...draft.brandInfo, address: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-[#133329]/15 px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#133329]/65">
                  Showroom Timings
                </span>
                <input
                  type="text"
                  value={draft.brandInfo.showroomTimings}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      brandInfo: { ...draft.brandInfo, showroomTimings: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-[#133329]/15 px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#133329]/65">
                  Drone Flyover Video URL (.mp4)
                </span>
                <input
                  type="text"
                  value={draft.brandInfo.droneVideoUrl}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      brandInfo: { ...draft.brandInfo, droneVideoUrl: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-[#133329]/15 px-3 py-2"
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#133329]/65">
                  Google Maps Destination / Coordinates
                </span>
                <input
                  type="text"
                  value={draft.brandInfo.googleMapsQuery}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      brandInfo: { ...draft.brandInfo, googleMapsQuery: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-[#133329]/15 px-3 py-2"
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#133329]/65">
                  Services Marquee Items (comma-separated)
                </span>
                <input
                  type="text"
                  value={draft.brandInfo.servicesRibbon.join(', ')}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      brandInfo: {
                        ...draft.brandInfo,
                        servicesRibbon: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      },
                    })
                  }
                  className="w-full rounded-xl border border-[#133329]/15 px-3 py-2"
                />
              </label>
            </div>
          </div>

          {/* What's New 5-Card Bento Editor */}
          <div className="rounded-2xl border border-[#133329]/10 bg-white p-5 shadow-sm">
            <h4 className="font-serif text-xl font-semibold text-[#133329]">
              What&apos;s New Bento Grid (5 Featured Looks)
            </h4>
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {draft.bentoItems.map((tile, idx) => (
                <div
                  key={tile.id}
                  className="space-y-2 rounded-xl border border-[#133329]/12 bg-[#f6f1e9]/45 p-3 text-xs"
                >
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={tile.tag}
                      placeholder="Tag"
                      onChange={(e) => {
                        const next = [...draft.bentoItems];
                        next[idx] = { ...tile, tag: e.target.value };
                        setDraft({ ...draft, bentoItems: next });
                      }}
                      className="rounded-lg border border-[#133329]/15 bg-white px-2.5 py-1.5"
                    />
                    <select
                      value={tile.category}
                      onChange={(e) => {
                        const next = [...draft.bentoItems];
                        next[idx] = {
                          ...tile,
                          category: e.target.value as ProductCategory,
                        };
                        setDraft({ ...draft, bentoItems: next });
                      }}
                      className="rounded-lg border border-[#133329]/15 bg-white px-2.5 py-1.5"
                    >
                      {categoriesList.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="text"
                    value={tile.title}
                    placeholder="Title"
                    onChange={(e) => {
                      const next = [...draft.bentoItems];
                      next[idx] = { ...tile, title: e.target.value };
                      setDraft({ ...draft, bentoItems: next });
                    }}
                    className="w-full rounded-lg border border-[#133329]/15 bg-white px-2.5 py-1.5 font-medium"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={tile.imageUrl}
                      placeholder="Image URL"
                      onChange={(e) => {
                        const next = [...draft.bentoItems];
                        next[idx] = { ...tile, imageUrl: e.target.value };
                        setDraft({ ...draft, bentoItems: next });
                      }}
                      className="rounded-lg border border-[#133329]/15 bg-white px-2.5 py-1.5"
                    />
                    <input
                      type="text"
                      value={tile.cta}
                      placeholder="CTA Text"
                      onChange={(e) => {
                        const next = [...draft.bentoItems];
                        next[idx] = { ...tile, cta: e.target.value };
                        setDraft({ ...draft, bentoItems: next });
                      }}
                      className="rounded-lg border border-[#133329]/15 bg-white px-2.5 py-1.5"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bouquet Deals & Video Reels Manager */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#133329]/10 bg-white p-5 shadow-sm">
              <h4 className="font-serif text-xl font-semibold text-[#133329]">
                Bouquet Deals ({draft.bouquets.length})
              </h4>
              <div className="mt-3 space-y-3">
                {draft.bouquets.map((pkg, idx) => (
                  <div
                    key={pkg.id}
                    className="space-y-2 rounded-xl border border-[#133329]/12 bg-[#f6f1e9]/45 p-3 text-xs"
                  >
                    <input
                      type="text"
                      value={pkg.title}
                      onChange={(e) => {
                        const next = [...draft.bouquets];
                        next[idx] = { ...pkg, title: e.target.value };
                        setDraft({ ...draft, bouquets: next });
                      }}
                      className="w-full rounded-lg border border-[#133329]/15 bg-white px-2.5 py-1.5 font-semibold"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={pkg.savings}
                        onChange={(e) => {
                          const next = [...draft.bouquets];
                          next[idx] = { ...pkg, savings: e.target.value };
                          setDraft({ ...draft, bouquets: next });
                        }}
                        className="rounded-lg border border-[#133329]/15 bg-white px-2.5 py-1.5"
                      />
                      <input
                        type="text"
                        value={pkg.imageUrl}
                        onChange={(e) => {
                          const next = [...draft.bouquets];
                          next[idx] = { ...pkg, imageUrl: e.target.value };
                          setDraft({ ...draft, bouquets: next });
                        }}
                        className="rounded-lg border border-[#133329]/15 bg-white px-2.5 py-1.5"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#133329]/10 bg-white p-5 shadow-sm">
              <h4 className="font-serif text-xl font-semibold text-[#133329]">
                Video Reels &amp; Showcase ({draft.videos.length})
              </h4>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newVidTitle.trim() || !newVidUrl.trim()) return;
                  const next = {
                    ...draft,
                    videos: [
                      {
                        id: `vid-cms-${Date.now()}`,
                        title: newVidTitle.trim(),
                        subtitle: 'Showroom video highlight',
                        aspect: newVidAspect,
                        durationLabel: 'Showroom Reel',
                        videoUrl: newVidUrl.trim(),
                        posterUrl: newVidPoster.trim() || '/photos/IMG_4869.webp',
                        categoryLabel: 'Showroom Tour',
                      },
                      ...draft.videos,
                    ],
                  };
                  setNewVidTitle('');
                  setNewVidUrl('');
                  applyLive(next, 'Added new video reel!');
                }}
                className="mt-3 space-y-2 rounded-xl border border-[#133329]/10 bg-[#f6f1e9]/60 p-3 text-xs"
              >
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    type="text"
                    placeholder="Video Title"
                    value={newVidTitle}
                    onChange={(e) => setNewVidTitle(e.target.value)}
                    className="rounded-lg border border-[#133329]/15 bg-white px-2.5 py-1.5"
                  />
                  <select
                    value={newVidAspect}
                    onChange={(e) => setNewVidAspect(e.target.value as '9:16' | '16:9')}
                    className="rounded-lg border border-[#133329]/15 bg-white px-2.5 py-1.5"
                  >
                    <option value="9:16">9:16 Reel</option>
                    <option value="16:9">16:9 Showcase</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    type="text"
                    placeholder="MP4 Video URL (e.g. /videos/...)"
                    value={newVidUrl}
                    onChange={(e) => setNewVidUrl(e.target.value)}
                    className="rounded-lg border border-[#133329]/15 bg-white px-2.5 py-1.5"
                  />
                  <input
                    type="text"
                    placeholder="Poster Image URL"
                    value={newVidPoster}
                    onChange={(e) => setNewVidPoster(e.target.value)}
                    className="rounded-lg border border-[#133329]/15 bg-white px-2.5 py-1.5"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-lg bg-[#133329] px-3 py-1.5 text-xs font-semibold text-[#f6f1e9]"
                >
                  <Plus className="h-3.5 w-3.5 text-[#d4b475]" />
                  Add Video Reel
                </button>
              </form>

              <div className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1 text-xs">
                {draft.videos.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#133329]/10 bg-white p-2.5"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-[#133329]">
                        {v.title}
                      </div>
                      <div className="truncate text-[10px] text-[#18221e]/55">
                        {v.aspect} • {v.videoUrl}
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label={`Remove ${v.title}`}
                      onClick={() =>
                        setDraft({
                          ...draft,
                          videos: draft.videos.filter((x) => x.id !== v.id),
                        })
                      }
                      className="rounded-full p-1 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* FAQs Editor */}
          <div className="rounded-2xl border border-[#133329]/10 bg-white p-5 shadow-sm">
            <h4 className="font-serif text-xl font-semibold text-[#133329]">
              Pune Showroom FAQs ({draft.faqs.length})
            </h4>
            <div className="mt-3 space-y-3">
              {draft.faqs.map((faq, idx) => (
                <div
                  key={faq.id}
                  className="space-y-2 rounded-xl border border-[#133329]/12 bg-[#f6f1e9]/45 p-3 text-xs"
                >
                  <input
                    type="text"
                    value={faq.q}
                    onChange={(e) => {
                      const next = [...draft.faqs];
                      next[idx] = { ...faq, q: e.target.value };
                      setDraft({ ...draft, faqs: next });
                    }}
                    className="w-full rounded-lg border border-[#133329]/15 bg-white px-2.5 py-1.5 font-semibold"
                  />
                  <textarea
                    rows={2}
                    value={faq.a}
                    onChange={(e) => {
                      const next = [...draft.faqs];
                      next[idx] = { ...faq, a: e.target.value };
                      setDraft({ ...draft, faqs: next });
                    }}
                    className="w-full rounded-lg border border-[#133329]/15 bg-white px-2.5 py-1.5"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
