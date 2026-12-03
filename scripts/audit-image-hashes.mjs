import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = path.resolve('image/Perfume brands');
const rows = [];
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full);
    else if (/\.(png|jpe?g|webp|avif)$/i.test(e.name)) {
      const buf = fs.readFileSync(full);
      rows.push({
        folder: path.relative(ROOT, dir).split(path.sep)[0],
        rel: path.relative(ROOT, full),
        size: buf.length,
        hash: crypto.createHash('sha1').update(buf).digest('hex'),
      });
    }
  }
}
walk(ROOT);

const groups = new Map();
for (const r of rows) {
  if (!groups.has(r.hash)) groups.set(r.hash, []);
  groups.get(r.hash).push(r);
}
const dups = [...groups.values()].filter((g) => g.length > 1);
console.log('files:', rows.length, 'unique:', groups.size, 'dup groups:', dups.length, 'redundant files:', rows.length - groups.size);
let withinFolder = 0;
let acrossFolder = 0;
for (const g of dups) {
  const folders = new Set(g.map((x) => x.folder));
  if (folders.size === 1) withinFolder += 1;
  else acrossFolder += 1;
}
console.log('dup groups within one folder:', withinFolder, '| across folders:', acrossFolder);
fs.writeFileSync(path.resolve('reports/image-hash-duplicates.json'), JSON.stringify(dups, null, 2));
