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
  const names = ['Cedar of Lebanon', 'Tobacco Body Oud', 'Body Oud Cardamom', 'Black Star', 'Al Khitam Musk', 'Satin Body Oud'];
  
  for (const n of names) {
    const { data, error } = await supabase
      .from('products')
      .select('slug, name_en, brand_id')
      .eq('is_active', true)
      .eq('name_en', n);
    
    if (error) {
      console.error(`Error querying ${n}:`, error.message);
    } else {
      console.log(`${n}: ${data.length} products, brand_id = ${data[0]?.brand_id}`);
      if (data[0]) {
        // Get brand name
        const { data: brand } = await supabase
          .from('brands')
          .select('slug, name_en')
          .eq('is_active', true)
          .eq('id', data[0].brand_id)
          .single();
        console.log(`   -> Brand: ${brand?.slug} (${brand?.name_en})`);
      }
    }
  }
  
})();

import fs from 'node:fs';
