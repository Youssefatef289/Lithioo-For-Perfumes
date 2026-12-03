/**
 * Idempotent brand product migration script for Lithioo Perfumes.
 *
 * Updates Supabase `products` (`brand_id`, `image_url`, `image_hover_url`, `detail_images`)
 * and moves image files on disk (in both `image/Perfume brands` and `public/image/Perfume brands`)
 * so that folder ownership and database ownership match 100%.
 *
 * Run: node --experimental-default-type=module scripts/migrate-products.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { normalizeProductKey } from '../src/utils/productMatching.js';
import { FOLDER_BY_BRAND_ID } from '../src/data/brandFolders.js';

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

const supabaseUrl = env.SUPABASE_URL || env.REACT_APP_SUPABASE_URL;
const supabaseKey =
  env.SUPABASE_SERVICE_ROLE_KEY ||
  env.SUPABASE_SECRET_KEY ||
  env.REACT_APP_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase URL or key in .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const IMAGE_ROOTS = [
  path.resolve('image/Perfume brands'),
  path.resolve('public/image/Perfume brands'),
];

const PLACEHOLDER_RE = /\/image\/products?\/product\.png$/i;

const cleanMatchKey = (name) => {
  const stripped = String(name || '')
    .replace(/\(\s*\d+\s*ml\s*\)/gi, ' ')
    .replace(/\b\d+\s*ml\b/gi, ' ')
    .replace(/\b\d{3,5}\s*(?:egp|le|ج|جنيه)?\b/gi, ' ')
    .replace(/[-_]+/g, ' ')
    .trim();
  return normalizeProductKey(stripped) || normalizeProductKey(name);
};

const extractFolderAndFile = (url) => {
  if (!url || PLACEHOLDER_RE.test(url)) return null;
  const match = String(url).match(/\/image\/Perfume brands\/([^/]+)\/(.+)$/i);
  if (!match) return null;
  try {
    return {
      folder: decodeURIComponent(match[1]),
      file: decodeURIComponent(match[2]),
    };
  } catch {
    return { folder: match[1], file: match[2] };
  }
};

const moveOrRemoveFileInRoots = (sourceFolder, fileName, targetFolder) => {
  let changed = false;
  for (const root of IMAGE_ROOTS) {
    if (!fs.existsSync(root)) continue;
    const srcPath = path.join(root, sourceFolder, fileName);
    if (!fs.existsSync(srcPath)) continue;

    if (targetFolder) {
      const targetDir = path.join(root, targetFolder);
      if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true });
      const dstPath = path.join(targetDir, fileName);
      if (fs.existsSync(dstPath)) {
        fs.unlinkSync(srcPath);
      } else {
        fs.renameSync(srcPath, dstPath);
      }
      changed = true;
    } else {
      fs.unlinkSync(srcPath);
      changed = true;
    }
  }
  return changed;
};

const moveMatchingFilesAcrossRoots = (sourceFolders, filePattern, targetFolder) => {
  let movedCount = 0;
  for (const sourceFolder of sourceFolders) {
    if (targetFolder && sourceFolder.toLowerCase() === targetFolder.toLowerCase()) continue;
    for (const root of IMAGE_ROOTS) {
      const srcDir = path.join(root, sourceFolder);
      if (!fs.existsSync(srcDir)) continue;
      const entries = fs.readdirSync(srcDir, { withFileTypes: true });
      for (const entry of entries) {
        if (!entry.isFile()) continue;
        if (!filePattern.test(entry.name)) continue;
        const srcPath = path.join(srcDir, entry.name);
        if (targetFolder) {
          const dstDir = path.join(root, targetFolder);
          if (!fs.existsSync(dstDir)) fs.mkdirSync(dstDir, { recursive: true });
          const dstPath = path.join(dstDir, entry.name);
          if (fs.existsSync(dstPath)) {
            fs.unlinkSync(srcPath);
          } else {
            fs.renameSync(srcPath, dstPath);
          }
          movedCount++;
        } else {
          fs.unlinkSync(srcPath);
          movedCount++;
        }
      }
    }
  }
  return movedCount;
};

const repointUrl = (url, targetFolder) => {
  if (!url || PLACEHOLDER_RE.test(url)) return url;
  const parsed = extractFolderAndFile(url);
  if (!parsed) return url;
  if (!targetFolder) return null;
  return `/image/Perfume brands/${targetFolder}/${parsed.file}`;
};

const MIGRATIONS = [
  // A) FROM ASSAF TO AL MAJED OUD
  {
    name: 'Boisee - Classic Collection',
    from: 'assaf',
    to: 'al-majed-oud',
    sourceFolders: ['Assaf'],
    filePattern: /^boisee\b/i,
  },
  {
    name: 'Noir - Classic Collection',
    from: 'assaf',
    to: 'al-majed-oud',
    sourceFolders: ['Assaf'],
    filePattern: /^noir\b/i,
  },
  // B) FROM ASSAF TO JEAN ANTOINE
  {
    name: 'Miracle Eau De Parfum',
    from: 'assaf',
    to: 'jean-antoine',
    sourceFolders: ['Assaf'],
    filePattern: /^miracle\b/i,
  },
  // C) FROM ASSAF - REMOVE ONLY
  {
    name: 'Aventus Black Elixir (200ml)',
    from: 'assaf',
    to: null,
    remove: true,
    sourceFolders: ['Assaf'],
    filePattern: /أفينتوس|aventus/i,
  },
  // D) FROM IBRAQ TO ABDUL SAMAD AL QURASHI
  {
    name: 'Satin Body Oud',
    from: 'ibraq',
    to: 'al-qurashi',
    sourceFolders: ['Ibraq'],
    filePattern: /^satin[\s_-]+body[\s_-]+oud/i,
  },
  {
    name: 'Tobacco Body Oud',
    from: 'ibraq',
    to: 'al-qurashi',
    sourceFolders: ['Ibraq'],
    filePattern: /^tobac+o[\s_-]+body[\s_-]+oud/i,
  },
  {
    name: 'Body Oud Cardamom',
    from: 'ibraq',
    to: 'al-qurashi',
    sourceFolders: ['Ibraq'],
    filePattern: /^body[\s_-]+oud[\s_-]+cardamom/i,
  },
  {
    name: 'Cedar of Lebanon',
    from: 'ibraq',
    to: 'al-qurashi',
    sourceFolders: ['Ibraq'],
    filePattern: /^cedar[\s_-]+of[\s_-]+lebanon/i,
  },
  {
    name: 'Black Star',
    from: 'ibraq',
    to: 'al-qurashi',
    sourceFolders: ['Ibraq'],
    filePattern: /^black[\s_-]+star/i,
  },
  {
    name: 'al-khitam-musk',
    displayName: 'Al Khitam Musk',
    from: 'ibraq',
    to: 'al-qurashi',
    sourceFolders: ['Ibraq', 'Al Khitam'],
    filePattern: /^al[\s_-]+khitam[\s_-]+musk/i,
  },
  // E) ADD / ENSURE INSIDE ABDUL SAMAD AL QURASHI
  {
    name: 'Hair Length Oil',
    from: null,
    to: 'al-qurashi',
    sourceFolders: ['Jadayel'],
    filePattern: /hair[\s_-]+length[\s_-]+oil/i,
  },
  {
    name: 'Ranet Khalkhal',
    from: 'al-qurashi',
    to: 'al-qurashi',
    sourceFolders: ['Ibraq'],
    filePattern: /^ranet[\s_-]+khalkhal/i,
  },
  // F) MOVE TO AL MAJED OUD
  {
    name: 'Prestige Ruby',
    from: 'prestige',
    to: 'al-majed-oud',
    sourceFolders: ['Prestige'],
    filePattern: /^prestige[\s_-]+(?:ruby|black[\s_-]+perfume)/i,
  },
  {
    name: 'SEKOON',
    from: 'lady-sukoon',
    to: 'al-majed-oud',
    sourceFolders: ['Lady Sukoon'],
    filePattern: /^(?:lady[\s_-]+)?sukoon|^sekoon/i,
  },
  {
    name: 'Box Prestige Ruby and Prestige Pearl',
    from: null,
    to: 'al-majed-oud',
    sourceFolders: ['Prestige'],
    filePattern: /^prestige[\s_-]+ruby/i,
  },
  {
    name: 'Serious',
    from: 'prestige',
    to: 'al-majed-oud',
    sourceFolders: ['Prestige'],
    filePattern: /^serious/i,
  },
];

const findMatchingProducts = (products, targetName) => {
  const targetKey = cleanMatchKey(targetName);
  return products.filter((p) => {
    const pKey = cleanMatchKey(p.name_en);
    if (!pKey) return false;
    if (pKey === targetKey) return true;
    // Do NOT merge Ranet Khalkhal and Ranat Khalkhal
    if (
      (targetKey === 'ranet khalkhal' && pKey === 'ranat khalkhal') ||
      (targetKey === 'ranat khalkhal' && pKey === 'ranet khalkhal')
    ) {
      return false;
    }
    // Check slug match for hyphenated queries like al-khitam-musk
    if (normalizeProductKey(p.slug) === targetKey) return true;
    return false;
  });
};

async function run() {
  const { data: brands, error: bErr } = await supabase
    .from('brands')
    .select('id, slug, name_en')
    .eq('is_active', true);

  if (bErr) {
    console.error('Error loading brands:', bErr.message);
    process.exit(1);
  }

  const slugToId = {};
  const idToSlug = {};
  for (const b of brands) {
    slugToId[b.slug.toLowerCase()] = b.id;
    idToSlug[b.id] = b.slug;
  }

  const { data: products, error: pErr } = await supabase
    .from('products')
    .select('id, slug, name_en, brand_id, image_url, image_hover_url, detail_images, is_active')
    .eq('is_active', true);

  if (pErr) {
    console.error('Error fetching products:', pErr.message);
    process.exit(1);
  }

  console.log(`Loaded ${brands.length} brands and ${products.length} active products.\n`);

  const summary = [];

  for (const m of MIGRATIONS) {
    const label = m.displayName || m.name;
    const targetSlug = m.to;
    const targetBrandId = targetSlug ? slugToId[targetSlug.toLowerCase()] : null;
    const targetFolder = targetSlug ? FOLDER_BY_BRAND_ID[targetSlug] : null;

    if (targetSlug && (!targetBrandId || !targetFolder)) {
      console.error(`Unknown target brand slug or folder: ${targetSlug}`);
      continue;
    }

    // Move/remove matching gallery files on disk first (covers gallery-only products too)
    const filesMovedOnDisk = moveMatchingFilesAcrossRoots(
      m.sourceFolders || [],
      m.filePattern,
      targetFolder
    );

    const matches = findMatchingProducts(products, m.name);

    if (matches.length === 0) {
      const status = filesMovedOnDisk > 0 ? 'MOVED (gallery files only; DB NOT_FOUND)' : 'NOT_FOUND';
      summary.push({
        product: label,
        source: m.from || '-',
        target: m.remove ? 'REMOVED' : targetSlug,
        status,
      });
      console.log(`[${status}] ${label} (from: ${m.from || 'any'} -> ${m.remove ? 'REMOVE' : targetSlug})`);
      continue;
    }

    // If multiple DB rows match, prefer one already in target or highest image count
    let canonical = matches.find((p) => p.brand_id === targetBrandId) || matches[0];
    const extras = matches.filter((p) => p.id !== canonical.id);

    // Merge detail images from extras if any, and drop extras from source brand
    const mergedDetails = new Set(Array.isArray(canonical.detail_images) ? canonical.detail_images : []);
    for (const extra of extras) {
      if (Array.isArray(extra.detail_images)) {
        extra.detail_images.forEach((u) => mergedDetails.add(u));
      }
      if (extra.brand_id !== targetBrandId) {
        await supabase.from('products').update({ brand_id: null, is_active: false }).eq('id', extra.id);
      }
    }

    const oldBrandSlug = canonical.brand_id ? idToSlug[canonical.brand_id] || canonical.brand_id : 'null';

    if (m.remove) {
      // Move/delete any image files referenced by the DB row inside source folders
      const allUrls = [
        canonical.image_url,
        canonical.image_hover_url,
        ...mergedDetails,
      ].filter(Boolean);
      let removedFiles = filesMovedOnDisk;
      for (const u of allUrls) {
        const parsed = extractFolderAndFile(u);
        if (parsed && (m.sourceFolders || []).some((sf) => sf.toLowerCase() === parsed.folder.toLowerCase())) {
          if (moveOrRemoveFileInRoots(parsed.folder, parsed.file, null)) removedFiles++;
        }
      }

      const needsDbUpdate =
        canonical.brand_id !== null ||
        (canonical.image_url && !PLACEHOLDER_RE.test(canonical.image_url)) ||
        canonical.image_hover_url !== null ||
        (Array.isArray(canonical.detail_images) && canonical.detail_images.length > 0);

      if (needsDbUpdate) {
        const { error: uErr } = await supabase
          .from('products')
          .update({
            brand_id: null,
            image_url: '/image/products/product.png',
            image_hover_url: null,
            detail_images: [],
          })
          .eq('id', canonical.id);
        if (uErr) throw uErr;
        summary.push({ product: label, source: oldBrandSlug, target: 'REMOVED', status: 'REMOVED' });
        console.log(`[REMOVED] ${label} (was ${oldBrandSlug}, files removed: ${removedFiles})`);
      } else {
        summary.push({ product: label, source: oldBrandSlug, target: 'REMOVED', status: 'ALREADY_CORRECT' });
        console.log(`[ALREADY_CORRECT] ${label} (already removed from Assaf)`);
      }
      continue;
    }

    // Move any referenced files from old folders to targetFolder
    const allUrls = [
      canonical.image_url,
      canonical.image_hover_url,
      ...mergedDetails,
    ].filter(Boolean);

    for (const u of allUrls) {
      const parsed = extractFolderAndFile(u);
      if (parsed && parsed.folder.toLowerCase() !== targetFolder.toLowerCase()) {
        moveOrRemoveFileInRoots(parsed.folder, parsed.file, targetFolder);
      }
    }

    const newImageUrl = repointUrl(canonical.image_url, targetFolder);
    const newHoverUrl = repointUrl(canonical.image_hover_url, targetFolder);
    const newDetailImages = [...mergedDetails]
      .map((u) => repointUrl(u, targetFolder))
      .filter(Boolean);

    const sameBrand = canonical.brand_id === targetBrandId;
    const sameImg = newImageUrl === canonical.image_url;
    const sameHover = newHoverUrl === canonical.image_hover_url;
    const sameDetails =
      JSON.stringify(newDetailImages) === JSON.stringify(canonical.detail_images || []);

    if (sameBrand && sameImg && sameHover && sameDetails && filesMovedOnDisk === 0) {
      summary.push({
        product: label,
        source: oldBrandSlug,
        target: targetSlug,
        status: 'ALREADY_CORRECT',
      });
      console.log(`[ALREADY_CORRECT] ${label} -> ${targetSlug}`);
    } else {
      const { error: uErr } = await supabase
        .from('products')
        .update({
          brand_id: targetBrandId,
          image_url: newImageUrl,
          image_hover_url: newHoverUrl,
          detail_images: newDetailImages,
        })
        .eq('id', canonical.id);

      if (uErr) throw uErr;
      summary.push({
        product: label,
        source: oldBrandSlug,
        target: targetSlug,
        status: 'MOVED',
      });
      console.log(`[MOVED] ${label}: ${oldBrandSlug} -> ${targetSlug} (folder: ${targetFolder})`);
    }
  }

  console.log('\n=== SUMMARY TABLE ===');
  console.table(summary);
}

run().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
