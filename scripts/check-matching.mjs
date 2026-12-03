import * as m from '../src/utils/productMatching.js';
import * as b from '../src/data/brands.js';

const pairs = [
  ['Blue Diamond Aqua', 'Blue Diamond Aqua Eau De Perfume 150ml'],
  ['Grey Pearl Diamond', 'GREY PEARL DIAMOND EDP BY IBRAHEEM AL QURASHI for Unisex - Luxury 150 ML'],
  ['Pink Diamond Sakura', 'Ibraheem Al Qurashi Pink Diamond Sakura For Women EDP 150ml'],
  ['Musk Abazh', 'IBRAHEEM AL.QURASHI MUSK ABAZH POMEGRANATE BY IBRAHIM AL QURASHI'],
  ['Musk Al Fajr', 'Musk Al Fajr by Ibraheem Al Qurashi Eau de Parfum EDP For Unisex - 75 Ml'],
  ['Powder Musk', 'Powder Musk Eau de Parfum by Ibraheem Al Qurashi for Unisex - 75 ML EDP'],
  ['Black Diamond Incense', 'Ibraq black diamond incense perfume'],
  ['Reef 33', 'Reef 33 White'],
  ['Royale', 'Royale Blue'],
  ['Daarej', 'Daarej'],
  ['Maroon Diamond Box', 'Maroon Diamond Collection Perfume Set - 3 x 75ml'],
];
for (const [a, c] of pairs) {
  console.log(m.isSameProductName(a, c) ? 'SAME' : 'diff', '|', JSON.stringify(m.normalizeProductKey(a)), '|', JSON.stringify(m.normalizeProductKey(c)));
}
console.log('--- mentions');
const mentions = [
  ['Irth Collection', 'ibraq'],
  ['Ranat khalkhal 75ml  Abdul samad AlQurashi', 'ibraq'],
  ["Twilight Secrets  D'or Tresor  Jordi Fernández", 'ibraq'],
  ['Lady Sukoon Perfume - 100ml', 'al-majed-oud'],
  ['Prestige Black Perfume', 'al-majed-oud'],
  ['Rare Reef by Afnan', 'afnan'],
  ['AQRIZ', 'arabiyat-prestige'],
  ['Raees Aurum by Arabiyat Prestige', 'arabiyat-prestige'],
  ['Boisee From Classic Collection', 'al-majed-oud'],
];
for (const [n, id] of mentions) console.log(n, '=>', JSON.stringify(b.getForeignBrandMentions(n, id)));
