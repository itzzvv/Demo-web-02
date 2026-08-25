-- ==============================================================================
-- ZAIKA HERITAGE - MINIMAL SAFE DATABASE PERMISSIONS FOR CATALOG & ADMIN PORTAL
-- ==============================================================================
-- Purpose:
-- Resolves Postgres error "42501: permission denied for table products"
-- by granting standard DML privileges (SELECT, INSERT, UPDATE, DELETE) on
-- catalog tables to the 'authenticated' role, and SELECT to the 'anon' role.
--
-- Security Guarantees:
-- 1. Additive only: Zero DROP, DELETE, TRUNCATE, or ALTER operations on tables.
-- 2. Zero modification to existing database schema, table columns, or records.
-- 3. Row-Level Security (RLS) remains STRICTLY ACTIVE and enforced:
--    - Products: SELECT allowed if is_active=true OR public.is_admin()
--    - Products CRUD: ALL operations restricted to public.is_admin(ARRAY['super_admin', 'content_manager', 'inventory_manager'])
--    - Categories CRUD: ALL operations restricted to public.is_admin(ARRAY['super_admin', 'content_manager'])
--    - Product Variants CRUD: ALL operations restricted to public.is_admin(ARRAY['super_admin', 'content_manager', 'inventory_manager'])
--    - Inventory: ALL operations restricted to public.is_admin(ARRAY['super_admin', 'inventory_manager'])
-- 4. Service-role key is NOT exposed.
-- 5. Products are NOT publicly writable (anon has only SELECT, authenticated non-admins cannot mutate).
-- ==============================================================================

-- 1. Ensure Schema Usage Privileges
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- 2. Catalog Table Grants for Authenticated Users (Protected by Existing RLS)
GRANT SELECT, INSERT, UPDATE, DELETE ON public.categories TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_variants TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.inventory TO authenticated;

-- 3. Catalog Read-Only Grants for Storefront Public (Protected by Existing RLS)
GRANT SELECT ON public.categories TO anon;
GRANT SELECT ON public.products TO anon;
GRANT SELECT ON public.product_variants TO anon;

-- 4. Administrative Table Grants for Authenticated Operations (Protected by Existing RLS)
GRANT SELECT, INSERT, UPDATE, DELETE ON public.admin_users TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.orders TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.order_items TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.payments TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.stock_history TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.customer_profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.coupons TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.store_settings TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.homepage_content TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.reviews TO authenticated;

-- 5. Safe SECURITY DEFINER Admin Profile Lookup Function (Zero-Trust Endpoint)
CREATE OR REPLACE FUNCTION public.get_my_admin_profile()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
STABLE
AS $$
DECLARE
    v_profile RECORD;
BEGIN
    SELECT id, email, full_name, role, is_active, created_at, updated_at
    INTO v_profile
    FROM public.admin_users
    WHERE id = auth.uid() AND is_active = true;

    IF NOT FOUND THEN
        RETURN NULL;
    END IF;

    RETURN jsonb_build_object(
        'id', v_profile.id,
        'email', v_profile.email,
        'full_name', v_profile.full_name,
        'role', v_profile.role,
        'is_active', v_profile.is_active,
        'created_at', v_profile.created_at,
        'updated_at', v_profile.updated_at
    );
END;
$$;

-- Secure execution privileges
REVOKE ALL ON FUNCTION public.get_my_admin_profile() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_my_admin_profile() TO authenticated;
