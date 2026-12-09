# Brand Products Seeding — Report

Date: 2026-12-10

## What was done

### 1. Linked existing products to their brands
- Any product with an empty `brand_id` was matched to one of the site's brands using:
  - its image folder (`public/image/Perfume brands/<brand folder>`), then
  - the static catalog (`src/data/productLists.js`).
- Result: the Assaf "Aventus Black Elixir (200 ml)" product was linked to **Assaf**.
- All other catalog products of the site's brands were already linked.

### 2. Imported every missing brand-gallery product into the database
- New script: `scripts/seed-brand-products.mjs`.
- It scans each brand's image folder, groups multiple photos of the same product,
  reads the price embedded in the file name (or the reference price map), and
  creates a `products` row linked to that brand.
- Products are deduplicated by normalized name **and** by image file (including
  byte-identical images saved under different names), so the script is safe to
  run again.
- Imported rows use:
  - the original storefront product title and Arabic title,
  - the brand's `brand_id`,
  - the `unisex-fragrance` category and `original` section,
  - `hide_sizes = true` (the gallery products are sold as single items),
  - active/in-stock defaults.

### 3. Shared price logic
- Extracted the gallery price helpers from `src/data/brandPrices.js` into the
  new Node-safe module `src/data/brandPricing.js`, so the browser bundle and the
  seed script use exactly the same pricing rules.
- `brandPrices.js` keeps its public API and re-exports `normalizeProductName`.

## Result (live Supabase database)

| Brand | Products before | Products after |
|---|---:|---:|
| match | 0 | 3 |
| al-majed-oud | 7 | 9 |
| al-qurashi | 8 | 9 |
| arabian-oud | 9 | 9 |
| ibraq | 23 | 35 |
| reef | 7 | 18 |
| rasasi | 6 | 9 |
| afnan | 3 | 5 |
| laverne | 1 | 2 |
| lattafa | 5 | 5 |
| amarah | 1 | 1 |
| armaf | 1 | 1 |
| assaf | 10 | 32 |
| dkhoon-emirates | 3 | 5 |
| arabiyat-prestige | 5 | 5 |
| jean-antoine | 4 | 5 |

- Total products: **205 → 264**
- Products linked to a brand: **93 → 153**
- **59** new products imported.
- **0** duplicate slugs.
- **0** broken brand links.

### Completeness check

- Every image group shown on a storefront brand page now exists as a product row
  in the database: **0 gallery-only cards** across all 16 brands.
- Size variants are kept apart, both when seeding and on the storefront. Size
  detection now understands English and Arabic units (`100 ml`, `8 pcs`,
  `6 x 5 ml`, `8 قطع`, `(25 مل)`), so e.g. *Frankel Imagination 100 ml* and
  `200 ml`, or *Discovery Box* `10 ml` / `25 ml` / `6 x 5 ml`, are separate
  products.
- The 32 Assaf products in the database now produce 32 distinct storefront
  cards.

The 111 products that still have no brand belong to brands that are not in the
`brands` table (Chanel, Dior, Creed, Tom Ford, Victoria's Secret, …). They are
kept unlinked on purpose because those brands do not have a brand page in the
site's brand list.

## Commands

```bash
# Preview without writing anything
node scripts/seed-brand-products.mjs

# Import into Supabase
node scripts/seed-brand-products.mjs --apply

# Re-check brand links
node scripts/audit-brand-links.mjs
```

## Verification

- `npm run build` completed successfully.
- Imported image URLs were checked against `public/image/Perfume brands`.
- Re-running the dry run after the import reports nothing new.
