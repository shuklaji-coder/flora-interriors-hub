import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, GitCompareArrows, ShoppingBag, Trash2, X } from 'lucide-react';
import { showroomConfig } from '../../config/showroomConfig';
import { useShowroomStore } from '../../store/useShowroomStore';
import { ProductThumbnail } from './ProductThumbnail';

export function CompareModal() {
  const isCompareOpen = useShowroomStore((s) => s.isCompareOpen);
  const setCompareOpen = useShowroomStore((s) => s.setCompareOpen);
  const compareIds = useShowroomStore((s) => s.compareIds);
  const toggleCompare = useShowroomStore((s) => s.toggleCompare);
  const clearCompare = useShowroomStore((s) => s.clearCompare);
  const products = useShowroomStore((s) => s.products);
  const addToCart = useShowroomStore((s) => s.addToCart);
  const setSelectedProduct = useShowroomStore((s) => s.setSelectedProduct);

  const compareProducts = products.filter((p) => compareIds.includes(p.id));

  return (
    <AnimatePresence>
      {isCompareOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCompareOpen(false)}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-3 z-50 mx-auto flex max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#133329]/15 bg-[#f6f1e9] shadow-2xl sm:inset-6 sm:rounded-3xl"
          >
            <header className="flex items-center justify-between border-b border-[#133329]/12 bg-white/90 px-5 py-4 sm:px-8">
              <div>
                <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#b9975b]">
                  <GitCompareArrows className="h-3.5 w-3.5" />
                  Side-by-Side Specification Matrix
                </div>
                <h2 className="mt-0.5 font-serif text-2xl font-semibold text-[#133329] sm:text-3xl">
                  Compare Products ({compareProducts.length}/4)
                </h2>
              </div>
              <div className="flex items-center gap-2">
                {compareProducts.length > 0 && (
                  <button
                    type="button"
                    onClick={clearCompare}
                    className="rounded-full border border-[#133329]/20 bg-white px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#133329] transition hover:border-[#b9975b]"
                  >
                    Clear All
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Close compare modal"
                  onClick={() => setCompareOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#133329]/15 bg-white text-[#133329] transition hover:bg-[#133329] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </header>

            <div className="flex-1 overflow-auto p-4 sm:p-8">
              {compareProducts.length === 0 ? (
                <div className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#133329]/20 bg-white/75 p-8 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#133329]/8 text-[#b9975b]">
                    <GitCompareArrows className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 font-serif text-2xl font-semibold text-[#133329]">
                    No Products Selected to Compare
                  </h3>
                  <p className="mt-2 max-w-md text-xs leading-relaxed text-[#18221e]/70 sm:text-sm">
                    Tap the compare icon on up to 4 products across our showroom catalogue to compare dimensions, materials, supply units, stock, and pricing side-by-side.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCompareOpen(false);
                      document
                        .getElementById('catalogue-index')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#133329] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#f6f1e9] transition hover:bg-[#1e4a3b]"
                  >
                    Browse Catalogue
                    <ArrowRight className="h-3.5 w-3.5 text-[#d4b475]" />
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-[#133329]/12 bg-white shadow-sm">
                  <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#133329]/12 bg-[#f6f1e9]/60">
                        <th className="w-40 p-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9b7a3d]">
                          Specification
                        </th>
                        {compareProducts.map((product) => (
                          <th key={product.id} className="min-w-[200px] p-4 align-top">
                            <div className="relative">
                              <button
                                type="button"
                                aria-label={`Remove ${product.name}`}
                                onClick={() => toggleCompare(product.id)}
                                className="absolute right-1 top-1 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#133329]/70 shadow-sm transition hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                              <ProductThumbnail
                                productId={product.id}
                                zoneId={product.zoneId}
                                inspectPreset={product.inspectPreset}
                                imageUrl={product.imageUrl}
                                alt={product.name}
                                categoryLabel={product.category}
                                onClick={() => {
                                  setCompareOpen(false);
                                  setSelectedProduct(product);
                                }}
                                className="h-36 w-full rounded-xl"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  setCompareOpen(false);
                                  setSelectedProduct(product);
                                }}
                                className="mt-2.5 block text-left font-serif text-base font-semibold leading-snug text-[#133329] hover:text-[#b9975b]"
                              >
                                {product.name}
                              </button>
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#133329]/10">
                      <tr>
                        <td className="bg-[#f6f1e9]/35 p-4 font-semibold uppercase tracking-wider text-[#133329]/70">
                          Price
                        </td>
                        {compareProducts.map((p) => (
                          <td
                            key={p.id}
                            className="p-4 font-serif text-lg font-semibold text-[#133329]"
                          >
                            {p.priceDisplay}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="bg-[#f6f1e9]/35 p-4 font-semibold uppercase tracking-wider text-[#133329]/70">
                          Category
                        </td>
                        {compareProducts.map((p) => (
                          <td key={p.id} className="p-4 text-[#18221e]/85">
                            {p.category}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="bg-[#f6f1e9]/35 p-4 font-semibold uppercase tracking-wider text-[#133329]/70">
                          SKU
                        </td>
                        {compareProducts.map((p) => (
                          <td key={p.id} className="p-4 font-mono text-[11px] text-[#18221e]/75">
                            {p.sku}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="bg-[#f6f1e9]/35 p-4 font-semibold uppercase tracking-wider text-[#133329]/70">
                          Material
                        </td>
                        {compareProducts.map((p) => (
                          <td key={p.id} className="p-4 text-[#18221e]/85">
                            {p.material}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="bg-[#f6f1e9]/35 p-4 font-semibold uppercase tracking-wider text-[#133329]/70">
                          Dimensions
                        </td>
                        {compareProducts.map((p) => (
                          <td key={p.id} className="p-4 text-[#18221e]/85">
                            {p.dimensions}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="bg-[#f6f1e9]/35 p-4 font-semibold uppercase tracking-wider text-[#133329]/70">
                          Supply Unit
                        </td>
                        {compareProducts.map((p) => (
                          <td key={p.id} className="p-4 text-[#18221e]/85">
                            {p.supplyUnit || 'Per Piece'}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="bg-[#f6f1e9]/35 p-4 font-semibold uppercase tracking-wider text-[#133329]/70">
                          Showroom Zone
                        </td>
                        {compareProducts.map((p) => {
                          const zone = showroomConfig.zones.find((z) => z.id === p.zoneId);
                          return (
                            <td key={p.id} className="p-4 text-[#18221e]/85">
                              {zone ? `${zone.indexLabel}. ${zone.title}` : p.zoneId}
                            </td>
                          );
                        })}
                      </tr>
                      <tr>
                        <td className="bg-[#f6f1e9]/35 p-4 font-semibold uppercase tracking-wider text-[#133329]/70">
                          Availability
                        </td>
                        {compareProducts.map((p) => (
                          <td key={p.id} className="p-4">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                                p.stock > 5
                                  ? 'bg-[#133329]/10 text-[#133329]'
                                  : 'bg-[#b9975b]/20 text-[#9b7a3d]'
                              }`}
                            >
                              {p.stock > 0 ? `In Stock (${p.stock})` : 'Made to Order'}
                            </span>
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="bg-[#f6f1e9]/35 p-4" />
                        {compareProducts.map((p) => (
                          <td key={p.id} className="p-4">
                            <button
                              type="button"
                              onClick={() => addToCart(p)}
                              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#133329] px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#f6f1e9] transition hover:bg-[#1e4a3b]"
                            >
                              <ShoppingBag className="h-3.5 w-3.5 text-[#d4b475]" />
                              Add to Bag
                            </button>
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
