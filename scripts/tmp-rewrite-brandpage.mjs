import fs from 'node:fs';

const file = 'src/pages/BrandPage.js';
let source = fs.readFileSync(file, 'utf8');
const lines = source.split(/\r?\n/);

// Remove the helper block (kept in src/utils/brandPageProducts.js).
const start = lines.findIndex((line) => line.startsWith('/** Lower-case, punctuation-insensitive'));
const end = lines.findIndex((line) => line.startsWith('const BrandPage = () => {'));
if (start === -1 || end === -1) throw new Error('markers not found');
const head = lines.slice(0, start);
const tail = lines.slice(end);
source = [...head, ...tail].join('\n');

// Replace the inline memo body with the shared builder.
const memoStart = source.indexOf('  const brandProducts = useMemo(() => {');
const memoEndMarker = '  }, [brand, productsList]);';
const memoEnd = source.indexOf(memoEndMarker);
if (memoStart === -1 || memoEnd === -1) throw new Error('memo markers not found');

const replacement = [
  '  const brandProducts = useMemo(() => {',
  '    if (!brand) return [];',
  '    return buildBrandProducts({',
  '      brand,',
  '      productsList,',
  '      galleryProducts: getBrandGalleryProducts(brand.id) || [],',
  '    });',
  '  }, [brand, productsList]);',
].join('\n');

source = source.slice(0, memoStart) + replacement + source.slice(memoEnd + memoEndMarker.length);
source = source.replace(/\n{3,}/g, '\n\n');
fs.writeFileSync(file, source);
console.log('rewritten', file);
