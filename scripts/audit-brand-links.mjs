/**
 * Audit product ↔ brand links in the live Supabase project.
 * Read-only. Writes a JSON report to reports/brand-link-audit.json.
 *
 * Run: node scripts/audit-brand-links.mjs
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

const url = env.SUPABASE_URL || env.REACT_APP_SUPABASE_URL;
const key = env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_SECRET_KEY;

if (!url || !key) {
  console.error('Missing Supabase URL or service key in .env');
  process.exit(1);
}

const supabase = createClient(url, key);

const { data: brands, error: brandsError } = await supabase
  .from('brands')
  .select('id,slug,name_en,name_ar,is_active,sort_order,logo_url,starting_price_override')
  .order('sort_order', { ascending: true });
if (brandsError) throw brandsError;

const { data: products, error: productsError } = await supabase
  .from('products')
  .select('id,slug,name_en,name_ar,brand_id,section_id,is_active,base_price')
  .order('name_en');
if (productsError) throw productsError;

const brandById = new Map((brands || []).map((b) => [b.id, b]));
const productsByBrand = new Map();
const unlinked = [];
const brokenLinks = [];

for (const product of products || []) {
  if (!product.brand_id) {
    unlinked.push(product);
    continue;
  }
  const brand = brandById.get(product.brand_id);
  if (!brand) {
    brokenLinks.push(product);
    continue;
  }
  if (!productsByBrand.has(brand.id)) productsByBrand.set(brand.id, []);
  productsByBrand.get(brand.id).push(product);
}

const summary = {
  created_at: new Date().toISOString(),
  totals: {
    brands: brands?.length || 0,
    products: products?.length || 0,
    linked_products: (products?.length || 0) - unlinked.length - brokenLinks.length,
    unlinked_products: unlinked.length,
    broken_brand_links: brokenLinks.length,
  },
  brands: (brands || []).map((brand) => ({
    ...brand,
    product_count: (productsByBrand.get(brand.id) || []).length,
  })),
  unlinked_products: unlinked,
  broken_brand_links: brokenLinks,
  products_by_brand: Object.fromEntries(
    (brands || []).map((brand) => [
      brand.slug || brand.id,
      (productsByBrand.get(brand.id) || []).map((p) => ({
        id: p.id,
        slug: p.slug,
        name_en: p.name_en,
      })),
    ])
  ),
};

fs.mkdirSync('reports', { recursive: true });
fs.writeFileSync('reports/brand-link-audit.json', JSON.stringify(summary, null, 2));

console.log('Totals:', summary.totals);
console.log('\nBrands:');
for (const brand of summary.brands) {
  console.log(`- ${brand.slug || brand.id}: ${brand.product_count} products`);
}
console.log(`\nUnlinked products: ${unlinked.length}`);
for (const p of unlinked.slice(0, 40)) {
  console.log(`  * ${p.slug} | ${p.name_en}`);
}
if (unlinked.length > 40) console.log(`  ... and ${unlinked.length - 40} more`);
console.log(`\nBroken brand links: ${brokenLinks.length}`);
for (const p of brokenLinks.slice(0, 20)) {
  console.log(`  * ${p.slug} | ${p.name_en} | brand_id=${p.brand_id}`);
}
console.log('\nReport written to reports/brand-link-audit.json');
