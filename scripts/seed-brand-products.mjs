/**
 * Seed every brand's gallery products into Supabase and link existing products
 * to their brands.
 *
 * Step 1 — Link existing rows: any product with an empty `brand_id` is matched
 *          to a brand through its image folder (`image/Perfume brands/<folder>`)
 *          or through the static catalog (`src/data/productLists.js`).
 * Step 2 — Import gallery products: every product picture inside a brand folder
 *          that is not already represented in the database becomes a product row
 *          linked to that brand. Pricing uses the exact same rules as the
 *          storefront brand pages (`src/data/brandPricing.js`).
 *
 * Safe to run more than once: products are matched by name and image files.
 *
 * Dry run (default):  node scripts/seed-brand-products.mjs
 * Apply:              node scripts/seed-brand-products.mjs --apply
 */
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { FOLDER_BY_BRAND_ID } from '../src/data/brandFolders.js';
import { DUPLICATE_IMAGE_FILES_BY_FOLDER } from '../src/data/galleryImageIndex.js';
import { MEN_LINES, SPECIAL_LINES, WOMEN_LINES } from '../src/data/productLists.js';
import { resolveGalleryProductNames } from '../src/data/productArabic.js';
import { getBrandIdByName, getForeignBrandMentions } from '../src/data/brands.js';
import { getPriceForProduct, normalizeProductName } from '../src/data/brandPricing.js';
import {
  cleanDisplayName,
  getImageStem,
  isSameProductName,
  normalizeProductKey,
  sharesImage,
} from '../src/utils/productMatching.js';

const APPLY = process.argv.includes('--apply');
const IMAGE_ROOT = path.resolve('public/image/Perfume brands');
const IMAGE_EXT = /\.(?:png|jpe?g|webp)$/i;
const IMAGE_URL_PREFIX = '/image/Perfume brands';

// ─────────────────────────────────────────────────────────────
// Environment + Supabase
// ─────────────────────────────────────────────────────────────
const env = Object.fromEntries(
  fs
    .readFileSync('.env', 'utf8')
    .split(/\r?\n/)
    .filter((line) => /^\s*[A-Za-z0-9_]+\s*=/.test(line))
    .map((line) => {
      const index = line.indexOf('=');
      return [line.slice(0, index).trim(), line.slice(index + 1).trim()];
    })
);

const supabaseUrl = env.SUPABASE_URL || env.REACT_APP_SUPABASE_URL;
const supabaseKey =
  env.SUPABASE_SERVICE_ROLE_KEY ||
  env.SUPABASE_SECRET_KEY ||
  env.REACT_APP_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase URL or key in .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const normalizeKey = (value) =>
  String(value || '')
    .toLowerCase()
    .replace(/[\s_-]+/g, ' ')
    .trim();

const encodePath = (relativePath) =>
  `${IMAGE_URL_PREFIX}/${relativePath
    .split('/')
    .map((part) => encodeURIComponent(part))
    .join('/')}`;

const slugify = (value) =>
  String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'product';

// ─────────────────────────────────────────────────────────────
// Image folders
// ─────────────────────────────────────────────────────────────
const readImageFiles = (directory) => {
  const files = [];
  const walk = (current, prefix = '') => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      if (entry.name.startsWith('.')) continue;
      const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        walk(path.join(current, entry.name), relative);
      } else if (IMAGE_EXT.test(entry.name)) {
        files.push({
          relative,
          fileName: entry.name.replace(/\.[^.]+$/, ''),
        });
      }
    }
  };
  if (fs.existsSync(directory)) walk(directory);
  return files.sort((a, b) => a.relative.localeCompare(b.relative, undefined, { numeric: true }));
};

const filesByFolder = new Map();
for (const entry of fs.readdirSync(IMAGE_ROOT, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  filesByFolder.set(entry.name, readImageFiles(path.join(IMAGE_ROOT, entry.name)));
}

/**
 * Same grouping rules as the storefront brand gallery:
 * files with the same cleaned product name become one product; the best title
 * wins and every picture is kept.
 */
const groupGalleryFiles = (folder, entries) => {
  const duplicateGroupByFile = new Map();
  (DUPLICATE_IMAGE_FILES_BY_FOLDER[folder] || []).forEach((group, index) => {
    group.forEach((fileName) => {
      const stem = fileName.replace(/\.[^.]+$/, '');
      duplicateGroupByFile.set(stem, `dup-${index}`);
    });
  });

  const parent = entries.map((_, index) => index);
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
  const items = entries.map((entry, index) => {
    const name = normalizeProductName(entry.fileName);
    const nameKey = name.toLowerCase();

    if (nameOwner.has(nameKey)) union(nameOwner.get(nameKey), index);
    else nameOwner.set(nameKey, index);

    const duplicateGroup = duplicateGroupByFile.get(entry.fileName);
    if (duplicateGroup) {
      if (duplicateOwner.has(duplicateGroup)) union(duplicateOwner.get(duplicateGroup), index);
      else duplicateOwner.set(duplicateGroup, index);
    }

    return {
      ...entry,
      name,
      image: encodePath(`${folder}/${entry.relative}`),
      price: getPriceForProduct(entry.fileName),
    };
  });

  const grouped = new Map();
  items.forEach((item, index) => {
    const root = find(index);
    if (!grouped.has(root)) {
      grouped.set(root, {
        name: '',
        files: [],
        images: [],
        price: null,
        bestScore: -Infinity,
      });
    }
    const product = grouped.get(root);
    product.files.push(`${item.fileName}${path.extname(item.relative)}`);
    if (!product.images.includes(item.image)) product.images.push(item.image);
    product.price = product.price || item.price;

    const text = String(item.name || '');
    const words = text.split(/\s+/).filter(Boolean);
    let score = 0;
    if (/[\u0600-\u06FF]/.test(text)) score += 20;
    score += Math.min(words.length, 6);
    if (text.length <= 50) score += 6;
    if (text.length > 80) score -= 10;
    if (!/\s/.test(text) && /[-_]/.test(text)) score -= 6;
    if (/\bby\b|\bfrom\b/i.test(text)) score += 3;

    if (score > product.bestScore) {
      product.bestScore = score;
      product.name = item.name;
    }
  });

  return [...grouped.values()].map(({ bestScore, ...product }) => product);
};

// ─────────────────────────────────────────────────────────────
// Load database state
// ─────────────────────────────────────────────────────────────
const [brandsRes, productsRes, sectionsRes, categoriesRes] = await Promise.all([
  supabase.from('brands').select('id,slug,name_en,name_ar,sort_order').order('sort_order'),
  supabase
    .from('products')
    .select('id,slug,name_en,name_ar,brand_id,image_url,image_hover_url,detail_images,base_price')
    .order('sort_order'),
  supabase.from('sections').select('id,slug'),
  supabase.from('categories').select('id,slug'),
]);

for (const [label, result] of [
  ['brands', brandsRes],
  ['products', productsRes],
  ['sections', sectionsRes],
  ['categories', categoriesRes],
]) {
  if (result.error) {
    console.error(`Failed to load ${label}:`, result.error.message);
    process.exit(1);
  }
}

const brands = brandsRes.data || [];
let products = productsRes.data || [];
const originalSectionId = (sectionsRes.data || []).find((s) => s.slug === 'original')?.id || null;
const unisexCategoryId =
  (categoriesRes.data || []).find((c) => c.slug === 'unisex-fragrance')?.id || null;

const brandBySlug = new Map(brands.map((brand) => [brand.slug.toLowerCase(), brand]));

const folderKeyToSlug = (() => {
  const map = new Map();
  for (const [brandId, folder] of Object.entries(FOLDER_BY_BRAND_ID)) {
    map.set(normalizeKey(folder), brandId);
    map.set(normalizeKey(brandId), brandId);
  }
  for (const brand of brands) {
    map.set(normalizeKey(brand.name_en), brand.slug);
    map.set(normalizeKey(brand.slug), brand.slug);
  }
  return map;
})();

const getFolderBrand = (imageUrl) => {
  const match = String(imageUrl || '').match(/Perfume brands\/([^/]+)\//i);
  if (!match) return null;
  let folder = match[1];
  try {
    folder = decodeURIComponent(folder);
  } catch {
    /* keep original */
  }
  const slug = folderKeyToSlug.get(normalizeKey(folder));
  return slug ? brandBySlug.get(slug.toLowerCase()) || null : null;
};

// Static catalog: "Product name|Brand name" lines → brand slug.
const staticBrandByKey = (() => {
  const map = new Map();
  const blocks = [MEN_LINES, WOMEN_LINES, SPECIAL_LINES];
  for (const block of blocks) {
    for (const line of String(block || '').split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.includes('|')) continue;
      const [name, brandName] = trimmed.split('|').map((part) => part.trim());
      const slug = getBrandIdByName(brandName);
      if (!name || !slug) continue;
      map.set(normalizeProductKey(name), slug.toLowerCase());
    }
  }
  // Products whose catalog brand is only present in the "new diverse" set.
  map.set(normalizeProductKey('Aventus Black Elixir (200ml)'), 'assaf');
  return map;
})();

const getStaticBrand = (name) => {
  const slug = staticBrandByKey.get(normalizeProductKey(name));
  return slug ? brandBySlug.get(slug) || null : null;
};

const resolveBrandForProduct = (product) =>
  getFolderBrand(product.image_url) ||
  getStaticBrand(product.name_en) ||
  getStaticBrand(product.name_ar) ||
  null;

// ─────────────────────────────────────────────────────────────
// Step 1 — link existing products
// ─────────────────────────────────────────────────────────────
const linksByBrand = new Map();
const stillUnlinked = [];

for (const product of products.filter((item) => !item.brand_id)) {
  const brand = resolveBrandForProduct(product);
  if (!brand) {
    stillUnlinked.push(product);
    continue;
  }
  if (!linksByBrand.has(brand.id)) linksByBrand.set(brand.id, []);
  linksByBrand.get(brand.id).push(product.id);
}

console.log('=== Step 1: link existing products ===');
let linkedCount = 0;
for (const brand of brands) {
  const ids = linksByBrand.get(brand.id) || [];
  if (!ids.length) continue;
  linkedCount += ids.length;
  console.log(`- ${brand.slug}: ${ids.length} products will be linked`);
  if (APPLY) {
    for (let index = 0; index < ids.length; index += 100) {
      const chunk = ids.slice(index, index + 100);
      const { error } = await supabase
        .from('products')
        .update({ brand_id: brand.id })
        .in('id', chunk);
      if (error) {
        console.error(`  ✗ failed to link ${brand.slug}:`, error.message);
        process.exit(1);
      }
    }
  }
}
console.log(`Total products to link: ${linkedCount}`);
console.log(`Still without a brand in the site's brand list: ${stillUnlinked.length}`);

// Keep the in-memory list in sync for step 2.
if (APPLY) {
  const brandIdByProductId = new Map();
  for (const [brandId, ids] of linksByBrand) ids.forEach((id) => brandIdByProductId.set(id, brandId));
  products = products.map((product) =>
    brandIdByProductId.has(product.id)
      ? { ...product, brand_id: brandIdByProductId.get(product.id) }
      : product
  );
} else {
  // Dry run: treat the planned links as done for accurate duplicate detection.
  const brandIdByProductId = new Map();
  for (const [brandId, ids] of linksByBrand) ids.forEach((id) => brandIdByProductId.set(id, brandId));
  products = products.map((product) =>
    brandIdByProductId.has(product.id)
      ? { ...product, brand_id: brandIdByProductId.get(product.id) }
      : product
  );
}

// ─────────────────────────────────────────────────────────────
// Step 2 — import gallery products
// ─────────────────────────────────────────────────────────────
const existingSlugs = new Set(products.map((product) => product.slug));
const existingImageSets = products.map((product) =>
  [product.image_url, product.image_hover_url, ...(product.detail_images || [])].filter(Boolean)
);

/** Byte-identical images saved under different names, same pairs the brand page uses. */
const DUPLICATE_STEM_PAIRS = Object.values(DUPLICATE_IMAGE_FILES_BY_FOLDER).flatMap((groups) =>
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

const newRows = [];
const newKeys = new Set();
const summary = [];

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

/** Explicit size in a title ("100 ml", "8 pcs", "6 x 10 ml", "8 قطع (25 مل)"). */
const getSizeSignature = (name) => {
  const text = String(name || '').toLowerCase();
  const tokens = [];
  const unitPattern = /(\d+(?:\.\d+)?)\s*(ml|m\s*l|oz|pcs|pic|pieces?|قطع|قطعة|مل)/g;
  let match;
  while ((match = unitPattern.exec(text))) {
    const unit = SIZE_UNITS[match[2].replace(/\s+/g, ' ')] || match[2].replace(/\s+/g, ' ');
    tokens.push(`${Number(match[1])}${unit}`);
  }
  // Multipacks written as "6 x 10" / "6 × 10".
  const packPattern = /(\d+)\s*[x×]\s*(\d+(?:\.\d+)?)/g;
  while ((match = packPattern.exec(text))) {
    tokens.push(`${Number(match[1])}x${Number(match[2])}`);
  }
  return [...new Set(tokens)].sort().join('|');
};

/** Same title, unless both titles declare a different explicit size. */
const sameProductName = (a, b) => {
  const sizeA = getSizeSignature(a);
  const sizeB = getSizeSignature(b);
  if (sizeA && sizeB && sizeA !== sizeB) return false;
  return isSameProductName(a, b);
};

const productNameMatches = (product, nameEn, nameAr, rawName) =>
  sameProductName(product.name_en, nameEn) ||
  sameProductName(product.name_en, rawName) ||
  (product.name_ar &&
    (sameProductName(product.name_ar, nameAr) || sameProductName(product.name_ar, rawName)));

const sharesWithDatabase = (files) =>
  existingImageSets.some((images) => sharesImage(images, files, DUPLICATE_STEM_PAIRS));

for (const brand of brands) {
  const folder =
    Object.entries(FOLDER_BY_BRAND_ID).find(
      ([brandId]) => brandId.toLowerCase() === brand.slug.toLowerCase()
    )?.[1] || null;
  if (!folder) {
    summary.push({ brand: brand.slug, folder: null, gallery: 0, matched: 0, added: 0, unpriced: 0 });
    continue;
  }

  const entries = filesByFolder.get(folder) || [];
  if (!entries.length) {
    summary.push({ brand: brand.slug, folder, gallery: 0, matched: 0, added: 0, unpriced: 0 });
    continue;
  }

  const groups = groupGalleryFiles(folder, entries);
  const ownProducts = products.filter((product) => product.brand_id === brand.id);
  let matched = 0;
  let added = 0;
  let unpriced = 0;

  groups.forEach((group) => {
    const rawName = group.name || '';
    if (!rawName) return;

    // Never import a picture that clearly names another brand.
    if (getForeignBrandMentions(rawName, brand.slug).length > 0) return;

    const translated = resolveGalleryProductNames(rawName);
    const nameEn = cleanDisplayName(translated.nameEn || rawName);
    const nameAr = cleanDisplayName(translated.nameAr || rawName);

    const alreadyInBrand = ownProducts.some((product) =>
      productNameMatches(product, nameEn, nameAr, rawName)
    );
    const duplicateKey = normalizeProductKey(nameEn);
    const queueKey = `${brand.id}:${duplicateKey || nameEn.toLowerCase()}:${getSizeSignature(
      nameEn
    )}`;
    const alreadyQueued =
      newKeys.has(queueKey) ||
      newRows.some(
        (row) =>
          row.brand_id === brand.id &&
          (sameProductName(row.name_en, nameEn) || sameProductName(row.name_en, rawName))
      );

    if (alreadyInBrand || alreadyQueued || sharesWithDatabase(group.files)) {
      matched += 1;
      return;
    }

    const price = Number(group.price) || 0;
    if (!price) unpriced += 1;

    let slug = `${brand.slug}-${slugify(nameEn)}`;
    let suffix = 2;
    while (existingSlugs.has(slug)) {
      slug = `${brand.slug}-${slugify(nameEn)}-${suffix}`;
      suffix += 1;
    }
    existingSlugs.add(slug);
    newKeys.add(queueKey);

    existingImageSets.push(group.images);

    newRows.push({
      slug,
      name_en: nameEn,
      name_ar: nameAr,
      brand_id: brand.id,
      category_id: unisexCategoryId,
      section_id: originalSectionId,
      description_en: `${nameEn} by ${brand.name_en}.`,
      description_ar: `${nameAr} من ${brand.name_ar || brand.name_en}.`,
      ingredients_en: ['Natural Oils', 'Signature Accords', 'Luxury Base Notes'],
      ingredients_ar: ['زيوت عطرية نقية', 'نفحات مميزة', 'قاعدة شرقية فاخرة'],
      benefits_en: ['Long lasting fragrance', 'Authentic brand packaging'],
      benefits_ar: ['ثبات عالي يدوم طويلاً', 'تغليف أصلي معتمد'],
      base_price: price,
      hide_sizes: true,
      in_stock: true,
      is_active: true,
      is_featured: false,
      is_new: false,
      rating: 4.8,
      reviews_count: 35 + ((added * 7) % 40),
      image_url: group.images[0],
      image_hover_url: group.images[1] || group.images[0],
      detail_images: group.images,
      sort_order: 1000 + (brand.sort_order || 0) * 100 + added,
      stock_status: 'in_stock',
    });
    added += 1;
  });

  summary.push({ brand: brand.slug, folder, gallery: groups.length, matched, added, unpriced });
}

console.log('\n=== Step 2: import gallery products ===');
for (const row of summary) {
  if (!row.folder) {
    console.log(`- ${row.brand}: no image folder`);
    continue;
  }
  console.log(
    `- ${row.brand} (${row.folder}): gallery ${row.gallery}, already present ${row.matched}, ` +
      `new ${row.added}, without price ${row.unpriced}`
  );
}
console.log(`\nTotal new products: ${newRows.length}`);
console.log(`New products without a parsed price: ${newRows.filter((row) => !row.base_price).length}`);

console.log('\nSample of new products:');
newRows.slice(0, 15).forEach((row) => {
  console.log(`  • ${row.slug} | ${row.name_en} | ${row.base_price || '—'} EGP`);
});

if (process.argv.includes('--list')) {
  newRows.forEach((row) => {
    console.log(`  • ${row.slug} | ${row.name_en} | ${row.base_price || '—'} EGP | ${row.image_url}`);
  });
}

if (process.argv.includes('--json')) {
  fs.mkdirSync('reports', { recursive: true });
  fs.writeFileSync('reports/brand-seed-preview.json', JSON.stringify(newRows, null, 2));
  console.log('\nPreview written to reports/brand-seed-preview.json');
}

if (!APPLY) {
  console.log('\nDry run only. Re-run with --apply to write to Supabase.');
  process.exit(0);
}

if (!newRows.length) {
  console.log('\nNothing to insert. Database already up to date.');
  process.exit(0);
}

let inserted = 0;
for (let index = 0; index < newRows.length; index += 50) {
  const chunk = newRows.slice(index, index + 50);
  const { error } = await supabase.from('products').insert(chunk);
  if (error) {
    console.error(`\n✗ Insert failed at row ${index}:`, error.message);
    console.error('Nothing after this chunk was inserted.');
    process.exit(1);
  }
  inserted += chunk.length;
  console.log(`Inserted ${inserted}/${newRows.length}`);
}

console.log('\nDone. Brand products are linked and imported.');
