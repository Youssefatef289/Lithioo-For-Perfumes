
export const BRAND_LOGOS = [
  {
    id: 'afnan',
    name: 'Afnan',
    nameAr: 'أفنان',
    logo: '/image/brands/Afnan.png',
  },
  {
    id: 'assaf',
    name: 'Assaf',
    nameAr: 'عساف',
    logo: '/image/brands/assaf.png',
  },
  {
    id: 'reef',
    name: 'Reef',
    nameAr: 'ريف',
    logo: '/image/brands/reef.png',
  },
  {
    id: 'arabian-oud',
    name: 'Arabian Oud',
    nameAr: 'العربية للعود',
    logo: '/image/brands/arabian-oud.png',
  },
  {
    id: 'ibraq',
    name: 'Ibraq',
    nameAr: 'إبراق',
    logo: '/image/brands/ibraq.png',
  },
  {
    id: 'rasasi',
    name: 'Rasasi',
    nameAr: 'رساسي',
    logo: '/image/brands/rasasi.png',
  },
  {
    id: 'lattafa',
    name: 'Lattafa',
    nameAr: 'لطافة',
    logo: '/image/brands/lattafa.png',
  },
  {
    id: 'al-majed-oud',
    name: 'Al Majed Oud',
    nameAr: 'المجد للعود',
    logo: '/image/brands/al-majed-oud.png',
  },
  {
    id: 'al-qurashi',
    name: 'Abdul Samad Al Qurashi',
    nameAr: 'عبدالصمد القرشي',
    logo: '/image/brands/al-qurashi.png',
  },
  {
    id: 'dkhoon-emirates',
    name: 'Dkhoon Emirates',
    nameAr: 'دخون الإمارات',
    logo: '/image/brands/Dkhoon Emirates.png',
  },
  {
    id: 'amarah',
    name: 'Amarah',
    nameAr: 'أمارة',
    logo: '/image/brands/amarah.png',
  },
  {
    id: 'jean-antoine',
    name: 'Jean Antoine',
    nameAr: 'جان أنطوان',
    logo: '/image/brands/jean-antoine.png',
  },
  {
    id: 'Laverne',
    name: 'Laverne',
    nameAr: 'لافيرن',
    logo: '/image/brands/Laverne.png',
  },
  {
    id: 'match',
    name: 'Match',
    nameAr: 'ماتش',
    logo: '/image/brands/match.png',
  },
  {
    id: 'armaf',
    name: 'Armaf',
    nameAr: 'أرماف',
    logo: '/image/brands/armaf.png',
  },
  {
    id: 'arabiyat-prestige',
    name: 'Arabiyat Prestige',
    nameAr: 'عربيات برستيج',
    logo: '/image/brands/arabiyat-prestige.webp',
  },
];
  


export const FEATURED_BRAND_IDS = [
  'assaf',
  'ibraq',
  'dkhoon-emirates',
  'al-qurashi',
  'match',
  'afnan',
  'rasasi',
  'al-majed-oud',
  'Laverne',
  'jean-antoine',
  'arabiyat-prestige',
  'reef',
  'arabian-oud',
];

export const FEATURED_BRANDS = FEATURED_BRAND_IDS.map((id) =>
  BRAND_LOGOS.find((b) => b.id.toLowerCase() === id.toLowerCase())
).filter(Boolean);

export const getBrandById = (brandId) => {
  if (!brandId) return null;
  const target = String(brandId).trim().toLowerCase();
  return BRAND_LOGOS.find((brand) => brand.id.toLowerCase() === target) || null;
};

const BRAND_ALIASES = {
  ibraq: [
    'ibraq',
    'إبراق',
    'ابراق',
    'ibrahim al qurashi',
    'ibraheem al qurashi',
    'ibrahim al-qurashi',
    'ibraheem al. qurashi',
    'إبراهيم القرشي',
    'ابراهيم القرشي',
    'diamond collection',
  ],
  'al-majed-oud': [
    'al majed oud',
    'almajed oud',
    'al-majed-oud',
    'المجد للعود',
    'الماجد للعود',
    'ماجد العود',
  ],
  'al-qurashi': [
    'abdul samad al qurashi',
    'abdul samad alqurashi',
    'al-qurashi',
    'عبد الصمد القرشي',
    'عبدالصمد القرشي',
  ],
  'dkhoon-emirates': [
    'dkhoon emirates',
    'dkhoon-emirates',
    'دخون الإمارات',
    'دخون الامارات',
    'دخون الاماراتية',
    'دخون الإماراتية',
  ],
  Laverne: ['laverne', 'لافيرن'],
  'jean-antoine': ['jean antoine', 'jean-antoine', 'جان أنطوان', 'جان انطوان'],
  match: ['match', 'ماتش'],
  assaf: ['assaf', 'عساف'],
  afnan: ['afnan', 'أفنان', 'افنان'],
  rasasi: ['rasasi', 'رساسي'],
  reef: ['reef', 'ريف'],
  'arabiyat-prestige': [
    'arabiyat prestige',
    'arabiyat-prestige',
    'arabiyat',
    'عربيات برستيج',
  ],
  // Brands that have their own image folders but are not currently shown in
  // the header. Keeping their ids here lets brand pages exclude their products.
  prestige: ['prestige', 'prestige black', 'prestige ruby'],
  irth: ['irth', 'إرث', 'ارث'],
  'lady-sukoon': ['lady sukoon', 'lady-sukoon', 'sukoon', 'sekoon', 'سكون'],
  'laura-mars': ['laura mars', 'laura-mars', 'splandid'],
  'al-khitam': ['al khitam', 'al-khitam', 'الختام'],
  'al-mas': ['al mas', 'al mas perfumes'],
  lador: ["l'ador", 'lador', 'لادور'],
  jadayel: ['jadayel', 'جدائل'],
};

export const getBrandIdByName = (brandName) => {
  if (!brandName) return null;

  const normalized = String(brandName).trim().toLowerCase();

  // 1. Check known aliases for key brands
  for (const [id, aliases] of Object.entries(BRAND_ALIASES)) {
    if (aliases.some((alias) => alias.toLowerCase() === normalized)) {
      return id;
    }
  }

  // 2. Exact match in BRAND_LOGOS
  const matched = BRAND_LOGOS.find((brand) =>
    [brand.name, brand.nameAr].filter(Boolean).some((label) => label.trim().toLowerCase() === normalized)
  );

  return matched?.id || null;
};

/** Brand names that do not have a page of their own yet, but still must never
 *  appear inside another brand's gallery. */
const EXTERNAL_BRAND_TERMS = {
  'jordi fernandez': '__external__',
  jordi: '__external__',
  fernandez: '__external__',
  'french avenue': '__external__',
};

const normalizeBrandText = (value) =>
  String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[إأآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const escapeTerm = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const BRAND_MENTION_PATTERNS = [
  ...Object.entries(BRAND_ALIASES).flatMap(([id, aliases]) =>
    aliases.map((alias) => ({ id, term: normalizeBrandText(alias) }))
  ),
  ...Object.entries(EXTERNAL_BRAND_TERMS).map(([term, id]) => ({
    id,
    term: normalizeBrandText(term),
  })),
]
  .filter((item) => item.term)
  .sort((a, b) => b.term.length - a.term.length)
  .map((item) => ({
    id: item.id,
    pattern: new RegExp(
      `(^|[^a-z0-9\\u0600-\\u06FF])${item.term
        .split(' ')
        .map(escapeTerm)
        .join('[^a-z0-9\\u0600-\\u06FF]+')}(?=$|[^a-z0-9\\u0600-\\u06FF])`,
      'i'
    ),
  }));

/** Brand ids mentioned by name in a product title (own brand included). */
export const getBrandMentions = (name) => {
  const text = normalizeBrandText(name);
  if (!text) return [];
  const ids = new Set();
  for (const { id, pattern } of BRAND_MENTION_PATTERNS) {
    if (pattern.test(text)) ids.add(id);
  }
  return [...ids];
};

/**
 * Brands mentioned in a title that are NOT the page brand. An empty array means
 * the title is safe to show on the page.
 */
export const getForeignBrandMentions = (name, currentBrandId) => {
  const canonical = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const current = canonical(currentBrandId);
  const mentions = getBrandMentions(name);
  if (!current) return mentions;
  if (mentions.some((id) => canonical(id) === current)) return [];
  return mentions;
};

export const getBrandLabel = (brand, language = 'en') => {
  if (!brand) return '';
  return language === 'ar' ? brand.nameAr || brand.name : brand.name;
};
