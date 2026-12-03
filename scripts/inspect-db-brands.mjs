import fs from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const env = Object.fromEntries(
  fs
    .readFileSync('.env', 'utf8')
    .split(/\r?\n/)
    .filter((line) => /^\s*[A-Za-z0-9_]+\s*=/.test(line))
    .map((line) => {
      const i = line.indexOf('=');
      return [line.slice(0, i).trim(), line.slice(i + 1).trim()];
    })
);

const url = env.REACT_APP_SUPABASE_URL || env.SUPABASE_URL;
const key = env.REACT_APP_SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(url, key);

const { data, error } = await supabase
  .from('products')
  .select('id,slug,name_en,brands:brand_id(id,slug,name_en),is_active')
  .order('name_en');

if (error) {
  console.error('ERR', error.message);
  process.exit(1);
}

console.log('total products:', data.length);
const byBrand = new Map();
for (const p of data) {
  const slug = p.brands?.slug || '(none)';
  if (!byBrand.has(slug)) byBrand.set(slug, []);
  byBrand.get(slug).push(p);
}
for (const [slug, list] of [...byBrand].sort((a, b) => a[0].localeCompare(b[0]))) {
  console.log(`\n[${slug}] ${list.length}`);
  for (const p of list) console.log('  -', p.name_en, '|', p.slug);
}

// duplicate names within a brand
for (const [slug, list] of byBrand) {
  const seen = new Map();
  for (const p of list) {
    const k = p.name_en.toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/g, ' ').trim();
    seen.set(k, [...(seen.get(k) || []), p.name_en]);
  }
  const dups = [...seen.values()].filter((v) => v.length > 1);
  if (dups.length) console.log(`\n[DUPLICATE] ${slug}`, JSON.stringify(dups));
}
