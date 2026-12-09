/**
 * Shared brand pricing helpers.
 *
 * Computes the "starting from" price for every brand card by combining:
 *  1. Catalog prices  — the cheapest product price in `allProducts` for the brand.
 *  2. Gallery prices  — prices parsed from the brand gallery image file names
 *     (e.g. "Hawas Elixir 100ml 2100 (1).png" -> 2100), same logic the
 *     BrandProductGallery uses to price its products.
 *
 * A brand can also declare a manual `startingPrice` override in BRAND_LOGOS,
 * which always wins when present.
 */
import { allProducts } from './products';
import { DUPLICATE_IMAGE_FILES_BY_FOLDER } from './galleryImageIndex';
import { FOLDER_BY_BRAND_ID } from './brandFolders';
import { getPriceForProduct, normalizeProductName } from './brandPricing';

export { FOLDER_BY_BRAND_ID, normalizeProductName };

const BRAND_IMAGE_CONTEXT = require.context(
  '../../image/Perfume brands',
  true,
  /\.(?:png|jpe?g|webp)$/i
);

const scoreGalleryName = (name) => {
  const text = String(name || '');
  const words = text.split(/\s+/).filter(Boolean);
  let score = 0;
  if (/[\u0600-\u06FF]/.test(text)) score += 20;
  score += Math.min(words.length, 6);
  if (text.length <= 50) score += 6;
  if (text.length > 80) score -= 10;
  if (!/\s/.test(text) && /[-_]/.test(text)) score -= 6;
  if (/\bby\b|\bfrom\b/i.test(text)) score += 3;
  return score;
};

export const getBrandGalleryProducts = (brandId) => {
  const folder = FOLDER_BY_BRAND_ID[brandId];
  if (!folder) return [];

  const filePaths = BRAND_IMAGE_CONTEXT.keys()
    .filter((filePath) => filePath.startsWith(`./${folder}/`))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  const duplicateGroupByFile = new Map();
  (DUPLICATE_IMAGE_FILES_BY_FOLDER[folder] || []).forEach((group, index) => {
    group.forEach((fileName) => duplicateGroupByFile.set(fileName, `dup-${index}`));
  });

  // Union-find: files that are the same product (same cleaned name, or
  // byte-identical images saved under two different names) become one card.
  const parent = filePaths.map((_, index) => index);
  const find = (index) => {
    let current = index;
    while (parent[current] !== current) {
      parent[current] = parent[parent[current]];
      current = parent[current];
    }
    return current;
  };
  const union = (a, b) => {
    const rootA = find(a);
    const rootB = find(b);
    if (rootA !== rootB) parent[rootB] = rootA;
  };

  const nameOwner = new Map();
  const duplicateOwner = new Map();
  const items = filePaths.map((filePath, index) => {
    const fileName = filePath.split('/').pop().replace(/\.[^.]+$/, '');
    const name = normalizeProductName(fileName);
    const nameKey = name.toLowerCase();

    if (nameOwner.has(nameKey)) union(nameOwner.get(nameKey), index);
    else nameOwner.set(nameKey, index);

    const duplicateGroup = duplicateGroupByFile.get(fileName);
    if (duplicateGroup) {
      if (duplicateOwner.has(duplicateGroup)) union(duplicateOwner.get(duplicateGroup), index);
      else duplicateOwner.set(duplicateGroup, index);
    }

    return { filePath, fileName, name, price: getPriceForProduct(fileName) };
  });

  const grouped = new Map();
  items.forEach((item, index) => {
    const root = find(index);
    if (!grouped.has(root)) {
      grouped.set(root, {
        name: '',
        names: [],
        files: [],
        images: [],
        price: null,
        bestScore: -Infinity,
      });
    }
    const product = grouped.get(root);
    product.names.push(item.name);
    product.files.push(item.fileName);
    const image = BRAND_IMAGE_CONTEXT(item.filePath);
    if (!product.images.includes(image)) product.images.push(image);
    product.price = product.price || item.price;

    const score = scoreGalleryName(item.name);
    if (score > product.bestScore) {
      product.bestScore = score;
      product.name = item.name;
    }
  });

  return [...grouped.values()].map(({ bestScore, ...product }) => product);
};

const toValidPrice = (price) => {
  const value = Number(price);
  return Number.isFinite(value) && value > 0 ? value : null;
};

/** Cheapest displayed product price per brandId across the full catalog. */
const CATALOG_STARTING_PRICES = (() => {
  const map = new Map();
  allProducts.forEach((product) => {
    const price = toValidPrice(product.price);
    if (!product.brandId || price == null) return;
    const current = map.get(product.brandId);
    if (current == null || price < current) map.set(product.brandId, price);
  });
  return map;
})();

/** All gallery prices per brandId (gallery products are part of the offer). */
const GALLERY_PRICES_BY_BRAND = (() => {
  const map = new Map();
  Object.keys(FOLDER_BY_BRAND_ID).forEach((brandId) => {
    const prices = getBrandGalleryProducts(brandId)
      .map((product) => toValidPrice(product.price))
      .filter(Boolean);
    if (prices.length > 0) map.set(brandId, prices);
  });
  return map;
})();

/** Cheapest gallery price per brandId (parsed from image file names). */
const GALLERY_STARTING_PRICES = (() => {
  const map = new Map();
  GALLERY_PRICES_BY_BRAND.forEach((prices, brandId) => {
    map.set(brandId, Math.min(...prices));
  });
  return map;
})();

/**
 * "Starting from" price for a brand entry from BRAND_LOGOS.
 * Manual `brand.startingPrice` override wins, then catalog, then gallery.
 * Returns null when the brand has no priced products at all.
 */
export const getBrandStartingPrice = (brand) => {
  if (!brand) return null;

  const manual = toValidPrice(brand.startingPrice);
  if (manual != null) return manual;

  const candidates = [
    CATALOG_STARTING_PRICES.get(brand.id),
    GALLERY_STARTING_PRICES.get(brand.id),
  ].filter(Boolean);

  return candidates.length > 0 ? Math.min(...candidates) : null;
};

/**
 * Min/max/count summary of all priced products for a brand.
 * Combines catalog products + gallery products + manual startingPrice.
 * Returns null when the brand has no priced products at all.
 */
export const getBrandPriceSummary = (brand) => {
  if (!brand) return null;

  const manual = toValidPrice(brand.startingPrice);

  const catalogPrices = allProducts
    .filter((product) => product.brandId === brand.id)
    .map((product) => toValidPrice(product.price))
    .filter(Boolean);

  const galleryPrices = getBrandGalleryProducts(brand.id)
    .map((product) => toValidPrice(product.price))
    .filter(Boolean);

  const all = [...catalogPrices, ...galleryPrices];
  if (manual != null) all.push(manual);

  if (all.length === 0) return null;

  return {
    min: Math.min(...all),
    max: Math.max(...all),
    count: all.length,
  };
};


