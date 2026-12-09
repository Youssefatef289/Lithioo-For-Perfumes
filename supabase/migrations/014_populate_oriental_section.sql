-- Migration 014: Populate the Oriental section from the legacy "special" section,
-- and remove the lower-priced copy when the same product exists twice.
--
-- Live catalog audit found exactly one duplicate:
--   Daarej  ->  special-102 (700 EGP, legacy placeholder)  vs  original-135 (1500 EGP)
-- The rule is: keep the higher-priced row and delete the lower-priced duplicate.
--
-- The legacy "special" links are kept so old storefront URLs (?section=special)
-- keep working, while the Oriental section becomes the primary section.

DO $$
DECLARE
  v_oriental uuid;
  v_special  uuid;
  v_moved    int := 0;
  v_deleted  int := 0;
BEGIN
  SELECT id INTO v_oriental FROM public.sections WHERE slug = 'oriental';
  SELECT id INTO v_special  FROM public.sections WHERE slug = 'special';

  IF v_oriental IS NULL THEN
    RAISE EXCEPTION 'Section "oriental" is missing. Run migration 013 first.';
  END IF;

  -- 1) Delete lower-priced duplicates that live in the legacy special section.
  --    Same product = same normalized English name + same brand.
  WITH ranked AS (
    SELECT p.id,
           p.base_price,
           row_number() OVER (
             PARTITION BY lower(btrim(p.name_en)), coalesce(p.brand_id, '00000000-0000-0000-0000-000000000000'::uuid)
             ORDER BY p.base_price DESC NULLS LAST, p.created_at ASC
           ) AS rn
    FROM public.products p
    WHERE p.name_en IS NOT NULL
  )
  DELETE FROM public.products p
  USING ranked r
  WHERE p.id = r.id
    AND r.rn > 1
    AND p.section_id = v_special
    AND p.base_price IS NOT NULL;

  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  RAISE NOTICE 'Deleted % lower-priced duplicate product(s)', v_deleted;

  -- 2) Capture the products that are still in the legacy special section.
  CREATE TEMP TABLE IF NOT EXISTS tmp_oriental_products (product_id uuid PRIMARY KEY) ON COMMIT DROP;
  TRUNCATE tmp_oriental_products;
  INSERT INTO tmp_oriental_products (product_id)
  SELECT id FROM public.products WHERE section_id = v_special;

  -- 3) Keep legacy special links for the storefront.
  IF v_special IS NOT NULL THEN
    INSERT INTO public.section_products (section_id, product_id, position)
    SELECT v_special, t.product_id, 0
    FROM tmp_oriental_products t
    JOIN public.products p ON p.id = t.product_id
    ON CONFLICT (section_id, product_id) DO NOTHING;
  END IF;

  -- 4) Move the products to the Oriental section as their primary section.
  UPDATE public.products p
  SET section_id = v_oriental
  FROM tmp_oriental_products t
  WHERE p.id = t.product_id;

  GET DIAGNOSTICS v_moved = ROW_COUNT;
  RAISE NOTICE 'Moved % product(s) to the Oriental section', v_moved;

  -- 5) Link every Oriental product in section_products with a stable position.
  INSERT INTO public.section_products (section_id, product_id, position)
  SELECT v_oriental, p.id,
         row_number() OVER (ORDER BY p.name_en) - 1
  FROM public.products p
  WHERE p.section_id = v_oriental
  ON CONFLICT (section_id, product_id) DO UPDATE
    SET position = EXCLUDED.position;
END $$;
