import fs from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const env = Object.fromEntries(
  fs.readFileSync('.env', 'utf8').split(/\r?\n/).filter((l) => /^\s*[A-Za-z0-9_]+\s*=/.test(l)).map((l) => { const i = l.indexOf('='); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; })
);
const supabase = createClient(env.REACT_APP_SUPABASE_URL || env.SUPABASE_URL, env.REACT_APP_SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_SECRET_KEY);

const FOLDER_TO_BRAND = {
  afnan: 'afnan',
  'al majed oud': 'al-majed-oud',
  assaf: 'assaf',
  ibraq: 'ibraq',
  'jean antoine': 'jean-antoine',
  match: 'match',
  rasasi: 'rasasi',
  reef: 'reef',
  lattafa: 'lattafa',
  'abdul samad al qurashi': 'al-qurashi',
  'al mas perfumes': 'al-mas',
  'dkhoon emirates': 'dkhoon-emirates',
  amarah: 'amarah',
  laverne: 'Laverne',
  "l'ador": 'lador',
  lithioo: 'lithioo',
  'arabian oud': 'arabian-oud',
  armaf: 'armaf',
  'al khitam': 'al-khitam',
  irth: 'irth',
  jadayel: 'jadayel',
  'lady sukoon': 'lady-sukoon',
  prestige: 'prestige',
  'laura mars': 'laura-mars',
  other: 'other',
  'arabiyat prestige': 'arabiyat-prestige',
};

const { data, error } = await supabase
  .from('products')
  .select('slug,name_en,image_url,brands:brand_id(slug,name_en)')
  .order('name_en');
if (error) { console.error(error.message); process.exit(1); }

const mismatches = [];
for (const p of data) {
  if (!p.brands?.slug || !p.image_url) continue;
  const m = p.image_url.match(/Perfume brands\/([^/]+)\//i);
  if (!m) continue;
  const folderBrand = FOLDER_TO_BRAND[m[1].toLowerCase()];
  if (!folderBrand) continue;
  const current = p.brands.slug.toLowerCase();
  const expected = folderBrand.toLowerCase();
  if (current !== expected && !(current === 'ibraq' && expected === 'ibraq')) {
    mismatches.push({ slug: p.slug, name: p.name_en, current, folder: m[1], expected, image: p.image_url });
  }
}
console.log('folder/brand mismatches:', mismatches.length);
for (const x of mismatches) console.log(JSON.stringify(x));
