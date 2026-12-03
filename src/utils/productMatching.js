/**
 * Product identity helpers used to merge catalog rows with brand-gallery
 * images and to remove duplicate cards from brand pages.
 *
 * The same product is often saved under different names inside a brand
 * folder (marketplace title, slug, Arabic title, extra photo suffix). These
 * helpers reduce all of those to a comparable key.
 */

/** Phrases that are pure brand names and never part of a product name. */
const BRAND_PHRASES = [
  'abdul samad al qurashi',
  'abdul samad alqurashi',
  'abdulsamad al qurashi',
  'ibraheem al qurashi',
  'ibraheem al. qurashi',
  'ibrahim al qurashi',
  'ibrahim al-qurashi',
  'al majed for oud',
  'al majed oud',
  'almajed oud',
  'arabiyat prestige',
  'arabian oud',
  'dkhoon emirates',
  'dukhoon emirates',
  'dakhoon al emarateya',
  'jean antoine',
  'lady sukoon',
  'laura mars',
  'al khitam',
  'al mas perfumes',
  'al mas',
  'le bonheur',
  'jordi fernandez',
  'body oud',
  'ابراهيم القرشي',
  'إبراهيم القرشي',
  'عبدالصمد القرشي',
  'عبد الصمد القرشي',
  'المجد للعود',
  'دخون الإمارات',
  'عربيات برستيج',
];

/** Brand-only words removed from keys. */
const BRAND_ONLY_TERMS = new Set([
  'assaf', 'ibraq', 'abraq', 'afnan', 'reef', 'rasasi', 'lattafa', 'armaf',
  'laverne', 'amarah', 'lithioo', 'lador', 'prestige', 'arabiyat', 'supreme',
  'ibraheem', 'ibrahim', 'qurashi', 'abdul', 'samad', 'jordi', 'fernandez',
  'dakhoon', 'emarateya', 'dukhoon', 'emirates', 'bonheur', 'majed',
  'almajed', 'sukoon', 'splandid', 'arab',
]);

/** Generic words that do not change product identity. */
const DESCRIPTOR_TERMS = new Set([
  'edp', 'edt', 'extrait', 'parfum', 'perfume', 'perfumes', 'fragrance',
  'fragrances', 'cologne', 'spray', 'sprays', 'eau', 'de', 'toilette',
  'long', 'lasting', 'longlasting', 'luxury', 'luxurious', 'premium',
  'authentic', 'original', 'new', 'special', 'edition', 'limited', 'gift',
  'set', 'sets', 'box', 'boxes', 'package', 'pack', 'collection', 'collections',
  'size', 'sizes', 'ml', 'oz', 'pcs', 'pic', 'piece', 'pieces', 'contents',
  'the', 'and', 'with', 'from', 'by', 'for', 'unisex', 'perfume', 'attar',
  'travel', 'kit', 'discovery', 'distribution', 'distributions',
  // marketing copy that appears in marketplace file names
  'solve', 'dilemma', 'choice', 'provide', 'provides', 'your', 'you', 'to',
  'of', 'in', 'a', 'an', 'at', 'is', 'it', 'that', 'this', 'all', 'free',
  // extra note names that marketplace titles add but that do not change the
  // product itself (e.g. "Musk Abazh Pomegranate" is the same Musk Abazh)
  'pomegranate', 'perfum', 'cologne',
  'men', 'women', 'man', 'woman', 'male', 'female',
  'all', 'over', 'x', 'bg', 'night', 'day', 'out',
]);

/** Words that usually indicate a *different variant* of the same line. */
const VARIANT_TERMS = new Set([
  'white', 'black', 'gold', 'golden', 'silver', 'pink', 'blue', 'red', 'green',
  'rose', 'musk', 'oud', 'oudh', 'intense', 'intense', 'elixir', 'sport',
  'aqua', 'royal', 'royale', 'summer', 'winter', 'body',
  'hair', 'oil', 'lady',
  'supreme', 'ice', 'kobra', 'kobra', 'amber', 'vanilla', 'tobacco',
  'incense', 'leather', 'sapphire', 'emerald', 'coral', 'regent', 'pearl',
  'diamond', 'moon', 'sun', 'star', 'aura', 'diva', 'blush', 'imperio',
  'yum', 'rose', 'bloom', 'powder', 'flower', 'candy', 'sweet', 'sugar',
]);

const ARABIC_DIGITS = { '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' };

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Regex for every pure-brand phrase, tolerant to punctuation between words. */
const BRAND_PHRASE_PATTERNS = BRAND_PHRASES.map(
  (phrase) =>
    new RegExp(
      `(^|[^a-z0-9\\u0600-\\u06FF])${phrase
        .split(/\s+/)
        .map(escapeRegex)
        .join('[^a-z0-9\\u0600-\\u06FF]+')}(?=$|[^a-z0-9\\u0600-\\u06FF])`,
      'gi'
    )
);

/** Brand phrases removed from displayed gallery titles. "Body Oud" is in the
 *  list above only for key normalization; it is part of real product names. */
export const DISPLAY_BRAND_PHRASES = BRAND_PHRASE_PATTERNS.filter(
  (_, index) => BRAND_PHRASES[index] !== 'body oud'
);

const arabicToAsciiDigits = (value) =>
  String(value || '').replace(/[٠-٩]/g, (d) => ARABIC_DIGITS[d] || d);

/** Remove file URL encoding, extension and copy counters. */
export const getImageStem = (value) => {
  if (!value) return '';
  let text = String(value);
  try {
    text = decodeURIComponent(text);
  } catch {
    /* keep original */
  }
  const last = text.split(/[\\/]/).pop() || text;
  return last
    .replace(/\?.*$/, '')
    .replace(/\.[a-z0-9]{2,5}$/i, '')
    .replace(/\s*\(\s*\d+\s*\)\s*$/g, '')
    .trim();
};

/** Human-friendly gallery title: removes file noise such as a trailing price
 *  ("9 pm 2200ج" -> "9 pm") and marketplace boilerplate
 *  ("... Eau de Parfum for Men - Long Lasting 100ml" -> "... 100 ml"),
 *  without dropping meaningful size or product-form information. */
export const cleanDisplayName = (value) => {
  if (!value) return '';
  let text = getImageStem(value);
  text = text.replace(/\s*[-–_ ]\s*\d{3,5}\s*(?:egp|ج|جنيه|le)\s*$/i, '');
  text = text.replace(/\s*[-–_ ]\s*\d{3,5}\s*$/, '');
  text = text.replace(/\s*[-–_ ]\s*\d+x\s*$/i, '');
  text = text.replace(/\s*[-–_ ]\s*white[\s_-]*bg\s*$/i, '');

  // Brand names are redundant on a brand page and confusing when a marketplace
  // title mentions the parent brand ("... by Ibrahim Al Qurashi").
  DISPLAY_BRAND_PHRASES.forEach((pattern) => {
    text = text.replace(pattern, ' ');
  });

  // Marketplace boilerplate that never identifies the fragrance.
  text = text.replace(
    /\b(?:eau\s+de\s+parfum|eau\s+de\s+perfume|extrai?t\s+de\s+parfum|eau\s+de\s+toilette|edp|edt)\b/gi,
    ' '
  );
  text = text.replace(
    /\b(?:for\s+men\s*(?:&|and)\s*women|for\s+women\s*(?:&|and)\s*men|for\s+men|for\s+women|unisex)\b/gi,
    ' '
  );
  text = text.replace(/\b(?:long[\s-]*lasting|luxur(?:y|ious)|premium|authentic|original)\b/gi, ' ');
  text = text.replace(/\b(?:perfumes?|fragrances?|colognes?)\b/gi, ' ');

  // "Rare Reef by Afnan" -> "Rare Reef"; "Musk Collection By Ibraq" -> "Musk Collection".
  text = text.replace(
    /\b(?:by|from)\s+(?:[a-z]+\s+)?(?:assaf|ibraq|abraq|afnan|reef|rasasi|lattafa|armaf|laverne|lador|lithioo|amarah|prestige|arabiyat|supreme|bonheur|splandid)\b/gi,
    ' '
  );

  // "100Ml" -> "100 ml", "( 100 ml )" -> "(100 ml)".
  text = text.replace(/(\d)\s*(ml|oz)\b/gi, '$1 $2');
  text = text.replace(/\(\s+/g, '(').replace(/\s+\)/g, ')');
  text = text.replace(/\bMl\b/g, 'ml').replace(/\bOz\b/g, 'oz');

  // "3.4 oz 100 ml" is the same size written twice.
  if (/\b\d+(?:\.\d+)?\s*oz\b/i.test(text) && /\b\d+\s*ml\b/i.test(text)) {
    text = text.replace(/\s*\b\d+(?:\.\d+)?\s*oz\b/gi, ' ');
  }

  // Remove connectors left dangling after the removals above.
  text = text.replace(/\b(?:for|by|from|with)\s*(?=$|[-–()])/gi, ' ');
  text = text.replace(/\b(?:for|by|from|with)\s+(?=\d)/gi, ' ');

  // Tidy leftover separators and spaces.
  text = text.replace(/\s*[–-]\s*/g, ' - ');
  text = text.replace(/(?:\s*-\s*)+/g, ' - ');
  text = text.replace(/^[\s-]+|[\s-]+$/g, '');
  text = text.replace(/[\s_-]+/g, ' ').trim();

  // All-caps marketplace titles look noisy next to normal product names.
  const letterWords = text.split(/\s+/).filter((word) => /[A-Za-z]{2,}/.test(word));
  const isAllCaps =
    letterWords.length > 0 &&
    letterWords.every((word) => word === word.toUpperCase() || /^(ml|oz)$/i.test(word));
  if (isAllCaps) {
    text = text
      .toLowerCase()
      .replace(/\b[a-z]/g, (letter) => letter.toUpperCase())
      .replace(/\bMl\b/g, 'ml')
      .replace(/\bOz\b/g, 'oz');
  }

  return text || getImageStem(value);
};

/** Strong, comparable product key. */
export const normalizeProductKey = (rawName) => {
  if (!rawName) return '';

  let text = getImageStem(rawName).toLowerCase();
  text = arabicToAsciiDigits(text);

  // Normalise Arabic letters that are commonly written differently.
  text = text
    .replace(/[إأآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '');

  // Drop pure brand phrases ("Ibraheem Al Qurashi", "Al Majed Oud", ...).
  for (const pattern of BRAND_PHRASE_PATTERNS) {
    text = text.replace(pattern, ' ');
  }

  // Image-file noise ("RAEES-AURUM-WHITE-BG_250x").
  text = text.replace(/\bwhite[\s_-]*bg\b/gi, ' ');

  // Drop parenthesised non-essential fragments.
  text = text.replace(/\([^)]*\)/g, ' ');
  text = text.replace(/\[[^\]]*\]/g, ' ');

  // Prices (e.g. 2700, 3500EGP, 1900 ج) but never short model numbers
  // ("Reef 29", "Reef 33") or sizes.
  text = text.replace(/\b\d+\s*(?:egp|ج|جنيه|le)\b/gi, ' ');
  text = text.replace(/\b\d{3,5}\b/g, (digits) => {
    const value = Number(digits);
    return value >= 300 && value <= 10000 ? ' ' : digits;
  });

  // Sizes (100ml, 3.4 oz, 10x20ml).
  text = text
    .replace(/\b\d+\s*(?:x\s*\d+\s*)?(?:ml|m\s*l|oz|مل|ملى)\b/gi, ' ')
    .replace(/\b\d+\s*x\s*\d+\b/gi, ' ');

  // Apostrophes / unicode punctuation.
  text = text.replace(/[’'`´]/g, '');

  const tokens = text
    .split(/[^a-z0-9\u0600-\u06FF]+/)
    .map((token) => token.trim())
    .filter(Boolean);

  const filtered = [];
  for (const token of tokens) {
    if (BRAND_ONLY_TERMS.has(token)) continue;
    if (DESCRIPTOR_TERMS.has(token)) continue;
    filtered.push(token);
  }

  // Remove repeated consecutive tokens ("abraq abraq", "collection collection").
  const deduped = filtered.filter((token, index) => token !== filtered[index - 1]);
  return deduped.join(' ').trim();
};

/** Tokens used for containment checks. */
export const getProductTokens = (rawName) => normalizeProductKey(rawName).split(' ').filter(Boolean);

const isDescriptorExtra = (token) => DESCRIPTOR_TERMS.has(token) || BRAND_ONLY_TERMS.has(token);

/** Levenshtein distance capped at 2 (cheap typo check for product names). */
const isOneTypoApart = (a, b) => {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i += 1;
      j += 1;
    } else {
      edits += 1;
      if (edits > 1) return false;
      if (a.length > b.length) i += 1;
      else if (b.length > a.length) j += 1;
      else {
        i += 1;
        j += 1;
      }
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
};

/**
 * Decide whether two product names refer to the same product.
 * Errs on the side of keeping distinct variants (e.g. "Reef 33" vs "Reef 33 White").
 */
export const isSameProductName = (a, b) => {
  const keyA = normalizeProductKey(a);
  const keyB = normalizeProductKey(b);
  if (!keyA || !keyB) return false;
  if (keyA === keyB) return true;

  const tokensA = keyA.split(' ');
  const tokensB = keyB.split(' ');

  // Same words except one one-letter spelling difference ("Ranat"/"Renet").
  if (tokensA.length === tokensB.length) {
    let differences = 0;
    let typoOnly = true;
    for (let index = 0; index < tokensA.length; index += 1) {
      if (tokensA[index] === tokensB[index]) continue;
      differences += 1;
      if (
        differences > 1 ||
        !/^[a-z\u0600-\u06FF]{4,}$/i.test(tokensA[index]) ||
        !/^[a-z\u0600-\u06FF]{4,}$/i.test(tokensB[index]) ||
        !isOneTypoApart(tokensA[index], tokensB[index])
      ) {
        typoOnly = false;
      }
    }
    if (differences === 1 && typoOnly) return true;
  }

  const shorter = tokensA.length <= tokensB.length ? tokensA : tokensB;
  const longer = shorter === tokensA ? tokensB : tokensA;
  const shorterKey = shorter.join(' ');
  const longerKey = longer.join(' ');
  if (!longerKey.includes(shorterKey)) return false;
  if (shorter.length < 2) return false;

  const extras = longer.filter((token) => !shorter.includes(token));
  if (extras.length === 0) return true;

  // A different variant word means a different product.
  if (extras.some((token) => VARIANT_TERMS.has(token))) return false;

  // Otherwise only allow purely descriptive additions.
  return extras.every(isDescriptorExtra);
};

/**
 * Compare two image URL sets (catalog images vs gallery files).
 * Uses the image stem, which is the actual file name on disk.
 */
export const sharesImage = (imageListA, imageListB, extraEqualFiles = []) => {
  const stemsA = new Set(imageListA.map(getImageStem).filter(Boolean));
  const stemsB = new Set(imageListB.map(getImageStem).filter(Boolean));
  if (stemsA.size === 0 || stemsB.size === 0) return false;

  for (const stem of stemsA) if (stemsB.has(stem)) return true;

  for (const [groupA, groupB] of extraEqualFiles) {
    if (stemsA.has(groupA) && stemsB.has(groupB)) return true;
    if (stemsA.has(groupB) && stemsB.has(groupA)) return true;
  }
  return false;
};
