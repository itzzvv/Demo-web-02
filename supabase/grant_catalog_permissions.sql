-- ==============================================================================
-- ZAIKA HERITAGE - MINIMAL CATALOG PERMISSIONS GRANT
-- ==============================================================================
-- Target Tables: public.categories, public.products, public.product_variants
-- Purpose: Grants table-level DML privileges to 'authenticated' and SELECT to 'anon'.
-- Security: Governed by existing, active Row-Level Security (RLS) policies.
-- ==============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.categories TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.products TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.product_variants TO authenticated;

GRANT SELECT ON public.categories TO anon;
GRANT SELECT ON public.products TO anon;
GRANT SELECT ON public.product_variants TO anon;
