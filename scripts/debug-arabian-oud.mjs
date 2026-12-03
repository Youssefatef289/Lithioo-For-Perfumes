import fs from 'node:fs';
import { createClient } from '@supabase/supabase-js';
const env = Object.fromEntries(fs.readFileSync('.env','utf8').split(/\r?\n/).filter(l=>/^\s*[A-Za-z0-9_]+\s*=/.test(l)).map(l=>{const i=l.indexOf('=');return [l.slice(0,i).trim(),l.slice(i+1).trim()];}));
const supabase = createClient(env.REACT_APP_SUPABASE_URL || env.SUPABASE_URL, env.REACT_APP_SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_SECRET_KEY);
const { data } = await supabase.from('products').select('slug,name_en,image_url,brands:brand_id(slug,name_en)').eq('is_active', true).eq('brands.slug', 'arabian-oud');
console.log('rows', data.length);
for (const row of data) console.log(JSON.stringify({ slug: row.slug, name: row.name_en, image: row.image_url }));
