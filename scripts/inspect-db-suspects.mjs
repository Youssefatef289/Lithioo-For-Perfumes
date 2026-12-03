import fs from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const env = Object.fromEntries(
  fs.readFileSync('.env', 'utf8').split(/\r?\n/).filter((l) => /^\s*[A-Za-z0-9_]+\s*=/.test(l)).map((l) => { const i = l.indexOf('='); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; })
);
const supabase = createClient(env.REACT_APP_SUPABASE_URL || env.SUPABASE_URL, env.REACT_APP_SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_SECRET_KEY);

const slugs = ['original-138','original-129','original-147','original-132','original-116','original-121','original-143','original-127','original-126','original-147','original-146','nd-assaf-triple-aura-set','nd-assaf-wild-colt','nd-lattafa-oud-mood','nd-assaf-box-rouge-pink','special-102','original-135'];
const { data, error } = await supabase.from('products').select('slug,name_en,brand_id,brands:brand_id(id,slug,name_en)').in('slug', slugs);
if (error) { console.error(error.message); process.exit(1); }
for (const p of data) console.log(JSON.stringify(p));
