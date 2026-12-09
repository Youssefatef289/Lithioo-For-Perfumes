/**
 * Apply migration 014 against the live Supabase project.
 *
 * 1. Backs up the current sections/products/section_products to reports/.
 * 2. Deletes lower-priced duplicate rows that live in the legacy "special" section.
 * 3. Moves the legacy "special" products to the "oriental" section.
 * 4. Keeps the old "special" links so existing storefront URLs still work.
 * 5. Rebuilds the "oriental" section_products links with stable positions.
 *
 * Safe to run more than once.
 *
 * Run: node scripts/apply-oriental-section.mjs
 */
import fs from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const env = Object.fromEntries(
  fs
    .readFileSync('.env', 'utf8')
    .split(/\r?\n/)
    .filter((l) => /^\s*[A-Za-z0-9_]+\s*=/.test(l))
    .map((l) => {
      const i = l.indexOf('=');
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    })
);

const url = env.REACT_APP_SUPABASE_URL || env.SUPABASE_URL;
const key = env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_SECRET_KEY || env.REACT_APP_SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  console.error('Missing Supabase URL or key in .env');
  process.exit(1);
}

const supabase = createClient(url, key);
const norm = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/g, ' ').trim();

const { data: sections, error: sectionsError } = await supabase
  .from('sections')
  .select('id,slug,name_en,name_ar,is_active')
  .order('sort_order');
if (sectionsError) throw sectionsError;

const bySlug = Object.fromEntries(sections.map((s) => [s.slug, s]));
const oriental = bySlug.oriental;
const special = bySlug.special;

if (!oriental) {
  console.error('The "oriental" section does not exist. Run migration 013 first.');
  process.exit(1);
}

const { data: products, error: productsError } = await supabase
  .from('products')
  .select('id,slug,name_en,name_ar,base_price,brand_id,section_id,created_at')
  .order('name_en');
if (productsError) throw productsError;

const { data: links, error: linksError } = await supabase
  .from('section_products')
  .select('section_id,product_id,position');
if (linksError) throw linksError;

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const backupPath = `reports/oriental-section-backup-${stamp}.json`;
fs.mkdirSync('reports', { recursive: true });
fs.writeFileSync(
  backupPath,
  JSON.stringify({ created_at: new Date().toISOString(), sections, products, section_products: links }, null, 2)
);
console.log(`Backup written to ${backupPath}`);

/* ---------- 1) Find and delete lower-priced duplicates in the legacy special section ---------- */
const groups = new Map();
for (const p of products) {
  if (!p.name_en) continue;
  const key = `${norm(p.name_en)}::${p.brand_id || 'no-brand'}`;
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(p);
}

const duplicates = [];
for (const list of groups.values()) {
  if (list.length < 2) continue;
  const specialRows = list.filter((p) => p.section_id === special?.id);
  if (!specialRows.length) continue;

  const highest = [...list].sort((a, b) => Number(b.base_price || 0) - Number(a.base_price || 0))[0];
  for (const row of specialRows) {
    if (row.id === highest.id) continue;
    if (Number(row.base_price || 0) < Number(highest.base_price || 0)) {
      duplicates.push({ row, highest });
    }
  }
}

const deletedIds = new Set();
for (const { row, highest } of duplicates) {
  const { error } = await supabase.from('products').delete().eq('id', row.id);
  if (error) throw error;
  deletedIds.add(row.id);
  console.log(
    `Deleted lower-priced duplicate: ${row.slug} (${row.name_en}, ${row.base_price}) ` +
      `— kept ${highest.slug} (${highest.base_price})`
  );
}
if (!duplicates.length) console.log('No lower-priced duplicates found.');

/* ---------- 2) Move the remaining legacy special products to oriental ---------- */
const specialProducts = products.filter(
  (p) => p.section_id === special?.id && !deletedIds.has(p.id)
);
if (!specialProducts.length) {
  console.log('No products left in the legacy "special" section.');
} else {
  const { error } = await supabase
    .from('products')
    .update({ section_id: oriental.id })
    .eq('section_id', special.id);
  if (error) throw error;
  console.log(`Moved ${specialProducts.length} product(s) to the Oriental section.`);

  // Keep legacy special links so existing storefront URLs still work.
  const legacyLinks = specialProducts.map((p, index) => ({
    section_id: special.id,
    product_id: p.id,
    position: index,
  }));
  const { error: legacyError } = await supabase
    .from('section_products')
    .upsert(legacyLinks, { onConflict: 'section_id,product_id', ignoreDuplicates: true });
  if (legacyError) throw legacyError;
  console.log(`Kept ${legacyLinks.length} legacy "special" link(s) for the storefront.`);
}

/* ---------- 3) Rebuild oriental links ---------- */
const { data: orientalProducts, error: orientalProductsError } = await supabase
  .from('products')
  .select('id,slug,name_en')
  .eq('section_id', oriental.id)
  .order('name_en');
if (orientalProductsError) throw orientalProductsError;

const orientalLinks = orientalProducts.map((p, index) => ({
  section_id: oriental.id,
  product_id: p.id,
  position: index,
}));

if (orientalLinks.length) {
  const { error } = await supabase
    .from('section_products')
    .upsert(orientalLinks, { onConflict: 'section_id,product_id', ignoreDuplicates: false });
  if (error) throw error;
}

console.log(`Oriental section now has ${orientalLinks.length} linked product(s).`);
console.log('Done.');
