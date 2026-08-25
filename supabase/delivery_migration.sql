-- ==============================================================================
-- ZAIKA HERITAGE - DELIVERY ESTIMATE & PINCODE ZONE MIGRATION
-- Non-Destructive Additive Migration | PIN-Based Delivery Windows
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. EXTEND STORE SETTINGS (Order Processing Time)
-- ------------------------------------------------------------------------------
ALTER TABLE public.store_settings 
ADD COLUMN IF NOT EXISTS order_processing_min_days INTEGER NOT NULL DEFAULT 1 CHECK (order_processing_min_days >= 0),
ADD COLUMN IF NOT EXISTS order_processing_max_days INTEGER NOT NULL DEFAULT 2 CHECK (order_processing_max_days >= order_processing_min_days);

-- ------------------------------------------------------------------------------
-- 2. EXTEND ORDERS TABLE (Immutable Delivery Window Snapshots)
-- ------------------------------------------------------------------------------
ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS delivery_pincode TEXT,
ADD COLUMN IF NOT EXISTS estimated_delivery_from DATE,
ADD COLUMN IF NOT EXISTS estimated_delivery_to DATE;

-- ------------------------------------------------------------------------------
-- 3. CREATE DELIVERY ZONES TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.delivery_zones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    zone_name TEXT NOT NULL,
    pincode TEXT UNIQUE NOT NULL,
    min_delivery_days INTEGER NOT NULL DEFAULT 2 CHECK (min_delivery_days >= 0),
    max_delivery_days INTEGER NOT NULL DEFAULT 5 CHECK (max_delivery_days >= min_delivery_days),
    shipping_fee_override NUMERIC(10, 2) CHECK (shipping_fee_override IS NULL OR shipping_fee_override >= 0),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Indexes for rapid pincode lookup and active zone filtering
CREATE INDEX IF NOT EXISTS idx_delivery_zones_pincode ON public.delivery_zones(pincode);
CREATE INDEX IF NOT EXISTS idx_delivery_zones_active ON public.delivery_zones(is_active);

-- ------------------------------------------------------------------------------
-- 4. ROW LEVEL SECURITY (RLS) FOR DELIVERY ZONES (Admin-Only Direct Access)
-- ------------------------------------------------------------------------------
ALTER TABLE public.delivery_zones ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins view delivery zones" ON public.delivery_zones;
CREATE POLICY "Admins view delivery zones" 
ON public.delivery_zones FOR SELECT 
USING (public.is_admin(ARRAY['super_admin', 'order_manager']));

DROP POLICY IF EXISTS "Admins manage delivery zones" ON public.delivery_zones;
CREATE POLICY "Admins manage delivery zones" 
ON public.delivery_zones FOR ALL 
USING (public.is_admin(ARRAY['super_admin', 'order_manager']));

-- ------------------------------------------------------------------------------
-- 5. SECURE PUBLIC DELIVERY ESTIMATE FUNCTION (Zero Data Leakage)
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_delivery_estimate(p_pincode TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
STABLE
AS $$
DECLARE
    v_clean_pincode TEXT;
    v_zone RECORD;
    v_store_settings RECORD;
    v_proc_min INTEGER := 1;
    v_proc_max INTEGER := 2;
    v_total_min INTEGER;
    v_total_max INTEGER;
    v_est_from DATE;
    v_est_to DATE;
BEGIN
    -- 1. Clean and Validate 6-digit Indian PIN Code format
    v_clean_pincode := trim(COALESCE(p_pincode, ''));
    IF v_clean_pincode !~ '^[1-9][0-9]{5}$' THEN
        RETURN jsonb_build_object(
            'serviceable', false,
            'pincode', v_clean_pincode,
            'message', 'Invalid PIN code format. Please enter a valid 6-digit PIN code.'
        );
    END IF;

    -- 2. Fetch Store Processing Buffer
    SELECT * INTO v_store_settings FROM public.store_settings WHERE id = 'default' LIMIT 1;
    IF FOUND THEN
        v_proc_min := COALESCE(v_store_settings.order_processing_min_days, 1);
        v_proc_max := COALESCE(v_store_settings.order_processing_max_days, 2);
    END IF;

    -- 3. Match Active Delivery Zone
    SELECT * INTO v_zone 
    FROM public.delivery_zones 
    WHERE pincode = v_clean_pincode AND is_active = true 
    LIMIT 1;

    IF NOT FOUND THEN
        RETURN jsonb_build_object(
            'serviceable', false,
            'pincode', v_clean_pincode,
            'message', 'Delivery is currently not available for this PIN code.'
        );
    END IF;

    -- 4. Calculate Delivery Days (Processing Buffer + Transit Days)
    v_total_min := v_proc_min + v_zone.min_delivery_days;
    v_total_max := v_proc_max + v_zone.max_delivery_days;

    v_est_from := CURRENT_DATE + v_total_min;
    v_est_to := CURRENT_DATE + v_total_max;

    RETURN jsonb_build_object(
        'serviceable', true,
        'pincode', v_clean_pincode,
        'zone_name', v_zone.zone_name,
        'min_delivery_days', v_total_min,
        'max_delivery_days', v_total_max,
        'estimated_from', v_est_from,
        'estimated_to', v_est_to,
        'formatted_window', to_char(v_est_from, 'Mon DD') || ' – ' || to_char(v_est_to, 'Mon DD, YYYY')
    );
END;
$$;

-- Secure Permissions: Public can execute estimate function safely
REVOKE ALL ON FUNCTION public.get_delivery_estimate(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_delivery_estimate(TEXT) TO anon, authenticated;

-- ------------------------------------------------------------------------------
-- 6. UPDATED SECURE TRANSACTIONAL CHECKOUT ENGINE (With Delivery Estimation)
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_verified_order(
    p_order_id TEXT,
    p_customer_name TEXT,
    p_customer_email TEXT,
    p_customer_phone TEXT,
    p_shipping_address JSONB,
    p_items JSONB, -- Array of objects: [{"variant_id": "...", "quantity": 2}]
    p_coupon_code TEXT DEFAULT NULL,
    p_payment_method TEXT DEFAULT 'cod',
    p_customer_notes TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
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
    -- If authenticated customer, ensure profile row exists to prevent FK violation
    IF v_customer_id IS NOT NULL THEN
        INSERT INTO public.customer_profiles (id, full_name, email, phone)
        VALUES (v_customer_id, p_customer_name, p_customer_email, p_customer_phone)
        ON CONFLICT (id) DO UPDATE SET
            updated_at = timezone('utc'::text, now())
            WHERE customer_profiles.id = v_customer_id;
    END IF;

    -- 1. Server-Side Input Validations
    IF p_order_id IS NULL OR trim(p_order_id) = '' THEN
        RAISE EXCEPTION 'Order ID is required';
    END IF;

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

    IF p_payment_method NOT IN ('cod', 'razorpay', 'stripe', 'upi_qr', 'netbanking') THEN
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

    -- 3. Fetch Store Settings for default shipping & processing buffers
    SELECT * INTO v_store_settings FROM public.store_settings WHERE id = 'default' LIMIT 1;
    IF NOT FOUND THEN
        v_shipping_fee := 60.00;
        v_proc_min := 1;
        v_proc_max := 2;
    ELSE
        v_shipping_fee := v_store_settings.default_shipping_fee;
        v_proc_min := COALESCE(v_store_settings.order_processing_min_days, 1);
        v_proc_max := COALESCE(v_store_settings.order_processing_max_days, 2);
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

    -- 5. Server-Side Coupon Validation & Application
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

    -- 7. Insert Master Order Record (with Immutable Delivery Snapshot)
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
        p_order_id,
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
            p_order_id,
            v_product.id,
            v_variant.id,
            v_product.name,
            v_variant.weight,
            v_variant.price,
            v_variant.mrp,
            v_item.quantity,
            (v_variant.price * v_item.quantity),
            v_product.images->>'main'
        );

        -- Deduct inventory stock
        UPDATE public.inventory 
        SET stock_quantity = stock_quantity - v_item.quantity,
            updated_at = timezone('utc'::text, now())
        WHERE variant_id = v_item.variant_id;

        -- Record immutable stock history
        INSERT INTO public.stock_history (
            variant_id,
            event_type,
            previous_quantity,
            quantity_change,
            new_quantity,
            order_id,
            reason,
            created_by
        ) VALUES (
            v_item.variant_id,
            'customer_order',
            v_inventory.stock_quantity,
            -v_item.quantity,
            (v_inventory.stock_quantity - v_item.quantity),
            p_order_id,
            'Customer order placement',
            v_customer_id
        );
    END LOOP;

    -- 9. Insert Initial Payment Ledger Record (Payment Status: pending)
    INSERT INTO public.payments (
        order_id,
        payment_provider,
        transaction_id,
        payment_status,
        amount,
        currency,
        payment_method
    ) VALUES (
        p_order_id,
        p_payment_method,
        'TXN-' || p_order_id,
        'pending',
        v_total,
        'INR',
        p_payment_method
    );

    RETURN jsonb_build_object(
        'success', true,
        'order_id', p_order_id,
        'subtotal', v_subtotal,
        'discount', v_discount,
        'shipping_fee', v_shipping_fee,
        'total', v_total,
        'estimated_delivery_from', v_est_from,
        'estimated_delivery_to', v_est_to
    );
END;
$$;

REVOKE ALL ON FUNCTION public.create_verified_order(TEXT, TEXT, TEXT, TEXT, JSONB, JSONB, TEXT, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_verified_order(TEXT, TEXT, TEXT, TEXT, JSONB, JSONB, TEXT, TEXT, TEXT) TO anon, authenticated;

-- ------------------------------------------------------------------------------
-- 7. INITIAL SEED DELIVERY ZONES (Non-Destructive Insert)
-- ------------------------------------------------------------------------------
INSERT INTO public.delivery_zones (zone_name, pincode, min_delivery_days, max_delivery_days, shipping_fee_override, is_active)
VALUES
    ('Sahjanwa / Gorakhpur (Local Express)', '273209', 1, 2, 40.00, true),
    ('Gorakhpur City', '273001', 1, 2, 40.00, true),
    ('Lucknow Central', '226001', 2, 3, NULL, true),
    ('Delhi NCR', '110001', 2, 4, NULL, true),
    ('Mumbai Metro', '400001', 3, 5, NULL, true),
    ('Bengaluru Urban', '560001', 3, 5, NULL, true),
    ('Kochi / Kerala Spice Hub', '682001', 3, 5, NULL, true),
    ('Kolkata Central', '700001', 3, 5, NULL, true),
    ('Hyderabad Central', '500001', 3, 5, NULL, true),
    ('Jaipur Heritage Zone', '302001', 2, 4, NULL, true)
ON CONFLICT (pincode) DO NOTHING;
