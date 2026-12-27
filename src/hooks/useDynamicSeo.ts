import { useEffect } from 'react';
import { showroomConfig, type ProductItem } from '../config/showroomConfig';
import { useShowroomStore } from '../store/useShowroomStore';

const SITE_URL = 'https://florainteriorshub.com';
const DEFAULT_TITLE =
  'FLORA INTERIORS HUB — Architectural Showroom, Modular Kitchens, Lights & Interior Supply in Pune';
const DEFAULT_DESCRIPTION =
  'Visit FLORA INTERIORS HUB in Pune (Solapur Road, near Loni Kalbhor) for modular kitchens, fancy lights & chandeliers, sanitaryware, bath fittings, fancy hardware, mattresses, curtains, pillows, veneers, laminates & IS:710 plywood.';

const toAbsoluteUrl = (pathOrUrl?: string): string => {
  if (!pathOrUrl) return `${SITE_URL}/og-preview.jpg`;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${SITE_URL}${pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`}`;
};

const upsertMetaTag = (attrName: 'name' | 'property', attrValue: string, content: string) => {
  if (typeof document === 'undefined') return;
  let el = document.querySelector<HTMLMetaElement>(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

/**
 * Synchronizes document title, OpenGraph/Twitter meta tags, and live Product/ItemList
 * JSON-LD structured data based on active catalogue category and product view.
 */
export function useDynamicSeo() {
  const products = useShowroomStore((s) => s.products);
  const reviews = useShowroomStore((s) => s.reviews);
  const selectedProduct = useShowroomStore((s) => s.selectedProduct);
  const catalogueCategory = useShowroomStore((s) => s.catalogueCategory);

  useEffect(() => {
    let nextTitle = DEFAULT_TITLE;
    let nextDesc = DEFAULT_DESCRIPTION;

    if (selectedProduct) {
      nextTitle = `${selectedProduct.name} (${selectedProduct.priceDisplay}) | FLORA INTERIORS HUB Pune`;
      nextDesc = `${selectedProduct.name} — ${selectedProduct.material}. ${selectedProduct.description} Available at FLORA INTERIORS HUB, Solapur Road, Pune.`;
    } else if (catalogueCategory !== 'All') {
      nextTitle = `${catalogueCategory} Collection | FLORA INTERIORS HUB — Architectural Showroom Pune`;
      nextDesc = `Explore curated ${catalogueCategory} at FLORA INTERIORS HUB, Solapur Road near Loni Kalbhor, Pune. Request BOQ pricing or order online with local delivery.`;
    }

    document.title = nextTitle;
    upsertMetaTag('name', 'description', nextDesc);
    upsertMetaTag('property', 'og:title', nextTitle);
    upsertMetaTag('property', 'og:description', nextDesc);
    upsertMetaTag('name', 'twitter:title', nextTitle);
    upsertMetaTag('name', 'twitter:description', nextDesc);
  }, [selectedProduct, catalogueCategory]);

  useEffect(() => {
    if (typeof document === 'undefined') return;

    const buildProductSchema = (product: ProductItem) => {
      const prodReviews = reviews.filter((r) => r.productId === product.id);
      const base: Record<string, unknown> = {
        '@type': 'Product',
        name: product.name,
        sku: product.sku,
        category: product.category,
        material: product.material,
        description: product.description,
        image: toAbsoluteUrl(product.imageUrl),
        brand: {
          '@type': 'Brand',
          name: showroomConfig.brand.name,
        },
        offers: {
          '@type': 'Offer',
          url: `${SITE_URL}/`,
          priceCurrency: 'INR',
          price: Number(product.pricePlaceholderValue) || 0,
          availability:
            product.stock > 0
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
          seller: {
            '@type': 'Organization',
            name: showroomConfig.brand.name,
          },
        },
      };

      if (prodReviews.length > 0) {
        const avg =
          prodReviews.reduce((acc, r) => acc + (Number(r.rating) || 5), 0) /
          prodReviews.length;
        base.aggregateRating = {
          '@type': 'AggregateRating',
          ratingValue: Number(avg.toFixed(1)),
          reviewCount: prodReviews.length,
        };
      }
      return base;
    };

    const graph: Array<Record<string, unknown>> = [
      {
        '@type': 'ItemList',
        name: 'FLORA INTERIORS HUB Architectural Supply Catalogue',
        numberOfItems: products.length,
        itemListElement: products.slice(0, 30).map((product, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item: buildProductSchema(product),
        })),
      },
    ];

    if (selectedProduct) {
      graph.unshift(buildProductSchema(selectedProduct));
    }

    const scriptId = 'flora-dynamic-catalog-schema';
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    });
  }, [products, reviews, selectedProduct]);
}
