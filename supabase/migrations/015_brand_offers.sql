-- =====================================================================
-- Migration: 015_brand_offers.sql
-- Link promotional offers to a specific brand, in addition to the
-- existing optional section link. Offers created before this migration
-- keep section_id and simply have brand_id = NULL.
--
-- Safe to run more than once.
-- =====================================================================

alter table public.offers
  add column if not exists brand_id uuid references public.brands(id) on delete cascade;

create index if not exists offers_brand_idx on public.offers(brand_id);

-- Realtime is already enabled on public.offers by migration 008, so no
-- publication change is needed here.
