-- ==============================================================================
-- PHASE 7C-3: COD & SERVER-SIDE STORE AVAILABILITY MIGRATION
-- ==============================================================================
-- 1. Adds is_cod_enabled column to public.store_settings (default: true).
-- 2. Updates public.create_verified_order() to enforce:
--    a) Store Closure Guard (is_store_open = false -> REJECT with DETAIL = 'STORE_CLOSED')
--    b) COD Disabled Guard (is_cod_enabled = false AND payment_method = 'cod' -> REJECT with DETAIL = 'COD_DISABLED')
--    Both guards execute BEFORE inventory locking/mutation, coupon mutation, and order insertion.
-- 3. Preserves customer identity attribution, delivery zones, pricing calculations,
--    and payment ledger integrity.
-- ==============================================================================

-- 1. Idempotent Schema Extension on public.store_settings
ALTER TABLE public.store_settings
ADD COLUMN IF NOT EXISTS is_cod_enabled BOOLEAN NOT NULL DEFAULT true;

-- Ensure default record has is_cod_enabled set
UPDATE public.store_settings
SET is_cod_enabled = true
WHERE id = 'default' AND is_cod_enabled IS NULL;

-- 2. Drop older overloads to prevent PostgREST ambiguous candidate errors
DROP FUNCTION IF EXISTS public.create_verified_order(TEXT, TEXT, TEXT, TEXT, JSONB, JSONB, TEXT, TEXT, TEXT);
DROP FUNCTION IF EXISTS public.create_verified_order(TEXT, TEXT, TEXT, JSONB, JSONB, TEXT, TEXT, TEXT);
DROP FUNCTION IF EXISTS public.create_verified_order(TEXT, TEXT, TEXT, JSONB, JSONB, TEXT, TEXT, TEXT, TEXT);

-- 3. Authoritative Order Creation Engine with Availability & COD Guards
CREATE OR REPLACE FUNCTION public.create_verified_order(
    p_customer_name TEXT,
    p_customer_email TEXT,
    p_customer_phone TEXT,
    p_shipping_address JSONB,
    p_items JSONB, -- Array of objects: [{"variant_id": "...", "quantity": 2}]
    p_coupon_code TEXT DEFAULT NULL,
    p_payment_method TEXT DEFAULT 'cod',
    p_customer_notes TEXT DEFAULT NULL,
    p_order_id TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_order_id UUID := COALESCE(NULLIF(p_order_id, '')::uuid, gen_random_uuid());
    v_item RECORD;
    v_variant RECORD;
    v_product RECORD;
    v_inventory RECORD;
    v_coupon RECORD;
    v_store_settings RECORD;
    v_zone RECORD;
    
    v_subtotal NUMERIC(10, 2) := 0;
    v_discount NUMERIC(10, 2) := 0;
    v_shipping_fee NUMERIC(10, 2) := 0;
    v_total NUMERIC(10, 2) := 0;
    v_item_total NUMERIC(10, 2);
    
    v_customer_id UUID := auth.uid();
    v_pincode TEXT;
    v_proc_min INTEGER := 1;
    v_proc_max INTEGER := 2;
    v_est_from DATE := NULL;
    v_est_to DATE := NULL;
BEGIN
    -- 0. Ensure customer profile exists if authenticated (avoids FK violation on orders.customer_id)
    IF v_customer_id IS NOT NULL THEN
        INSERT INTO public.customer_profiles (id, full_name, email, phone)
        VALUES (v_customer_id, p_customer_name, p_customer_email, p_customer_phone)
        ON CONFLICT (id) DO UPDATE SET
            updated_at = timezone('utc'::text, now())
            WHERE customer_profiles.id = v_customer_id;
    END IF;

    -- 1. Server-Side Input Validations
    IF p_customer_name IS NULL OR trim(p_customer_name) = '' THEN
        RAISE EXCEPTION 'Customer name is required';
    END IF;

    IF p_customer_email IS NULL OR trim(p_customer_email) = '' OR position('@' in p_customer_email) = 0 THEN
        RAISE EXCEPTION 'A valid customer email address is required';
    END IF;

    IF p_customer_phone IS NULL OR trim(p_customer_phone) = '' THEN
        RAISE EXCEPTION 'Customer phone number is required';
    END IF;

    IF p_shipping_address IS NULL OR p_shipping_address = '{}'::jsonb THEN
        RAISE EXCEPTION 'Valid shipping address is required';
    END IF;

    IF p_payment_method NOT IN ('cod', 'razorpay', 'stripe', 'upi_qr', 'netbanking', 'upi', 'card') THEN
        RAISE EXCEPTION 'Unsupported payment method: %', p_payment_method;
    END IF;

    IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
        RAISE EXCEPTION 'Cart cannot be empty';
    END IF;

    -- 2. Validate PIN Code & Enforce Delivery Serviceability
    v_pincode := trim(COALESCE(p_shipping_address->>'pincode', ''));
    IF v_pincode !~ '^[1-9][0-9]{5}$' THEN
        RAISE EXCEPTION 'A valid 6-digit Indian PIN code is required for delivery';
    END IF;

    SELECT * INTO v_zone 
    FROM public.delivery_zones 
    WHERE pincode = v_pincode AND is_active = true 
    LIMIT 1;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Delivery is not currently available for PIN code %', v_pincode;
    END IF;

    -- 3. Fetch Store Settings for operational availability, shipping rules, and buffers
    SELECT * INTO v_store_settings FROM public.store_settings WHERE id = 'default' LIMIT 1;
    IF NOT FOUND THEN
        v_shipping_fee := 60.00;
        v_proc_min := 1;
        v_proc_max := 2;
    ELSE
        v_shipping_fee := v_store_settings.default_shipping_fee;
        v_proc_min := COALESCE(v_store_settings.processing_buffer_min_days, 1);
        v_proc_max := COALESCE(v_store_settings.processing_buffer_max_days, 2);
    END IF;

    -- ==========================================================================
    -- PHASE 7C-3 AVAILABILITY GUARDS (Enforced BEFORE any row locking/mutation)
    -- ==========================================================================
    
    -- GUARD A: Store Operational Closure Check
    IF v_store_settings.is_store_open IS FALSE THEN
        RAISE EXCEPTION
          'The store is temporarily closed and not accepting new orders at this time.'
          USING ERRCODE = 'P0001',
                DETAIL = 'STORE_CLOSED';
    END IF;

    -- GUARD B: Cash on Delivery (COD) Global Availability Check
    IF lower(p_payment_method) = 'cod'
       AND v_store_settings.is_cod_enabled IS FALSE THEN
        RAISE EXCEPTION
          'Cash on Delivery (COD) is currently disabled. Please select an alternate payment method.'
          USING ERRCODE = 'P0001',
                DETAIL = 'COD_DISABLED';
    END IF;

    -- Apply zone shipping fee override if specified
    IF v_zone.shipping_fee_override IS NOT NULL THEN
        v_shipping_fee := v_zone.shipping_fee_override;
    END IF;

    -- Calculate deterministic delivery window
    v_est_from := CURRENT_DATE + (v_proc_min + v_zone.min_delivery_days);
    v_est_to := CURRENT_DATE + (v_proc_max + v_zone.max_delivery_days);

    -- 4. Aggregate & Validate Duplicate Variant Requests (Deadlock-Free Sorted Processing)
    FOR v_item IN 
        SELECT variant_id, SUM(quantity)::INTEGER AS quantity
        FROM jsonb_to_recordset(p_items) AS x(variant_id UUID, quantity INTEGER)
        GROUP BY variant_id
        ORDER BY variant_id
    LOOP
        IF v_item.quantity <= 0 THEN
            RAISE EXCEPTION 'Invalid quantity % for variant %', v_item.quantity, v_item.variant_id;
        END IF;

        -- Verify variant
        SELECT * INTO v_variant FROM public.product_variants WHERE id = v_item.variant_id AND is_active = true;
        IF NOT FOUND THEN
            RAISE EXCEPTION 'Product variant % is inactive or does not exist', v_item.variant_id;
        END IF;

        -- Fetch active product
        SELECT * INTO v_product FROM public.products WHERE id = v_variant.product_id AND is_active = true;
        IF NOT FOUND THEN
            RAISE EXCEPTION 'Product for variant % is inactive or not found', v_item.variant_id;
        END IF;

        -- Lock & verify inventory row
        SELECT * INTO v_inventory FROM public.inventory WHERE variant_id = v_item.variant_id FOR UPDATE;
        IF NOT FOUND THEN
            RAISE EXCEPTION 'No inventory record for variant %', v_item.variant_id;
        END IF;

        IF (v_inventory.stock_quantity - v_inventory.reserved_quantity) < v_item.quantity THEN
            RAISE EXCEPTION 'Insufficient stock for % (%). Requested %, Available %', 
                v_product.name, v_variant.weight, v_item.quantity, (v_inventory.stock_quantity - v_inventory.reserved_quantity);
        END IF;

        v_item_total := v_variant.price * v_item.quantity;
        v_subtotal := v_subtotal + v_item_total;
    END LOOP;

    -- 5. Server-Side Coupon Validation & Application (Atomic FOR UPDATE)
    IF p_coupon_code IS NOT NULL AND trim(p_coupon_code) <> '' THEN
        SELECT * INTO v_coupon 
        FROM public.coupons 
        WHERE code = upper(trim(p_coupon_code)) 
          AND is_active = true 
          AND (expires_at IS NULL OR expires_at > now()) 
        FOR UPDATE;

        IF FOUND THEN
            IF (v_coupon.usage_limit IS NULL OR v_coupon.times_used < v_coupon.usage_limit) AND
               (v_coupon.min_order_amount IS NULL OR v_subtotal >= v_coupon.min_order_amount) THEN
                
                IF v_coupon.discount_type = 'percentage' THEN
                    v_discount := round((v_subtotal * (v_coupon.discount_value / 100.0)), 2);
                    IF v_coupon.max_discount_amount IS NOT NULL AND v_discount > v_coupon.max_discount_amount THEN
                        v_discount := v_coupon.max_discount_amount;
                    END IF;
                ELSIF v_coupon.discount_type = 'fixed' THEN
                    v_discount := v_coupon.discount_value;
                END IF;

                -- Guard: Discount can NEVER exceed order subtotal
                IF v_discount > v_subtotal THEN
                    v_discount := v_subtotal;
                END IF;

                -- Update coupon usage counter atomically
                UPDATE public.coupons SET times_used = times_used + 1 WHERE id = v_coupon.id;
            END IF;
        END IF;
    END IF;

    -- 6. Calculate Final Shipping and Grand Total
    IF v_store_settings.free_delivery_threshold IS NOT NULL AND (v_subtotal - v_discount) >= v_store_settings.free_delivery_threshold THEN
        v_shipping_fee := 0;
    END IF;

    v_total := GREATEST((v_subtotal - v_discount) + v_shipping_fee, 0);

    -- 7. Insert Master Order Record (with Immutable Delivery Snapshot & Customer Identity Attribution)
    INSERT INTO public.orders (
        id,
        customer_id,
        guest_email,
        customer_name,
        customer_phone,
        shipping_address,
        subtotal,
        discount_amount,
        shipping_fee,
        total_amount,
        coupon_code,
        order_status,
        payment_method,
        payment_status,
        customer_notes,
        delivery_pincode,
        estimated_delivery_from,
        estimated_delivery_to
    ) VALUES (
        v_order_id,
        v_customer_id,
        CASE WHEN v_customer_id IS NULL THEN p_customer_email ELSE NULL END,
        p_customer_name,
        p_customer_phone,
        p_shipping_address,
        v_subtotal,
        v_discount,
        v_shipping_fee,
        v_total,
        p_coupon_code,
        'confirmed',
        p_payment_method,
        'pending',
        p_customer_notes,
        v_pincode,
        v_est_from,
        v_est_to
    );

    -- 8. Insert Order Items & Deduct Inventory & Record Stock History Audit
    FOR v_item IN 
        SELECT variant_id, SUM(quantity)::INTEGER AS quantity
        FROM jsonb_to_recordset(p_items) AS x(variant_id UUID, quantity INTEGER)
        GROUP BY variant_id
        ORDER BY variant_id
    LOOP
        SELECT * INTO v_variant FROM public.product_variants WHERE id = v_item.variant_id;
        SELECT * INTO v_product FROM public.products WHERE id = v_variant.product_id;
        SELECT * INTO v_inventory FROM public.inventory WHERE variant_id = v_item.variant_id FOR UPDATE;

        -- Insert snapshot order item
        INSERT INTO public.order_items (
            order_id,
            product_id,
            variant_id,
            product_name,
            variant_weight,
            unit_price,
            mrp_at_purchase,
            quantity,
            total_price,
            product_image_url
        ) VALUES (
            v_order_id,
            v_product.id,
            v_variant.id,
            v_product.name,
            v_variant.weight,
            v_variant.price,
            v_variant.mrp,
            v_item.quantity,
            (v_variant.price * v_item.quantity),
            COALESCE(v_product.images->>'main', v_product.image_url)
        );

        -- Deduct available stock atomically
        UPDATE public.inventory 
        SET stock_quantity = stock_quantity - v_item.quantity,
            updated_at = timezone('utc'::text, now())
        WHERE variant_id = v_item.variant_id;

        -- Append to stock audit history
        INSERT INTO public.stock_history (
            variant_id,
            change_amount,
            reason,
            reference_id,
            balance_after
        ) VALUES (
            v_item.variant_id,
            -v_item.quantity,
            'sale',
            v_order_id::text,
            (v_inventory.stock_quantity - v_item.quantity)
        );
    END LOOP;

    -- 9. Initialize Verified Payment Ledger Row
    INSERT INTO public.payments (
        order_id,
        amount,
        currency,
        payment_method,
        status,
        provider
    ) VALUES (
        v_order_id,
        v_total,
        'INR',
        p_payment_method,
        'pending',
        CASE 
            WHEN p_payment_method = 'razorpay' THEN 'razorpay'
            WHEN p_payment_method = 'stripe' THEN 'stripe'
            ELSE 'cash_on_delivery'
        END
    );

    -- 10. Return Structured Verified Receipt
    RETURN jsonb_build_object(
        'success', true,
        'order_id', v_order_id,
        'subtotal', v_subtotal,
        'discount', v_discount,
        'shipping_fee', v_shipping_fee,
        'total', v_total,
        'delivery_window', jsonb_build_object(
            'from', v_est_from,
            'to', v_est_to,
            'carrier', v_zone.carrier_partner
        )
    );
END;
$$;

-- Grant execution permissions
GRANT EXECUTE ON FUNCTION public.create_verified_order(TEXT, TEXT, TEXT, JSONB, JSONB, TEXT, TEXT, TEXT, TEXT) TO anon, authenticated;
