/** Cross-brand + duplicate audit across brand folders. */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve('image/Perfume brands');

const BRAND_NAME_TOKENS = {
  afnan: ['afnan'],
  assaf: ['assaf'],
  reef: ['reef', 'rif arab', 'rif-arab'],
  'arabian-oud': ['arabian oud', 'arabian-oud'],
  ibraq: ['ibraq', 'abraq', 'ibraheem al qurashi', 'ibrahim al qurashi', 'ibraheem al.qurashi', 'ibrahim al-qurashi'],
  rasasi: ['rasasi', 'hawas'],
  lattafa: ['lattafa'],
  'al-majed-oud': ['al majed oud', 'al-majed-oud', 'majed oud'],
  'al-qurashi': ['abdul samad al qurashi', 'abdul samad alqurashi', 'abdulsamad'],
  'dkhoon-emirates': ['dkhoon', 'dukhoon', 'dakhoon', 'دخون'],
  amarah: ['amarah'],
  'jean-antoine': ['jean antoine', 'jean-antoine'],
  Laverne: ['laverne'],
  match: ['match'],
  armaf: ['armaf', 'club de nuit'],
  'arabiyat-prestige': ['arabiyat prestige', 'arabiyat-prestige', 'arabiyat'],
  irth: ['irth'],
  jadayel: ['jadayel'],
  'lady-sukoon': ['lady sukoon', 'sukoon'],
  'laura-mars': ['laura mars', 'splandid'],
  'al-khitam': ['al khitam', 'khitam'],
  lithioo: ['lithioo'],
  "l'ador": ["l'ador", 'lador'],
  'al-mas': ['al mas'],
  prestige: ['prestige black', 'prestige ruby', 'prestige-black', 'prestige-ruby'],
};

const stripExt = (f) => f.replace(/\.[^.]+$/, '');

const key = (fileName) => {
  let s = stripExt(fileName)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s*\(\s*\d+\s*\)\s*$/g, '')
    .replace(/[-_]\s*\d+\s*$/g, '')
    .replace(/\b\d{3,5}\s*(?:egp|ج)?\b/g, ' ')
    .replace(/\b\d+\s*(?:ml|m\s*l|مل)\b/g, ' ')
    .replace(/\b(?:edp|eau de parfum|eau de perfume|extrait de parfum|perfume|parfum|fragrance|for men|for women|for unisex|unisex|gift set|set|box|collection|by)\b/g, ' ')
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return s;
};

const filesByFolder = new Map();
for (const folder of fs.readdirSync(ROOT, { withFileTypes: true }).filter((d) => d.isDirectory())) {
  const files = fs.readdirSync(path.join(ROOT, folder.name), { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile() && /\.(png|jpe?g|webp)$/i.test(d.name))
    .map((d) => ({ name: d.name, key: key(d.name) }));
  filesByFolder.set(folder.name, files);
}

const keyOwner = new Map();
for (const [folder, files] of filesByFolder) {
  for (const f of files) {
    if (!f.key || f.key.length < 4) continue;
    if (!keyOwner.has(f.key)) keyOwner.set(f.key, new Set());
    keyOwner.get(f.key).add(folder);
  }
}

for (const [folder, files] of filesByFolder) {
  const lines = [];
  for (const f of files) {
    const owners = [...(keyOwner.get(f.key) || [])].filter((o) => o !== folder);
    if (owners.length) lines.push(`DUP in ${owners.join(', ')} :: ${f.name}`);
    const low = ` ${stripExt(f.name).toLowerCase()} `;
    for (const [brand, tokens] of Object.entries(BRAND_NAME_TOKENS)) {
      const brandFolder = brand === 'Laverne' ? 'Laverne' : brand;
      if (brandFolder.toLowerCase() === folder.toLowerCase()) continue;
      const hit = tokens.find((t) => low.includes(` ${t} `) || low.includes(` ${t}`));
      if (hit) lines.push(`BRAND ${brand} (${hit}) :: ${f.name}`);
    }
  }
  if (lines.length) {
    console.log(`\n=== ${folder}`);
    lines.forEach((l) => console.log(l));
  }
}
