-- ==============================================================================
-- PHASE 6: SECURE GUEST ORDER LINKING RPC
-- ==============================================================================
-- Atomically links historical guest orders to an authenticated customer profile
-- Requires that the user is authenticated in Supabase Auth (auth.uid() IS NOT NULL).
-- Only attaches orders where customer_id IS NULL and guest_email matches the authenticated email.
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.link_verified_guest_orders()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_user_id UUID := auth.uid();
    v_user_email TEXT;
    v_linked_count INTEGER := 0;
BEGIN
    -- 1. Ensure caller is authenticated
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required to link orders';
    END IF;

    -- 2. Fetch email from customer_profiles or auth.users
    SELECT email INTO v_user_email
    FROM public.customer_profiles
    WHERE id = v_user_id;

    IF v_user_email IS NULL OR trim(v_user_email) = '' THEN
        -- Fallback to JWT email claim if profile is pending insertion
        v_user_email := auth.jwt() ->> 'email';
    END IF;

    IF v_user_email IS NULL OR trim(v_user_email) = '' THEN
        RAISE EXCEPTION 'Authenticated customer email cannot be verified';
    END IF;

    -- 3. Atomically update matching historical guest orders
    UPDATE public.orders
    SET 
        customer_id = v_user_id,
        guest_email = NULL,
        updated_at = timezone('utc'::text, now())
    WHERE customer_id IS NULL 
      AND lower(trim(guest_email)) = lower(trim(v_user_email));

    GET DIAGNOSTICS v_linked_count = ROW_COUNT;

    RETURN jsonb_build_object(
        'success', true,
        'linked_orders_count', v_linked_count,
        'email', v_user_email
    );
END;
$$;

GRANT EXECUTE ON FUNCTION public.link_verified_guest_orders() TO authenticated;
