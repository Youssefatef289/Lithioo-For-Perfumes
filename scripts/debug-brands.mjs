import { createClient } from '@supabase/supabase-js';

const env = Object.fromEntries(
  fs.readFileSync('.env', 'utf8').split(/\r?\n/).filter((l) => /^\s*[A-Za-z0-9_]+\s*=/.test(l)).map((l) => {
    const i = l.indexOf('=');
    return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
  })
);

const supabase = createClient(
  env.REACT_APP_SUPABASE_URL || env.SUPABASE_URL,
  env.REACT_APP_SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_SECRET_KEY
);

;(async () => {
  const { data: brands, error } = await supabase
    .from('brands')
    .select('id, slug, name_en')
    .eq('is_active', true);
  
  if (error) { console.error(error.message); return; }
  
  // Create mapping: slug -> id
  const slugToId = {};
  const idToSlug = {};
  
  for (const b of brands) {
    slugToId[b.slug.toLowerCase()] = b.id;
    idToSlug[b.id] = b.slug;
    console.log(`${b.slug} => ${b.id} (${b.name_en})`);
  }
  
  // Now fetch products with brand info
  const { data: products, error: prodError } = await supabase
    .from('products')
    .select('slug, name_en, brand_id')
    .eq('is_active', true);
  
  if (prodError) { console.error(prodError.message); return; }
  
  console.log(`\nFetched ${products.length} products`);
  
  // Show products with their brand names
  for (const p of products.slice(0, 20)) {
    const brandSlug = idToSlug[p.brand_id] || 'null';
    console.log(`${p.slug} | ${p.name_en} | brand: ${brandSlug}`);
  }
  
  // Show count per brand
  const brandCounts = {};
  for (const p of products) {
    const bid = p.brand_id || 'null';
    brandCounts[bid] = (brandCounts[bid] || 0) + 1;
  }
  
  console.log('\nProducts per brand:');
  for (const [bid, count] of Object.entries(brandCounts)) {
    const slug = idToSlug[bid] || 'unknown';
    console.log(`  ${slug}: ${count}`);
  }
  
})();

import fs from 'node:fs';
