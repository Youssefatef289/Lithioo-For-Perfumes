import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { buildBrandProducts } from '../src/utils/brandPageProducts.js';
import { FOLDER_BY_BRAND_ID } from '../src/data/brandFolders.js';
import { BRAND_LOGOS, FEATURED_BRAND_IDS } from '../src/data/brands.js';
import { DUPLICATE_IMAGE_FILES_BY_FOLDER } from '../src/data/galleryImageIndex.js';
import { cleanDisplayName } from '../src/utils/productMatching.js';

const env = Object.fromEntries(
  fs.readFileSync('.env', 'utf8').split(/\r?\n/).filter((l) => /^\s*[A-Za-z0-9_]+\s*=/.test(l)).map((l) => { const i = l.indexOf('='); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; })
);
const supabase = createClient(env.REACT_APP_SUPABASE_URL || env.SUPABASE_URL, env.REACT_APP_SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_SECRET_KEY);
const { data } = await supabase.from('products').select('slug,name_en,image_url,image_hover_url,detail_images,base_price,sale_price,brands:brand_id(slug,name_en),sections:section_id(slug)').eq('is_active', true).order('sort_order');
const productsList = data.map((row) => ({
  id: row.slug, name: row.name_en, nameEn: row.name_en, brand: row.brands?.name_en || '', brandId: row.brands?.slug || null,
  image: row.image_url, imageHover: row.image_hover_url, detailImages: row.detail_images || [], price: row.sale_price ?? row.base_price,
  section: row.sections?.slug || 'new-diverse',
}));

const normalizeProductName = (name) =>
  String(name || '').replace(/\s*\(\s*\d+\s*\)\s*(?:\d{3,4}\s*(?:egp|ج)?)?$/gi, '').replace(/[\\s\\-_#]+$/g, '').replace(/\s+/g, ' ').trim();

const scoreGalleryName = (name) => {
  const text = String(name || '');
  const words = text.split(/\s+/).filter(Boolean);
  let score = 0;
  if (/[\u0600-\u06FF]/.test(text) && !/\d{3,5}\s*(?:ج|egp)/i.test(text)) score += 20;
  score += Math.min(words.length, 6);
  if (text.length <= 50) score += 6;
  if (text.length > 80) score -= 10;
  if (!/\s/.test(text) && /[-_]/.test(text)) score -= 6;
  if (/\bby\b|\bfrom\b/i.test(text)) score += 3;
  return score;
};

const IMAGE_ROOT = path.resolve('image/Perfume brands');
const buildGalleryProductsForFolder = (folder) => {
  if (!folder) return [];
  const dir = path.join(IMAGE_ROOT, folder);
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { recursive: true, withFileTypes: true }).filter((e) => e.isFile() && /\.(png|jpe?g|webp|avif)$/i.test(e.name)).map((e) => e.name).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const duplicateGroupByFile = new Map();
  (DUPLICATE_IMAGE_FILES_BY_FOLDER[folder] || []).forEach((group, index) => group.forEach((f) => duplicateGroupByFile.set(f, `dup-${index}`)));
  const parent = entries.map((_, i) => i);
  const find = (i) => { let c = i; while (parent[c] !== c) { parent[c] = parent[parent[c]]; c = parent[c]; } return c; };
  const union = (a, b) => { const ra = find(a); const rb = find(b); if (ra !== rb) parent[rb] = ra; };
  const nameOwner = new Map(); const dupOwner = new Map();
  const items = entries.map((fileName, index) => {
    const stem = fileName.replace(/\.[^.]+$/, '');
    const name = normalizeProductName(stem);
    const key = name.toLowerCase();
    if (nameOwner.has(key)) union(nameOwner.get(key), index); else nameOwner.set(key, index);
    const dup = duplicateGroupByFile.get(fileName);
    if (dup) { if (dupOwner.has(dup)) union(dupOwner.get(dup), index); else dupOwner.set(dup, index); }
    return { fileName, name };
  });
  const groups = new Map();
  items.forEach((item, index) => {
    const root = find(index);
    if (!groups.has(root)) groups.set(root, { files: [], bestName: '', bestScore: -Infinity });
    const group = groups.get(root);
    group.files.push(item.fileName);
    const score = scoreGalleryName(item.name);
    if (score > group.bestScore) { group.bestScore = score; group.bestName = item.name; }
  });
  return [...groups.values()].map((group) => ({ name: group.bestName, files: group.files.map((f) => f.replace(/\.[^.]+$/, '')), images: group.files.map((f) => `/image/Perfume brands/${folder}/${f}`), price: null }));
};

const brandIds = [...FEATURED_BRAND_IDS, 'lattafa', 'amarah', 'armaf', 'prestige', 'irth', 'lady-sukoon'];
for (const brandId of brandIds) {
  const brand = BRAND_LOGOS.find((b) => b.id.toLowerCase() === brandId.toLowerCase()) || { id: brandId, name: brandId, nameAr: '' };
  const folder = FOLDER_BY_BRAND_ID[brand.id] || FOLDER_BY_BRAND_ID[brandId];
  const cards = buildBrandProducts({ brand, productsList, galleryProducts: buildGalleryProductsForFolder(folder) });
  const gallery = cards.filter((c) => String(c.id).startsWith('brand-gallery'));
  const catalog = cards.filter((c) => !String(c.id).startsWith('brand-gallery'));
  console.log(`\n[${brandId}] catalog=${catalog.length} gallery=${gallery.length}`);
  for (const c of gallery) {
    const cleaned = cleanDisplayName(c.nameEn || c.name);
    const flag = c.nameEn === cleaned ? ' ' : '~';
    console.log(`  ${flag} ${c.nameEn || c.name}`);
  }
}
