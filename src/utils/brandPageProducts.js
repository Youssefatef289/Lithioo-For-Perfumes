/**
 * Builds the product list for one brand page.
 *
 * Catalog rows are matched to the brand through their image folder (the most
 * reliable signal in this catalog) and their declared brand. Brand-gallery
 * images are then merged into matching catalog products, and any picture that
 * belongs to a different brand is dropped. Finally the remaining gallery-only
 * products are de-duplicated and turned into product cards.
 *
 * Kept free of React and webpack-only APIs so audit scripts can use it too.
 */
import { getBrandIdByName, getForeignBrandMentions } from '../data/brands.js';
import { FOLDER_BY_BRAND_ID } from '../data/brandFolders.js';
import { DUPLICATE_IMAGE_FILES_BY_FOLDER } from '../data/galleryImageIndex.js';
import { resolveGalleryProductNames } from '../data/productArabic.js';
import { isSameProductName, sharesImage, getImageStem, cleanDisplayName } from './productMatching.js';

/** Lower-case, punctuation-insensitive key used for brand/folder names. */
const toKey = (value) =>
  String(value || '')
    .toLowerCase()
    .replace(/[\s_-]+/g, ' ')
    .trim();

/** Brand ids can be written with spaces, dashes or underscores depending on
 *  the source (DB slug vs legacy brand id). */
const canonicalBrandId = (value) =>
  String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

/** Image folder name -> brand id (built from the single source of truth). */
const FOLDER_TO_BRAND_ID = (() => {
  const map = new Map();
  Object.entries(FOLDER_BY_BRAND_ID).forEach(([brandId, folder]) => {
    const key = toKey(folder);
    if (key && !map.has(key)) map.set(key, brandId);
  });
  return map;
})();

/** Pairs of byte-identical image stems, used to compare catalog images with
 *  gallery files that were saved under a different name. */
const DUPLICATE_STEM_PAIRS = Object.values(DUPLICATE_IMAGE_FILES_BY_FOLDER).flatMap(
  (groups) =>
    groups.flatMap((group) => {
      const stems = group.map(getImageStem).filter(Boolean);
      const pairs = [];
      for (let i = 0; i < stems.length; i += 1) {
        for (let j = i + 1; j < stems.length; j += 1) {
          pairs.push([stems[i], stems[j]]);
        }
      }
      return pairs;
    })
);

export const getProductImages = (product) =>
  [product?.image, product?.imageHover, ...(product?.detailImages || [])].filter(Boolean);

const isPlaceholderImage = (url) => !url || /\/products?\/product\.png$/i.test(url);

/** Images that identify a product. Placeholder images are shared by every
 *  catalog row without a photo, so they must never be used as identity. */
const getIdentityImages = (product) =>
  getProductImages(product).filter((image) => !isPlaceholderImage(image));

/** Brand folder that the product's main picture is saved in (if any). */
const getImageFolder = (product) => {
  for (const url of getProductImages(product)) {
    const match = String(url).match(/Perfume brands\/([^/]+)\//i);
    if (match) {
      try {
        return decodeURIComponent(match[1]);
      } catch {
        return match[1];
      }
    }
  }
  return null;
};

/**
 * The brand a product really belongs to. A picture saved inside a brand folder
 * is stronger evidence than a possibly mis-filed `brandId` (the catalog has
 * several rows whose brand was copied from the wrong section).
 */
export const resolveProductBrand = (product) => {
  const folder = getImageFolder(product);
  const folderBrandId = folder ? FOLDER_TO_BRAND_ID.get(toKey(folder)) : null;
  if (folderBrandId) return folderBrandId;
  return product?.brandId || getBrandIdByName(product?.brand) || null;
};

const betterProduct = (current, candidate) => {
  const score = (product) => {
    let value = 0;
    if (!isPlaceholderImage(product.image)) value += 3;
    if (product.price) value += 1;
    value += Math.min((product.detailImages || []).length, 5);
    return value;
  };
  return score(candidate) > score(current) ? candidate : current;
};

/** Pick a usable primary/hover image from a merged image list. */
const withResolvedImages = (product, images) => {
  const primary =
    product.image && !isPlaceholderImage(product.image)
      ? product.image
      : images.find((image) => !isPlaceholderImage(image)) || product.image || images[0];
  const hover =
    product.imageHover && product.imageHover !== primary
      ? product.imageHover
      : images.find((image) => image !== primary) || primary;

  return {
    ...product,
    image: primary,
    imageHover: hover,
    detailImages: images,
  };
};

/**
 * Merge catalog rows that describe the same product (for example the Original
 * and Special sections both contain "Daarej").
 */
const mergeCatalogProducts = (products) => {
  const groups = [];

  products.forEach((product) => {
    const name = product.nameEn || product.name || '';
    const images = getProductImages(product);
    const identityImages = getIdentityImages(product);
    const existing = groups.find(
      (group) =>
        (name &&
          group.names.some(
            (known) => isSameProductName(known, name) && !sizesConflict(known, name)
          )) ||
        sharesImage(group.identityImages, identityImages, DUPLICATE_STEM_PAIRS)
    );

    if (!existing) {
      groups.push({
        product,
        names: name ? [name] : [],
        images: [...images],
        identityImages: [...identityImages],
      });
      return;
    }

    images.forEach((image) => {
      if (!existing.images.includes(image)) existing.images.push(image);
    });
    identityImages.forEach((image) => {
      if (!existing.identityImages.includes(image)) existing.identityImages.push(image);
    });
    if (name) existing.names.push(name);
    existing.product = betterProduct(existing.product, product);
  });

  return groups.map(({ product, images }) => withResolvedImages(product, images));
};

/** Normalize the many ways a pack size is written (English + Arabic). */
const SIZE_UNITS = {
  ml: 'ml',
  'm l': 'ml',
  oz: 'oz',
  pcs: 'pcs',
  pic: 'pcs',
  piece: 'pcs',
  pieces: 'pcs',
  'قطع': 'pcs',
  'قطعة': 'pcs',
  'مل': 'ml',
};

/** Explicit sizes/counts that make two titles different products. */
const getSizeSignature = (name) => {
  const text = String(name || '').toLowerCase();
  const tokens = [];
  const unitPattern = /(\d+(?:\.\d+)?)\s*(ml|m\s*l|oz|pcs|pic|pieces?|قطع|قطعة|مل)/g;
  let match;
  while ((match = unitPattern.exec(text))) {
    const unit = SIZE_UNITS[match[2].replace(/\s+/g, ' ')] || match[2].replace(/\s+/g, ' ');
    tokens.push(`${Number(match[1])}${unit}`);
  }
  const packPattern = /(\d+)\s*[x×]\s*(\d+(?:\.\d+)?)/g;
  while ((match = packPattern.exec(text))) {
    tokens.push(`${Number(match[1])}x${Number(match[2])}`);
  }
  return [...new Set(tokens)].sort().join('|');
};

/** True when both titles declare a size and those sizes differ (100ml vs 200ml). */
const sizesConflict = (a, b) => {
  const sizeA = getSizeSignature(a);
  const sizeB = getSizeSignature(b);
  return Boolean(sizeA && sizeB && sizeA !== sizeB);
};

/**
 * Whether two already-built cards are the same product. Cards whose titles
 * carry different explicit sizes (e.g. 100ml vs 200ml boxes) stay separate.
 */
const isSameCard = (a, b) => {
  const nameA = a.nameEn || a.name || '';
  const nameB = b.nameEn || b.name || '';
  const sizeA = getSizeSignature(nameA);
  const sizeB = getSizeSignature(nameB);
  if (sizeA && sizeB && sizeA !== sizeB) return false;

  return (
    isSameProductName(nameA, nameB) ||
    sharesImage(getIdentityImages(a), getIdentityImages(b), DUPLICATE_STEM_PAIRS)
  );
};

/** Original file stems for a gallery product. The rendered image URL is a
 *  webpack asset hash, so product identity must use the source file names. */
const getGalleryFileKeys = (galleryProduct) =>
  Array.isArray(galleryProduct.files) && galleryProduct.files.length
    ? galleryProduct.files
    : (galleryProduct.images || []).map(getImageStem);

/** Safety net: remove cards that become identical after gallery titles are
 *  translated to their English display names. */
const dedupeCards = (cards) => {
  const result = [];

  cards.forEach((card) => {
    const existing = result.find((known) => isSameCard(known, card));

    if (!existing) {
      result.push({ ...card });
      return;
    }

    const images = [...new Set([...getProductImages(existing), ...getProductImages(card)])];
    const price = existing.price || card.price;

    Object.assign(existing, withResolvedImages(existing, images));
    if (price) existing.price = price;
  });

  return result;
};

const buildGalleryCard = (brand, group, index) => {
  const translated = resolveGalleryProductNames(group.name);
  const nameEn = cleanDisplayName(translated.nameEn || group.name);
  const nameAr = cleanDisplayName(translated.nameAr || group.name);
  return {
    id: `brand-gallery-${brand.id}-${index}-${(nameEn || group.name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')}`,
    name: nameEn || group.name,
    nameEn: nameEn || group.name,
    nameAr: nameAr || group.name,
    brand: brand.name,
    brandAr: brand.nameAr || brand.name,
    brandId: brand.id,
    section: 'original',
    category: brand.name,
    categoryAr: brand.nameAr || brand.name,
    price: group.price || 0,
    image: group.images[0],
    imageHover: group.images[1] || group.images[0],
    detailImages: group.images,
    description: `${nameEn || group.name} by ${brand.name}.`,
    descriptionAr: `${nameAr || group.name} من ${brand.nameAr || brand.name}.`,
    ingredients: ['Natural Oils', 'Signature Accords', 'Luxury Base Notes'],
    ingredientsAr: ['زيوت عطرية نقية', 'نفحات مميزة', 'قاعدة شرقية فاخرة'],
    benefits: ['Long lasting fragrance', 'Authentic brand packaging'],
    benefitsAr: ['ثبات عالي يدوم طويلاً', 'تغليف أصلي معتمد'],
    hideSizes: true,
    sizes: [],
    inStock: true,
    rating: 4.8,
    reviews: 35 + ((index * 7) % 40),
  };
};

/**
 * @param {object} options
 * @param {{id: string, name: string, nameAr?: string}} options.brand
 * @param {Array<object>} options.productsList  catalog products (static or DB)
 * @param {Array<object>} options.galleryProducts result of getBrandGalleryProducts
 * @returns {Array<object>} product cards for the brand page
 */
export const buildBrandProducts = ({ brand, productsList = [], galleryProducts = [] }) => {
  if (!brand?.id) return [];
  const pageBrandId = String(brand.id).toLowerCase();

  // Every catalog row, annotated with the brand it really belongs to.
  const annotated = productsList.map((product) => ({
    product,
    brandId: resolveProductBrand(product),
  }));

  // 1. Catalog products of this brand only.
  const pageBrandKey = canonicalBrandId(pageBrandId);
  const catalogMatches = annotated
    .filter(({ brandId }) => brandId && canonicalBrandId(brandId) === pageBrandKey)
    .map(({ product }) => product);

  const catalogProducts = mergeCatalogProducts(catalogMatches);
  const catalogGroups = catalogProducts.map((product) => ({
    product,
    names: [product.nameEn || product.name].filter(Boolean),
    images: getProductImages(product),
  }));

  // 2. Gallery products saved inside this brand's folder.
  const extraEntries = [];

  galleryProducts.forEach((galleryProduct) => {
    const galleryImages = galleryProduct.images || [];
    const galleryKeys = getGalleryFileKeys(galleryProduct);
    const galleryName = galleryProduct.name || '';

    // Skip files that clearly name another brand (e.g. a Lattafa picture
    // saved inside the Rasasi folder).
    if (getForeignBrandMentions(galleryName, pageBrandId).length > 0) return;

    // Skip files that another brand's catalog row already owns (e.g. the
    // Assaf "Boisee" photos that were also copied into Al Majed Oud).
    const ownedByOtherBrand = annotated.some(({ product, brandId }) => {
      if (!brandId || canonicalBrandId(brandId) === pageBrandKey) return false;
      const name = product.nameEn || product.name || '';
      return (
        (name && galleryName && isSameProductName(name, galleryName)) ||
        sharesImage(getProductImages(product), galleryKeys, DUPLICATE_STEM_PAIRS)
      );
    });
    if (ownedByOtherBrand) return;

    // Already represented by a catalog product of this brand → append photos.
    const existing = catalogGroups.find(
      (group) =>
        (galleryName &&
          group.names.some(
            (name) => isSameProductName(name, galleryName) && !sizesConflict(name, galleryName)
          )) ||
        sharesImage(
          group.images.filter((image) => !isPlaceholderImage(image)),
          galleryKeys,
          DUPLICATE_STEM_PAIRS
        )
    );

    if (existing) {
      galleryImages.forEach((image) => {
        if (!existing.images.includes(image)) existing.images.push(image);
      });
      if (galleryName) existing.names.push(galleryName);
      if (!existing.product.price && galleryProduct.price) {
        existing.product = { ...existing.product, price: galleryProduct.price };
      }
      return;
    }

    extraEntries.push(galleryProduct);
  });

  // 3. Merge gallery-only duplicates that differ only by title wording
  //    ("BLUE DIAMOND AQUA" vs "Blue Diamond Aqua ... 150ml").
  const extraGroups = [];
  extraEntries.forEach((galleryProduct) => {
    const galleryImages = galleryProduct.images || [];
    const galleryKeys = getGalleryFileKeys(galleryProduct);
    const existing = extraGroups.find(
      (group) =>
        (isSameProductName(group.name, galleryProduct.name) &&
          !sizesConflict(group.name, galleryProduct.name)) ||
        sharesImage(group.files, galleryKeys, DUPLICATE_STEM_PAIRS)
    );

    if (!existing) {
      extraGroups.push({
        name: galleryProduct.name,
        images: [...galleryImages],
        files: [...galleryKeys],
        price: galleryProduct.price,
      });
      return;
    }

    galleryImages.forEach((image) => {
      if (!existing.images.includes(image)) existing.images.push(image);
    });
    galleryKeys.forEach((file) => {
      if (!existing.files.includes(file)) existing.files.push(file);
    });
    existing.price = existing.price || galleryProduct.price;
  });

  const galleryCards = extraGroups
    .map((group, index) => buildGalleryCard(brand, group, index))
    .sort((a, b) => (a.name || '').localeCompare(b.name || ''));

  // Write the appended gallery images back onto the catalog cards, then run a
  // final de-duplication on translated display names.
  const finalCatalogProducts = catalogGroups.map(({ product, images }) =>
    withResolvedImages(product, images)
  );

  return dedupeCards([...finalCatalogProducts, ...galleryCards]);
};

export default buildBrandProducts;
