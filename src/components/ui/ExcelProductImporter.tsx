import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Upload,
  X,
} from 'lucide-react';
import {
  type ProductCategory,
  type ProductItem,
  type ZoneId,
} from '../../config/showroomConfig';
import { useShowroomStore } from '../../store/useShowroomStore';

interface ExcelProductImporterProps {
  categoriesList: ProductCategory[];
  onClose: () => void;
}

interface ParsedPreviewRow {
  rowIndex: number;
  selected: boolean;
  isUpdate: boolean;
  error?: string;
  product: ProductItem;
}

const VALID_ZONES: ZoneId[] = [
  'reception',
  'living',
  'dining',
  'kitchen',
  'decor',
  'balcony',
];

function inferZoneForCategory(cat: ProductCategory): ZoneId {
  switch (cat) {
    case 'Modular Kitchen':
    case 'Kitchen Essentials':
    case 'Plywood':
    case 'Laminate':
    case 'Veneer':
    case 'Fancy Hardware':
      return 'kitchen';
    case 'Sanitaryware':
    case 'Bath Fittings':
    case 'Seating':
      return 'living';
    case 'Fancy Lights':
    case 'Lighting':
    case 'Dining':
      return 'dining';
    case 'Curtains':
    case 'Mattress':
    case 'Pillows':
    case 'Textiles & Rugs':
    case 'Botanicals':
      return 'balcony';
    case 'Surface Finishes':
    case 'Architectural Fixtures':
      return 'reception';
    default:
      return 'decor';
  }
}

function normalizeHeader(h: string): string {
  return h.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function readCell(row: Record<string, unknown>, aliases: string[]): string {
  const entries = Object.entries(row);
  for (const alias of aliases) {
    const target = normalizeHeader(alias);
    for (const [k, v] of entries) {
      if (normalizeHeader(k) === target && v !== undefined && v !== null) {
        const str = String(v).trim();
        if (str !== '') return str;
      }
    }
  }
  return '';
}

function parseBoolCell(val: string, fallback = false): boolean {
  if (!val) return fallback;
  const v = val.trim().toLowerCase();
  return v === 'yes' || v === 'true' || v === '1' || v === 'y';
}

function matchCategory(raw: string, validList: ProductCategory[]): ProductCategory {
  const clean = raw.trim().toLowerCase();
  if (!clean) return 'Decor & Art';
  const exact = validList.find((c) => c.toLowerCase() === clean);
  if (exact) return exact;
  const partial = validList.find(
    (c) => c.toLowerCase().includes(clean) || clean.includes(c.toLowerCase())
  );
  if (partial) return partial;
  if (clean.includes('light') || clean.includes('chandelier') || clean.includes('lamp')) {
    return 'Fancy Lights';
  }
  if (clean.includes('bath') || clean.includes('faucet') || clean.includes('shower') || clean.includes('heater')) {
    return 'Bath Fittings';
  }
  if (clean.includes('sanitary') || clean.includes('basin') || clean.includes('closet') || clean.includes('wc')) {
    return 'Sanitaryware';
  }
  if (clean.includes('kitchen') || clean.includes('sink')) return 'Modular Kitchen';
  if (clean.includes('hardware') || clean.includes('handle') || clean.includes('hinge')) {
    return 'Fancy Hardware';
  }
  if (clean.includes('ply')) return 'Plywood';
  if (clean.includes('laminate')) return 'Laminate';
  if (clean.includes('veneer')) return 'Veneer';
  if (clean.includes('curtain') || clean.includes('drape')) return 'Curtains';
  if (clean.includes('mattress')) return 'Mattress';
  if (clean.includes('pillow') || clean.includes('cushion')) return 'Pillows';
  if (clean.includes('wallpaper') || clean.includes('paint')) return 'Surface Finishes';
  return 'Decor & Art';
}

function matchZone(raw: string, category: ProductCategory): ZoneId {
  const clean = raw.trim().toLowerCase();
  if (!clean) return inferZoneForCategory(category);
  const direct = VALID_ZONES.find((z) => z === clean || clean.includes(z));
  if (direct) return direct;
  return inferZoneForCategory(category);
}

export function ExcelProductImporter({
  categoriesList,
  onClose,
}: ExcelProductImporterProps) {
  const existingProducts = useShowroomStore((s) => s.products);
  const siteCmsBrands = useShowroomStore((s) => s.siteCms.brands);
  const bulkUpsertProducts = useShowroomStore((s) => s.bulkUpsertProducts);

  const [fileName, setFileName] = useState<string | null>(null);
  const [rows, setRows] = useState<ParsedPreviewRow[]>([]);
  const [parseError, setParseError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [savedCount, setSavedCount] = useState<number | null>(null);

  const existingBySku = useMemo(() => {
    const map = new Map<string, ProductItem>();
    for (const p of existingProducts) {
      if (p.sku) map.set(p.sku.trim().toLowerCase(), p);
      map.set(p.id.trim().toLowerCase(), p);
    }
    return map;
  }, [existingProducts]);

  const handleDownloadTemplate = async () => {
    const XLSX = await import('xlsx');
    const sampleRows = [
      {
        SKU: 'FH-JQR-101',
        Name: 'Jaquar Maze Thermostatic Rain Shower',
        Brand: 'Jaquar',
        Category: 'Bath Fittings',
        'Showroom Zone': 'living',
        Price: 18500,
        'Price Display': '₹18,500',
        Stock: 12,
        Material: 'Chrome Plated Brass',
        Dimensions: '400 mm × 400 mm Ceiling Plate',
        'Supply Unit': 'Per Set',
        Description: 'Overhead rain shower with thermostatic diverter. Photo can be added later in Admin.',
        Featured: 'Yes',
        'Best Seller': 'Yes',
      },
      {
        SKU: 'FH-SLK-204',
        Name: 'Sleek Fluted Sage Modular Kitchen',
        Brand: 'Sleek by Asian Paints',
        Category: 'Modular Kitchen',
        'Showroom Zone': 'kitchen',
        Price: 145000,
        'Price Display': '₹1,45,000',
        Stock: 4,
        Material: 'IS:710 Marine Ply & Acrylic Matte',
        Dimensions: '10 ft × 8 ft L-Shape Custom',
        'Supply Unit': 'Per Unit',
        Description: 'Soft-close tandem drawers with tall pantry unit.',
        Featured: 'Yes',
        'Best Seller': 'No',
      },
      {
        SKU: 'FH-HFL-308',
        Name: 'Häfele PVD Brushed Gold Wardrobe Handle',
        Brand: 'HÄFELE',
        Category: 'Fancy Hardware',
        'Showroom Zone': 'kitchen',
        Price: 1450,
        'Price Display': '₹1,450',
        Stock: 45,
        Material: 'PVD Brushed Brass Zinc Alloy',
        Dimensions: '320 mm Center-to-Center',
        'Supply Unit': 'Per Piece',
        Description: 'Architectural wardrobe pull handle in satin gold finish.',
        Featured: 'No',
        'Best Seller': 'Yes',
      },
    ];

    const referenceRows = categoriesList.map((cat, idx) => ({
      'Valid Categories': cat,
      'Valid Showroom Zones': VALID_ZONES[idx] || '',
      'Configured Brands': siteCmsBrands[idx]?.name || '',
    }));

    const wb = XLSX.utils.book_new();
    const wsProducts = XLSX.utils.json_to_sheet(sampleRows);
    const wsRef = XLSX.utils.json_to_sheet(referenceRows);
    XLSX.utils.book_append_sheet(wb, wsProducts, 'Products');
    XLSX.utils.book_append_sheet(wb, wsRef, 'Valid Options');
    XLSX.writeFile(wb, 'Flora_Interiors_Products_Template.xlsx');
  };

  const handleExportCurrentCatalog = async () => {
    const XLSX = await import('xlsx');
    const exportRows = existingProducts.map((p) => ({
      SKU: p.sku,
      Name: p.name,
      Brand: p.brand || '',
      Category: p.category,
      'Showroom Zone': p.zoneId,
      Price: p.pricePlaceholderValue || 0,
      'Price Display': p.priceDisplay,
      Stock: p.stock,
      Material: p.material,
      Dimensions: p.dimensions,
      'Supply Unit': p.supplyUnit || 'Per Piece',
      Description: p.description,
      Featured: p.featured ? 'Yes' : 'No',
      'Best Seller': p.bestSeller ? 'Yes' : 'No',
    }));

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(exportRows);
    XLSX.utils.book_append_sheet(wb, ws, 'Products');
    XLSX.writeFile(wb, 'Flora_Interiors_Current_Catalog.xlsx');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParseError(null);
    setSavedCount(null);
    setFileName(file.name);

    try {
      const XLSX = await import('xlsx');
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      if (!firstSheetName) {
        setParseError('Excel file has no sheets.');
        return;
      }
      const sheet = workbook.Sheets[firstSheetName];
      const rawJson = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
        defval: '',
      });

      if (rawJson.length === 0) {
        setParseError('No rows found in the first sheet of this Excel/CSV file.');
        return;
      }

      const parsed: ParsedPreviewRow[] = rawJson.map((raw, idx) => {
        const name = readCell(raw, ['Name', 'Product Name', 'Title', 'Item Name']);
        const rawSku = readCell(raw, ['SKU', 'Product Code', 'Item Code', 'Code']);
        const brand = readCell(raw, ['Brand', 'Partner Brand', 'Brand Name']);
        const rawCat = readCell(raw, ['Category', 'Department', 'Section']);
        const rawZone = readCell(raw, ['Showroom Zone', 'Zone', 'ZoneId']);
        const rawPrice = readCell(raw, ['Price', 'MRP', 'Rate', 'Amount']);
        const rawPriceDisplay = readCell(raw, ['Price Display', 'Display Price', 'Price Label']);
        const rawStock = readCell(raw, ['Stock', 'Qty', 'Quantity']);
        const material = readCell(raw, ['Material', 'Finish', 'Material & Finish']);
        const dimensions = readCell(raw, ['Dimensions', 'Size', 'Spec']);
        const supplyUnit = readCell(raw, ['Supply Unit', 'Unit', 'Per']);
        const description = readCell(raw, ['Description', 'Details', 'Notes']);
        const rawFeatured = readCell(raw, ['Featured', 'Is Featured']);
        const rawBestSeller = readCell(raw, ['Best Seller', 'BestSeller', 'Top Selling']);

        const category = matchCategory(rawCat, categoriesList);
        const zoneId = matchZone(rawZone, category);

        const numericPrice = Math.max(
          0,
          Number(rawPrice.replace(/[₹,\s]/g, '')) || 0
        );
        const priceDisplay =
          rawPriceDisplay ||
          (numericPrice > 0
            ? `₹${numericPrice.toLocaleString('en-IN')}`
            : 'Price on Request');

        const stock = rawStock
          ? Math.max(0, Math.floor(Number(rawStock.replace(/[^\d.-]/g, '')) || 0))
          : 10;

        const cleanSku =
          rawSku ||
          `FH-XLS-${(idx + 1).toString().padStart(3, '0')}-${Date.now()
            .toString()
            .slice(-3)}`;

        const existingMatch =
          existingBySku.get(cleanSku.toLowerCase()) || undefined;

        const id =
          existingMatch?.id ||
          `${(name || 'item')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')}-${cleanSku
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '')}`;

        const product: ProductItem = {
          id,
          sku: cleanSku,
          name: name || 'Untitled Row',
          brand: brand || existingMatch?.brand || undefined,
          category,
          zoneId,
          dimensions: dimensions || existingMatch?.dimensions || 'Standard Showroom Spec',
          material: material || existingMatch?.material || 'Showroom Finish',
          pricePlaceholderValue: numericPrice,
          priceDisplay,
          stock,
          featured: parseBoolCell(rawFeatured, existingMatch?.featured ?? true),
          bestSeller: parseBoolCell(rawBestSeller, existingMatch?.bestSeller ?? false),
          description:
            description ||
            existingMatch?.description ||
            'Curated showroom product from FLORA INTERIORS HUB.',
          hotspotPosition: existingMatch?.hotspotPosition || [0, 1.2, 6],
          modelId: existingMatch?.modelId || 'modern_coffee_table_01',
          // Keep existing photo if updating an SKU; otherwise leave blank so Admin can upload photo later
          imageUrl: existingMatch?.imageUrl || undefined,
          videoUrl: existingMatch?.videoUrl || undefined,
          inspectPreset: existingMatch?.inspectPreset,
          supplyUnit: supplyUnit || existingMatch?.supplyUnit || 'Per Piece',
          attributionSource: 'Excel Bulk Import',
        };

        const error = !name ? 'Missing Product Name' : undefined;

        return {
          rowIndex: idx + 2,
          selected: !error,
          isUpdate: Boolean(existingMatch),
          error,
          product,
        };
      });

      setRows(parsed);
    } catch (err) {
      setParseError(
        err instanceof Error ? err.message : 'Could not parse Excel / CSV file.'
      );
    }
  };

  const validSelected = useMemo(
    () => rows.filter((r) => r.selected && !r.error),
    [rows]
  );

  const handleConfirmImport = async () => {
    if (validSelected.length === 0) return;
    setIsSaving(true);
    setParseError(null);
    try {
      await bulkUpsertProducts(validSelected.map((r) => r.product));
      setSavedCount(validSelected.length);
    } catch (err) {
      setParseError(
        err instanceof Error
          ? err.message
          : 'Failed to save Excel rows to Firestore.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm sm:p-6"
    >
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.98 }}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#133329]/15 bg-[#f6f1e9] shadow-2xl sm:rounded-3xl"
      >
        <header className="flex items-center justify-between border-b border-[#133329]/12 bg-[#133329] px-5 py-4 text-white sm:px-7">
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d4b475]">
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Bulk Catalog Importer (No Photos Required)
            </div>
            <h3 className="mt-0.5 font-serif text-xl font-medium sm:text-2xl">
              Import Products from Excel / CSV
            </h3>
          </div>
          <button
            type="button"
            aria-label="Close Excel importer"
            onClick={onClose}
            className="rounded-full p-1.5 text-white/80 hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-7">
          {/* Step 1 & 2 Controls */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-[#133329]/12 bg-white p-4 shadow-sm">
              <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#b9975b]">
                Step 1 • Prepare Sheet
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#18221e]/75">
                Download our ready Excel template (<strong>.xlsx</strong>) or export your current catalog. Photos are <strong>not needed</strong> in Excel — you can upload photos later via <em>Edit</em>.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleDownloadTemplate}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#133329] px-4 py-2 text-[11px] font-semibold text-[#f6f1e9] transition hover:bg-[#1e4a3b]"
                >
                  <Download className="h-3.5 w-3.5 text-[#d4b475]" />
                  Download Template (.xlsx)
                </button>
                <button
                  type="button"
                  onClick={handleExportCurrentCatalog}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#133329]/20 bg-white px-4 py-2 text-[11px] font-semibold text-[#133329] transition hover:border-[#b9975b]"
                >
                  <Download className="h-3.5 w-3.5 text-[#b9975b]" />
                  Export Existing ({existingProducts.length})
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-dashed border-[#133329]/25 bg-white p-4 shadow-sm">
              <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#b9975b]">
                Step 2 • Upload Excel / CSV
              </div>
              <p className="mt-1 text-xs text-[#18221e]/75">
                Supports <code>.xlsx</code>, <code>.xls</code>, and <code>.csv</code>. Only <strong>Name</strong> is mandatory; SKU, Brand, Category, Price, Stock, Material, Dimensions &amp; Description auto-map.
              </p>
              <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#d4b475] px-5 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#133329] shadow-sm transition hover:bg-[#e1c489]">
                <Upload className="h-3.5 w-3.5" />
                {fileName ? `Selected: ${fileName}` : 'Choose Excel / CSV File'}
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {parseError && (
            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{parseError}</span>
            </div>
          )}

          {savedCount !== null && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                <span>
                  Successfully imported {savedCount} product(s) to Catalog &amp; Firestore! You can add photos anytime by clicking Edit on any product.
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-emerald-800 px-4 py-1.5 text-[11px] font-semibold text-white"
              >
                Done
              </button>
            </div>
          )}

          {/* Step 3: Preview Table */}
          {rows.length > 0 && (
            <div className="overflow-hidden rounded-2xl border border-[#133329]/12 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#133329]/10 bg-[#f6f1e9]/60 px-4 py-3 text-xs">
                <span className="font-semibold text-[#133329]">
                  Preview ({rows.length} rows parsed • {validSelected.length} ready to import)
                </span>
                <span className="text-[11px] text-[#18221e]/65">
                  Existing SKUs will update details while keeping existing photos intact.
                </span>
              </div>
              <div className="max-h-72 overflow-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="sticky top-0 bg-white shadow-xs">
                    <tr className="border-b border-[#133329]/10 text-[10px] uppercase tracking-wider text-[#133329]/65">
                      <th className="p-3">Import</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">SKU</th>
                      <th className="p-3">Product Name</th>
                      <th className="p-3">Brand</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">Price</th>
                      <th className="p-3">Stock</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#133329]/10">
                    {rows.map((r, idx) => (
                      <tr
                        key={`${r.rowIndex}-${r.product.sku}`}
                        className={r.error ? 'bg-red-50/60' : undefined}
                      >
                        <td className="p-3">
                          <input
                            type="checkbox"
                            disabled={Boolean(r.error)}
                            checked={r.selected}
                            onChange={(e) => {
                              const next = [...rows];
                              next[idx] = { ...r, selected: e.target.checked };
                              setRows(next);
                            }}
                            className="accent-[#133329]"
                          />
                        </td>
                        <td className="p-3">
                          {r.error ? (
                            <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                              {r.error}
                            </span>
                          ) : r.isUpdate ? (
                            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                              Update SKU
                            </span>
                          ) : (
                            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                              New (No Photo)
                            </span>
                          )}
                        </td>
                        <td className="p-3 font-mono text-[11px]">{r.product.sku}</td>
                        <td className="p-3 font-medium text-[#133329]">{r.product.name}</td>
                        <td className="p-3 text-[#18221e]/75">
                          {r.product.brand || '—'}
                        </td>
                        <td className="p-3">{r.product.category}</td>
                        <td className="p-3 font-semibold">{r.product.priceDisplay}</td>
                        <td className="p-3">{r.product.stock}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#133329]/10 bg-white px-5 py-4 sm:px-7">
          <span className="text-[11px] text-[#18221e]/60">
            Tip: After importing, click <strong>Edit</strong> on any product card to upload its showroom photo anytime.
          </span>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[#133329]/20 px-4 py-2 text-xs font-medium text-[#133329]"
            >
              Close
            </button>
            <button
              type="button"
              disabled={isSaving || validSelected.length === 0}
              onClick={handleConfirmImport}
              className="inline-flex items-center gap-2 rounded-full bg-[#133329] px-6 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#f6f1e9] shadow-sm transition hover:bg-[#1e4a3b] disabled:opacity-50"
            >
              <Upload className="h-3.5 w-3.5 text-[#d4b475]" />
              {isSaving
                ? 'Importing...'
                : `Import ${validSelected.length} Product(s)`}
            </button>
          </div>
        </footer>
      </motion.div>
    </motion.div>
  );
}
