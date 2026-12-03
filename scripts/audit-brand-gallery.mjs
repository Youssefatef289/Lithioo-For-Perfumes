/**
 * Audit the "image/Perfume brands" tree:
 *  - groups images the same way getBrandGalleryProducts() does (duplicate cards)
 *  - detects the same product stored under a different naming style (slug vs title)
 *  - flags files that mention another brand
 *
 * Usage: node scripts/audit-brand-gallery.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve('image/Perfume brands');

const BRAND_TOKENS = {
  afnan: ['afnan'],
  assaf: ['assaf', 'arrogate', 'arrogant'],
  reef: ['reef'],
  'arabian-oud': ['arabian oud', 'arabianoud'],
  ibraq: ['ibraq', 'abraq', 'ibraheem al qurashi', 'ibrahim al qurashi', 'ibraheem al.qurashi', 'ibrahim al-qurashi'],
  rasasi: ['rasasi', 'hawas'],
  lattafa: ['lattafa'],
  'al-majed-oud': ['al majed oud', 'almajed oud', 'al-majed-oud', 'majed'],
  'al-qurashi': ['abdul samad al qurashi', 'abdulsamad al qurashi', 'abdul samad alqurashi'],
  'dkhoon-emirates': ['dkhoon', 'dakhoon', 'دخون'],
  amarah: ['amarah'],
  'jean-antoine': ['jean antoine', 'elviera'],
  Laverne: ['laverne'],
  match: ['match'],
  armaf: ['armaf', 'club de nuit'],
  'arabiyat-prestige': ['arabiyat prestige', 'arabiyat', 'prestige'],
  irth: ['irth'],
  jadayel: ['jadayel'],
  'lady-sukoon': ['sukoon'],
  'laura-mars': ['laura mars'],
  'al-khitam': ['khitam'],
  lithioo: ['lithioo'],
  "l'ador": ["l'ador", "lador"],
  'al-mas': ['al mas'],
};

const stripExt = (f) => f.replace(/\.[^.]+$/, '');

const currentKey = (fileName) =>
  stripExt(fileName)
    .replace(/\s*\(\s*\d+\s*\)\s*(?:\d{3,4}\s*(?:egp|ج)?)?$/gi, '')
    .replace(/(?:\d{3,4}\s*(?:egp|ج)?)\s*\(\s*\d+\s*\)$/gi, '')
    .replace(/\s*\(\s*\d+\s*\)\s*$/g, '')
    .replace(/[\s\-_#]+(\d+|[a-z])\s*$/gi, '')
    .replace(/[\s\-_#]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

/** Aggressive key: slug-friendly, removes size/price/fillers/brand words. */
const fuzzyKey = (fileName, brandId) => {
  let s = stripExt(fileName)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[Øø]/g, 'o')
    .toLowerCase();

  // remove trailing copy indices "(1)" / "-1" / "_1"
  s = s
    .replace(/\s*\(\s*\d+\s*\)\s*/g, ' ')
    .replace(/[-_]\s*\d+\s*$/g, ' ')
    .replace(/\b(?:copy|photo|image)\s*\d*\b/g, ' ');

  // remove price-ish numbers
  s = s.replace(/\b\d{3,5}\s*(?:egp|ج|جنيه)?\b/g, ' ');
  s = s.replace(/(?:^|[^0-9])\d{3,5}(?:\s*egp)?(?![a-z0-9])/gi, ' ');

  // remove sizes
  s = s.replace(/\b\d+\s*(?:ml|m\s*l|مل|ملى)\b/gi, ' ');
  s = s.replace(/\b\d+\s*x\s*\d+\s*(?:ml)?\b/gi, ' ');

  // remove filler words
  s = s
    .replace(
      /\b(?:edp|eau de parfum|eau de perfume|eau de toilette|extrait de parfum|extrait|parfum|perfume|fragrance|long lasting|long-lasting|luxury|luxurious|premium|gift set|gift|set|collection|box|package|for men|for women|for unisex|unisex|men|women|from|by)\b/gi,
      ' '
    )
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // remove brand words
  const tokens = [
    brandId?.toLowerCase().replace(/[-']/g, ' '),
    ...(BRAND_TOKENS[brandId] || []),
  ].filter(Boolean);
  for (const t of tokens) {
    s = s.replace(new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi'), ' ');
  }

  s = s.replace(/\b(?:assaf|ibraq|abraq|reef|afnan|rasasi|lattafa|armaf)\b/g, ' ');
  return s.replace(/\s+/g, ' ').trim();
};

const folders = fs
  .readdirSync(ROOT, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name);

const report = { duplicates: {}, fuzzyDuplicates: {}, crossBrand: {}, totals: {} };

for (const folder of folders) {
  const files = fs
    .readdirSync(path.join(ROOT, folder), { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile() && /\.(png|jpe?g|webp)$/i.test(d.name))
    .map((d) => path.relative(path.join(ROOT, folder), path.join(d.parentPath || d.path, d.name)));

  if (files.length === 0) continue;
  report.totals[folder] = files.length;

  const byKey = new Map();
  const byFuzzy = new Map();
  for (const rel of files) {
    const base = path.basename(rel);
    const k = currentKey(base);
    const f = fuzzyKey(base, folder);
    if (!byKey.has(k)) byKey.set(k, []);
    byKey.get(k).push(rel);
    if (f) {
      if (!byFuzzy.has(f)) byFuzzy.set(f, []);
      byFuzzy.get(f).push(rel);
    }
  }

  const dup = [...byKey.entries()].filter(([, list]) => list.length > 1);
  if (dup.length) report.duplicates[folder] = dup;

  const fuzzyDup = [...byFuzzy.entries()].filter(([, list]) => new Set(list.map((x) => currentKey(x))).size > 1);
  if (fuzzyDup.length) report.fuzzyDuplicates[folder] = fuzzyDup;

  // cross-brand check
  const cross = [];
  for (const rel of files) {
    const low = ` ${stripExt(path.basename(rel)).toLowerCase()} `;
    for (const [brand, tokens] of Object.entries(BRAND_TOKENS)) {
      if (brand.toLowerCase() === folder.toLowerCase()) continue;
      for (const token of tokens) {
        if (token.length < 4 && !/[^\w]/.test(token)) continue;
        if (low.includes(` ${token} `) || low.includes(` ${token}`)) {
          cross.push({ file: rel, mentions: brand, token });
          break;
        }
      }
    }
  }
  if (cross.length) report.crossBrand[folder] = cross;
}

fs.writeFileSync(path.resolve('reports/brand-gallery-audit.json'), JSON.stringify(report, null, 2));
console.log('Folders:', Object.keys(report.totals).length, 'Files:', Object.values(report.totals).reduce((a, b) => a + b, 0));
console.log('Folders with exact duplicate cards:', Object.keys(report.duplicates).length);
console.log('Folders with title-vs-slug duplicates:', Object.keys(report.fuzzyDuplicates).length);
console.log('Folders with cross-brand files:', Object.keys(report.crossBrand).length);
for (const [f, v] of Object.entries(report.duplicates)) console.log(`  dup ${f}: ${v.length} groups`);
for (const [f, v] of Object.entries(report.fuzzyDuplicates)) console.log(`  fuzzy ${f}: ${v.length} groups`);
for (const [f, v] of Object.entries(report.crossBrand)) console.log(`  cross ${f}: ${v.length} files`);
