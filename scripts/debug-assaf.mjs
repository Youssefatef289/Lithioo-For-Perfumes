import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { buildBrandProducts } from '../src/utils/brandPageProducts.js';
import { normalizeProductKey } from '../src/utils/productMatching.js';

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

const folder = 'Assaf';
const files = fs.readdirSync(path.join('image/Perfume brands', folder)).filter((f) => /\.(png|jpe?g|webp)$/i.test(f));
const galleryProducts = files.map((f) => ({ name: f.replace(/\.[^.]+$/, '').replace(/\s*\(\d+\)\s*$/, ''), images: [`/image/Perfume brands/${folder}/${f}`], price: null }));

const cards = buildBrandProducts({ brand: { id: 'assaf', name: 'Assaf' }, productsList, galleryProducts });
for (const card of cards) {
  const isGallery = String(card.id).startsWith('brand-gallery');
  console.log(`${isGallery ? 'G' : 'C'} | ${card.nameEn || card.name} | key=${JSON.stringify(normalizeProductKey(card.nameEn || card.name))}`);
}
