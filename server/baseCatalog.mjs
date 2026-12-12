import { readFileSync } from 'node:fs';

let cachedCatalogMap = null;

function loadBaseCatalogMap() {
  if (cachedCatalogMap) return cachedCatalogMap;
  const raw = readFileSync(
    new URL('../src/config/baseProducts.json', import.meta.url),
    'utf8'
  );
  const items = JSON.parse(raw);
  cachedCatalogMap = new Map(
    items.filter((item) => item?.id).map((item) => [item.id, item])
  );
  return cachedCatalogMap;
}

export function getBaseCatalogProduct(productId) {
  return loadBaseCatalogMap().get(productId) || null;
}
