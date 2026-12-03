import fs from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const env = Object.fromEntries(
  fs.readFileSync('.env', 'utf8').split(/\r?\n/).filter((l) => /^\s*[A-Za-z0-9_]+\s*=/.test(l)).map((l) => { const i = l.indexOf('='); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; })
);
const supabase = createClient(env.REACT_APP_SUPABASE_URL || env.SUPABASE_URL, env.REACT_APP_SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_SECRET_KEY);

const { data, error } = await supabase
  .from('products')
  .select('slug,name_en,image_url,brands:brand_id(slug,name_en)')
  .in('brands.slug', ['al-majed-oud', 'assaf', 'ibraq', 'arabian-oud', 'rasasi'])
  .order('name_en');
if (error) { console.error(error.message); process.exit(1); }
for (const p of data) {
  const m = (p.image_url || '').match(/Perfume brands\/([^/]+)\//i);
  console.log([p.brands?.slug, m ? m[1] : '-', p.name_en, p.image_url || ''].join(' | '));
}
