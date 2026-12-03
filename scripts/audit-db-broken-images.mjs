import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

const env = Object.fromEntries(
  fs.readFileSync('.env', 'utf8').split(/\r?\n/).filter((l) => /^\s*[A-Za-z0-9_]+\s*=/.test(l)).map((l) => { const i = l.indexOf('='); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; })
);
const supabase = createClient(env.REACT_APP_SUPABASE_URL || env.SUPABASE_URL, env.REACT_APP_SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_SECRET_KEY);

const { data, error } = await supabase
  .from('products')
  .select('slug,name_en,image_url,image_hover_url,detail_images,brands:brand_id(slug,name_en)')
  .order('name_en');
if (error) { console.error(error.message); process.exit(1); }

const exists = (url) => {
  if (!url || !url.startsWith('/image/')) return true;
  let rel = url;
  try { rel = decodeURIComponent(url); } catch {}
  try { return fs.existsSync(path.join('public', rel.slice(1))); } catch { return false; }
};

let broken = 0;
for (const p of data) {
  const missing = [];
  if (!exists(p.image_url)) missing.push(p.image_url);
  if (!exists(p.image_hover_url)) missing.push(p.image_hover_url);
  for (const img of p.detail_images || []) if (!exists(img)) missing.push(img);
  if (missing.length) {
    broken += 1;
    console.log(JSON.stringify({ slug: p.slug, name: p.name_en, brand: p.brands?.slug || null, missing: [...new Set(missing)] }));
  }
}
console.error('broken:', broken, 'of', data.length);
