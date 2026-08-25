-- ==============================================================================
-- ZAIKA HERITAGE - COMPLETE ENTERPRISE SUPABASE DATABASE SCHEMA & RLS
-- Security Hardened | 14 Relational Tables | Server-Validated Order Engine
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 0. EXTENSIONS & PREREQUISITES
-- ------------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- 1. CATEGORIES TABLE
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    hindi_name TEXT,
    description TEXT,
    image_url TEXT,
    item_count INTEGER DEFAULT 0 CHECK (item_count >= 0),
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==============================================================================
-- 2. PRODUCTS TABLE
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    hindi_name TEXT,
    tagline TEXT,
    category_id TEXT REFERENCES public.categories(id) ON DELETE SET NULL,
    description TEXT NOT NULL,
    detailed_story TEXT,
    origin_region TEXT NOT NULL,
    harvest_season TEXT NOT NULL,
    aroma_profile TEXT,
    spice_level INTEGER DEFAULT 1 CHECK (spice_level BETWEEN 1 AND 5),
    badge TEXT,
    is_bestseller BOOLEAN DEFAULT false,
    is_featured BOOLEAN DEFAULT true,
    is_active BOOLEAN DEFAULT true,
    rating NUMERIC(3, 2) DEFAULT 4.90 CHECK (rating BETWEEN 0.0 AND 5.0),
    total_reviews INTEGER DEFAULT 0 CHECK (total_reviews >= 0),
    storage_instructions TEXT,
    shelf_life TEXT DEFAULT '12 Months',
    images JSONB NOT NULL DEFAULT '{"main": "", "packaging": "", "rawSpice": "", "culinary": ""}'::jsonb,
    nutrition JSONB DEFAULT '{}'::jsonb,
    ingredients TEXT[] DEFAULT '{}'::text[],
    best_for TEXT[] DEFAULT '{}'::text[],
    cooking_tips JSONB DEFAULT '[]'::jsonb,
    faqs JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==============================================================================
-- 3. PRODUCT VARIANTS TABLE
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.product_variants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id TEXT NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    weight TEXT NOT NULL,
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    mrp NUMERIC(10, 2) NOT NULL CHECK (mrp >= price),
    sku TEXT UNIQUE,
    unit TEXT DEFAULT 'pack',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT uq_product_variant UNIQUE (product_id, weight)
);

-- ==============================================================================
-- 4. DEDICATED INVENTORY TABLE (Admin-Only Direct Access)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    variant_id UUID UNIQUE NOT NULL REFERENCES public.product_variants(id) ON DELETE CASCADE,
    stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
    reserved_quantity INTEGER NOT NULL DEFAULT 0 CHECK (reserved_quantity >= 0),
    low_stock_threshold INTEGER NOT NULL DEFAULT 10 CHECK (low_stock_threshold >= 0),
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT chk_stock_reservations CHECK (stock_quantity >= reserved_quantity)
);

-- ==============================================================================
-- 5. CUSTOMER PROFILES TABLE (Linked to Supabase Auth)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.customer_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    saved_addresses JSONB DEFAULT '[]'::jsonb,
    dietary_preferences TEXT[] DEFAULT '{}'::text[],
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==============================================================================
-- 6. ADMIN USERS TABLE (Role-Based Access Control)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.admin_users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('super_admin', 'order_manager', 'inventory_manager', 'content_manager')),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==============================================================================
-- 7. COUPONS TABLE
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.coupons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT UNIQUE NOT NULL,
    discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
    discount_value NUMERIC(10, 2) NOT NULL CHECK (discount_value > 0),
    min_order_amount NUMERIC(10, 2) DEFAULT 0 CHECK (min_order_amount >= 0),
    max_discount_amount NUMERIC(10, 2) CHECK (max_discount_amount IS NULL OR max_discount_amount > 0),
    usage_limit INTEGER CHECK (usage_limit IS NULL OR usage_limit > 0),
    times_used INTEGER DEFAULT 0 CHECK (times_used >= 0),
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==============================================================================
-- 8. STORE SETTINGS TABLE
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.store_settings (
    id TEXT PRIMARY KEY DEFAULT 'default',
    store_name TEXT NOT NULL DEFAULT 'Zaika Heritage',
    logo_url TEXT,
    contact_email TEXT NOT NULL DEFAULT 'care@zaikaheritage.com',
    contact_phone TEXT NOT NULL DEFAULT '+91 98765 43210',
    free_delivery_threshold NUMERIC(10, 2) NOT NULL DEFAULT 499.00 CHECK (free_delivery_threshold >= 0),
    default_shipping_fee NUMERIC(10, 2) NOT NULL DEFAULT 60.00 CHECK (default_shipping_fee >= 0),
    currency TEXT NOT NULL DEFAULT 'INR',
    currency_symbol TEXT NOT NULL DEFAULT '₹',
    business_address JSONB DEFAULT '{"street": "42 Heritage Spice Way", "city": "Kochi", "state": "Kerala", "pincode": "682001", "country": "India"}'::jsonb,
    is_store_open BOOLEAN DEFAULT true,
    is_cod_enabled BOOLEAN DEFAULT true,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==============================================================================
-- 9. HOMEPAGE CONTENT TABLE
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.homepage_content (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_key TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    subtitle TEXT,
    content_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==============================================================================
-- 10. ORDERS TABLE (Zero-Trust Server Architecture)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.orders (
    id TEXT PRIMARY KEY,
    customer_id UUID REFERENCES public.customer_profiles(id) ON DELETE SET NULL,
    guest_email TEXT,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    shipping_address JSONB NOT NULL,
    subtotal NUMERIC(10, 2) NOT NULL CHECK (subtotal >= 0),
    discount_amount NUMERIC(10, 2) DEFAULT 0 CHECK (discount_amount >= 0),
    shipping_fee NUMERIC(10, 2) DEFAULT 0 CHECK (shipping_fee >= 0),
    total_amount NUMERIC(10, 2) NOT NULL CHECK (total_amount >= 0),
    coupon_code TEXT,
    order_status TEXT DEFAULT 'confirmed' CHECK (order_status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded')),
    payment_method TEXT NOT NULL CHECK (payment_method IN ('cod', 'razorpay', 'stripe', 'upi_qr', 'netbanking')),
    payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
    admin_notes TEXT,
    customer_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==============================================================================
-- 11. ORDER ITEMS TABLE (Immutable Historical Price Snapshots)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id TEXT NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id TEXT REFERENCES public.products(id) ON DELETE SET NULL,
    variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
    product_name TEXT NOT NULL,
    variant_weight TEXT NOT NULL,
    unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
    mrp_at_purchase NUMERIC(10, 2) NOT NULL CHECK (mrp_at_purchase >= unit_price),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    total_price NUMERIC(10, 2) NOT NULL CHECK (total_price >= 0),
    product_image_url TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==============================================================================
-- 12. PAYMENTS TABLE (Strictly Non-Sensitive Metadata)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id TEXT NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    payment_provider TEXT NOT NULL CHECK (payment_provider IN ('cod', 'razorpay', 'stripe', 'upi_qr', 'netbanking')),
    transaction_id TEXT UNIQUE,
    payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
    amount NUMERIC(10, 2) NOT NULL CHECK (amount >= 0),
    currency TEXT NOT NULL DEFAULT 'INR',
    payment_method TEXT NOT NULL CHECK (payment_method IN ('cod', 'razorpay', 'stripe', 'upi_qr', 'netbanking')),
    provider_response_metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==============================================================================
-- 13. STOCK HISTORY TABLE (Comprehensive Inventory Audit Trail)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.stock_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    variant_id UUID NOT NULL REFERENCES public.product_variants(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL CHECK (event_type IN ('restock', 'customer_order', 'cancellation', 'refund', 'damaged_stock', 'manual_correction')),
    previous_quantity INTEGER NOT NULL CHECK (previous_quantity >= 0),
    quantity_change INTEGER NOT NULL,
    new_quantity INTEGER NOT NULL CHECK (new_quantity >= 0),
    order_id TEXT REFERENCES public.orders(id) ON DELETE SET NULL,
    reason TEXT NOT NULL,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==============================================================================
-- 14. REVIEWS TABLE
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id TEXT NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES public.customer_profiles(id) ON DELETE SET NULL,
    author_name TEXT NOT NULL,
    location TEXT,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    title TEXT,
    comment TEXT NOT NULL,
    dish_cooked TEXT,
    verified_purchase BOOLEAN DEFAULT false,
    is_approved BOOLEAN DEFAULT false,
    helpful_count INTEGER DEFAULT 0 CHECK (helpful_count >= 0),
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==============================================================================
-- INDEXES FOR HIGH PERFORMANCE & REPORTING
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_active ON public.products(is_active);
CREATE INDEX IF NOT EXISTS idx_product_variants_product ON public.product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_inventory_variant ON public.inventory(variant_id);
CREATE INDEX IF NOT EXISTS idx_orders_customer ON public.orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_order ON public.payments(order_id);
CREATE INDEX IF NOT EXISTS idx_stock_history_variant ON public.stock_history(variant_id);
CREATE INDEX IF NOT EXISTS idx_reviews_product ON public.reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_reviews_approved ON public.reviews(is_approved);
CREATE INDEX IF NOT EXISTS idx_coupons_code ON public.coupons(code);

-- ==============================================================================
-- HELPER FUNCTIONS FOR SECURITY & RBAC (Hardened with Fixed search_path)
-- ==============================================================================

-- 1. Hardened RBAC Helper Function
CREATE OR REPLACE FUNCTION public.is_admin(allowed_roles TEXT[] DEFAULT ARRAY['super_admin', 'order_manager', 'inventory_manager', 'content_manager'])
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, pg_temp
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM public.admin_users 
    WHERE id = auth.uid() 
      AND is_active = true 
      AND role = ANY(allowed_roles)
  );
$$;

-- Explicitly configure execution privileges for security
REVOKE ALL ON FUNCTION public.is_admin(TEXT[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin(TEXT[]) TO authenticated, anon;

-- 2. Secure Public Stock Availability Helper Function (Zero Data Leakage)
CREATE OR REPLACE FUNCTION public.get_variant_stock_status(p_variant_id UUID)
RETURNS JSONB
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, pg_temp
STABLE
AS $$
  SELECT jsonb_build_object(
    'variant_id', i.variant_id,
    'in_stock', ((i.stock_quantity - i.reserved_quantity) > 0),
    'is_low_stock', ((i.stock_quantity - i.reserved_quantity) > 0 AND (i.stock_quantity - i.reserved_quantity) <= i.low_stock_threshold)
  )
  FROM public.inventory i
  WHERE i.variant_id = p_variant_id;
$$;

REVOKE ALL ON FUNCTION public.get_variant_stock_status(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_variant_stock_status(UUID) TO anon, authenticated;

-- 3. Secure Public View for Storefront Catalog Availability
CREATE OR REPLACE VIEW public.product_variant_availability AS
SELECT 
    v.id AS variant_id,
    v.product_id,
    v.weight,
    v.price,
    v.mrp,
    v.sku,
    v.is_active,
    COALESCE(((i.stock_quantity - i.reserved_quantity) > 0), false) AS in_stock,
    COALESCE(((i.stock_quantity - i.reserved_quantity) > 0 AND (i.stock_quantity - i.reserved_quantity) <= i.low_stock_threshold), false) AS is_low_stock
FROM public.product_variants v
LEFT JOIN public.inventory i ON v.id = i.variant_id
WHERE v.is_active = true;

GRANT SELECT ON public.product_variant_availability TO anon, authenticated;

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homepage_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- 1. Categories
DROP POLICY IF EXISTS "Public can view active categories" ON public.categories;
CREATE POLICY "Public can view active categories" 
ON public.categories FOR SELECT 
USING ((is_active = true) OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage categories" ON public.categories;
CREATE POLICY "Admins manage categories" 
ON public.categories FOR ALL 
USING (public.is_admin(ARRAY['super_admin', 'content_manager']));

-- 2. Products
DROP POLICY IF EXISTS "Public can view active products" ON public.products;
CREATE POLICY "Public can view active products" 
ON public.products FOR SELECT 
USING ((is_active = true) OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage products" ON public.products;
CREATE POLICY "Admins manage products" 
ON public.products FOR ALL 
USING (public.is_admin(ARRAY['super_admin', 'content_manager', 'inventory_manager']));

-- 3. Product Variants
DROP POLICY IF EXISTS "Public can view active variants" ON public.product_variants;
CREATE POLICY "Public can view active variants" 
ON public.product_variants FOR SELECT 
USING ((is_active = true) OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage variants" ON public.product_variants;
CREATE POLICY "Admins manage variants" 
ON public.product_variants FOR ALL 
USING (public.is_admin(ARRAY['super_admin', 'content_manager', 'inventory_manager']));

-- 4. Inventory (Admin-Only Direct Access)
DROP POLICY IF EXISTS "Admins view inventory" ON public.inventory;
CREATE POLICY "Admins view inventory" 
ON public.inventory FOR SELECT 
USING (public.is_admin(ARRAY['super_admin', 'inventory_manager']));

DROP POLICY IF EXISTS "Admins manage inventory" ON public.inventory;
CREATE POLICY "Admins manage inventory" 
ON public.inventory FOR ALL 
USING (public.is_admin(ARRAY['super_admin', 'inventory_manager']));

-- 5. Customer Profiles
DROP POLICY IF EXISTS "Customers can view their own profile" ON public.customer_profiles;
CREATE POLICY "Customers can view their own profile" 
ON public.customer_profiles FOR SELECT 
USING ((auth.uid() = id) OR public.is_admin());

DROP POLICY IF EXISTS "Customers can update their own profile" ON public.customer_profiles;
CREATE POLICY "Customers can update their own profile" 
ON public.customer_profiles FOR UPDATE 
USING (auth.uid() = id);

DROP POLICY IF EXISTS "Customers can insert their profile" ON public.customer_profiles;
CREATE POLICY "Customers can insert their profile" 
ON public.customer_profiles FOR INSERT 
WITH CHECK (auth.uid() = id);

-- 6. Admin Users
DROP POLICY IF EXISTS "Super admins manage admin users" ON public.admin_users;
CREATE POLICY "Super admins manage admin users" 
ON public.admin_users FOR ALL 
USING (public.is_admin(ARRAY['super_admin']));

DROP POLICY IF EXISTS "Admins can view own admin profile" ON public.admin_users;
CREATE POLICY "Admins can view own admin profile" 
ON public.admin_users FOR SELECT 
USING (auth.uid() = id);

-- 7. Coupons
DROP POLICY IF EXISTS "Public can view active valid coupons" ON public.coupons;
CREATE POLICY "Public can view active valid coupons" 
ON public.coupons FOR SELECT 
USING (((is_active = true) AND (expires_at IS NULL OR expires_at > now())) OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage coupons" ON public.coupons;
CREATE POLICY "Admins manage coupons" 
ON public.coupons FOR ALL 
USING (public.is_admin(ARRAY['super_admin', 'order_manager']));

-- 8. Store Settings
DROP POLICY IF EXISTS "Public can view store settings" ON public.store_settings;
CREATE POLICY "Public can view store settings" 
ON public.store_settings FOR SELECT 
USING (true);

DROP POLICY IF EXISTS "Super admins manage store settings" ON public.store_settings;
CREATE POLICY "Super admins manage store settings" 
ON public.store_settings FOR ALL 
USING (public.is_admin(ARRAY['super_admin']));

-- 9. Homepage Content
DROP POLICY IF EXISTS "Public can view active homepage sections" ON public.homepage_content;
CREATE POLICY "Public can view active homepage sections" 
ON public.homepage_content FOR SELECT 
USING ((is_active = true) OR public.is_admin());

DROP POLICY IF EXISTS "Content managers manage homepage content" ON public.homepage_content;
CREATE POLICY "Content managers manage homepage content" 
ON public.homepage_content FOR ALL 
USING (public.is_admin(ARRAY['super_admin', 'content_manager']));

-- 10. Orders (Strict Zero-Trust Access)
DROP POLICY IF EXISTS "Customers can view only their own orders" ON public.orders;
CREATE POLICY "Customers can view only their own orders" 
ON public.orders FOR SELECT 
USING (
  ((auth.uid() IS NOT NULL) AND (customer_id = auth.uid())) 
  OR public.is_admin(ARRAY['super_admin', 'order_manager'])
);

DROP POLICY IF EXISTS "Admins manage orders" ON public.orders;
CREATE POLICY "Admins manage orders" 
ON public.orders FOR UPDATE 
USING (public.is_admin(ARRAY['super_admin', 'order_manager']));

-- 11. Order Items (Inherits Order-Level Security)
DROP POLICY IF EXISTS "Customers can view order items for own orders" ON public.order_items;
CREATE POLICY "Customers can view order items for own orders" 
ON public.order_items FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.orders 
    WHERE orders.id = order_items.order_id 
      AND (((auth.uid() IS NOT NULL) AND (orders.customer_id = auth.uid())) OR public.is_admin(ARRAY['super_admin', 'order_manager']))
  )
);

-- 12. Payments (Strict Metadata-Only Read Access)
DROP POLICY IF EXISTS "Customers view payment status of own orders" ON public.payments;
CREATE POLICY "Customers view payment status of own orders" 
ON public.payments FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.orders 
    WHERE orders.id = payments.order_id 
      AND (((auth.uid() IS NOT NULL) AND (orders.customer_id = auth.uid())) OR public.is_admin(ARRAY['super_admin', 'order_manager']))
  )
);

DROP POLICY IF EXISTS "Admins manage payments" ON public.payments;
CREATE POLICY "Admins manage payments" 
ON public.payments FOR ALL 
USING (public.is_admin(ARRAY['super_admin', 'order_manager']));

-- 13. Stock History (Audit Trail Access)
DROP POLICY IF EXISTS "Admins can view stock history" ON public.stock_history;
CREATE POLICY "Admins can view stock history" 
ON public.stock_history FOR SELECT 
USING (public.is_admin(ARRAY['super_admin', 'inventory_manager']));

DROP POLICY IF EXISTS "Inventory managers can record stock history" ON public.stock_history;
CREATE POLICY "Inventory managers can record stock history" 
ON public.stock_history FOR INSERT 
WITH CHECK (public.is_admin(ARRAY['super_admin', 'inventory_manager']));

-- 14. Reviews
DROP POLICY IF EXISTS "Public can view approved reviews" ON public.reviews;
CREATE POLICY "Public can view approved reviews" 
ON public.reviews FOR SELECT 
USING ((is_approved = true) OR public.is_admin());

DROP POLICY IF EXISTS "Authenticated customers can submit reviews" ON public.reviews;
CREATE POLICY "Authenticated customers can submit reviews" 
ON public.reviews FOR INSERT 
WITH CHECK ((auth.uid() IS NOT NULL) AND ((customer_id = auth.uid()) OR (customer_id IS NULL)));

DROP POLICY IF EXISTS "Admins moderate reviews" ON public.reviews;
CREATE POLICY "Admins moderate reviews" 
ON public.reviews FOR ALL 
USING (public.is_admin(ARRAY['super_admin', 'content_manager']));

-- ==============================================================================
-- 15. SECURE TRANSACTIONAL ORDER PLACEMENT ENGINE (Zero-Trust Server Function)
-- ==============================================================================
DROP FUNCTION IF EXISTS public.create_verified_order(TEXT, TEXT, TEXT, TEXT, JSONB, JSONB, TEXT, TEXT, TEXT);
DROP FUNCTION IF EXISTS public.create_verified_order(UUID, TEXT, TEXT, TEXT, JSONB, JSONB, TEXT, TEXT, TEXT);
DROP FUNCTION IF EXISTS public.create_verified_order(UUID, TEXT, TEXT, TEXT, JSONB, JSONB, TEXT, TEXT);
DROP FUNCTION IF EXISTS public.create_verified_order(UUID, TEXT, TEXT, TEXT, JSONB, JSONB, TEXT);
DROP FUNCTION IF EXISTS public.create_verified_order(UUID, TEXT, TEXT, TEXT, JSONB, JSONB);
DROP FUNCTION IF EXISTS public.create_verified_order(TEXT, TEXT, TEXT, TEXT, JSONB, JSONB, TEXT, TEXT);
DROP FUNCTION IF EXISTS public.create_verified_order(TEXT, TEXT, TEXT, TEXT, JSONB, JSONB, TEXT);
DROP FUNCTION IF EXISTS public.create_verified_order(TEXT, TEXT, TEXT, TEXT, JSONB, JSONB);
DROP FUNCTION IF EXISTS public.create_verified_order(TEXT, TEXT, TEXT, JSONB, JSONB, TEXT, TEXT, TEXT);

CREATE OR REPLACE FUNCTION public.create_verified_order(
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
    v_order_id UUID := gen_random_uuid();
    v_item RECORD;
    v_variant RECORD;
    v_product RECORD;
    v_inventory RECORD;
    v_coupon RECORD;
    v_store_settings RECORD;
    
    v_subtotal NUMERIC(10, 2) := 0;
    v_discount NUMERIC(10, 2) := 0;
    v_shipping_fee NUMERIC(10, 2) := 0;
    v_total NUMERIC(10, 2) := 0;
    v_item_total NUMERIC(10, 2);
    
    v_customer_id UUID := auth.uid();
    v_item_count INTEGER;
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

    -- 2. Fetch Store Settings for shipping rules
    SELECT * INTO v_store_settings FROM public.store_settings WHERE id = 'default' LIMIT 1;
    IF NOT FOUND THEN
        v_shipping_fee := 60.00;
    ELSE
        v_shipping_fee := v_store_settings.default_shipping_fee;
    END IF;

    -- Store Operational Closure Check
    IF v_store_settings.is_store_open IS FALSE THEN
        RAISE EXCEPTION
          'The store is temporarily closed and not accepting new orders at this time.'
          USING ERRCODE = 'P0001',
                DETAIL = 'STORE_CLOSED';
    END IF;

    -- Cash on Delivery (COD) Global Availability Check
    IF lower(p_payment_method) = 'cod'
       AND v_store_settings.is_cod_enabled IS FALSE THEN
        RAISE EXCEPTION
          'Cash on Delivery (COD) is currently disabled. Please select an alternate payment method.'
          USING ERRCODE = 'P0001',
                DETAIL = 'COD_DISABLED';
    END IF;

    -- 3. Aggregate & Validate Duplicate Variant Requests (Deadlock-Free Sorted Processing)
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

    -- 4. Server-Side Coupon Validation & Application
    IF p_coupon_code IS NOT NULL AND trim(p_coupon_code) <> '' THEN
        SELECT * INTO v_coupon 
        FROM public.coupons 
        WHERE code = upper(trim(p_coupon_code)) 
          AND is_active = true 
          AND (expires_at IS NULL OR expires_at > now()) 
        FOR UPDATE;

        IF FOUND THEN
            -- Check usage limit constraint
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

                -- Update coupon usage counter safely within transaction
                UPDATE public.coupons SET times_used = times_used + 1 WHERE id = v_coupon.id;
            END IF;
        END IF;
    END IF;

    -- 5. Calculate Final Shipping and Grand Total
    IF v_store_settings.free_delivery_threshold IS NOT NULL AND (v_subtotal - v_discount) >= v_store_settings.free_delivery_threshold THEN
        v_shipping_fee := 0;
    END IF;

    v_total := GREATEST((v_subtotal - v_discount) + v_shipping_fee, 0);

    -- 6. Insert Master Order Record with server-generated UUID (customer_id = auth.uid() when authenticated)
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
        customer_notes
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
        'pending', -- All payment methods start as 'pending' until verified
        p_customer_notes
    );

    -- 7. Insert Order Items & Deduct Inventory & Record Stock History Audit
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
            v_order_id,
            'Customer order placement',
            NULL
        );
    END LOOP;

    -- 8. Insert Initial Payment Ledger Record (Payment Status: pending)
    INSERT INTO public.payments (
        order_id,
        payment_provider,
        transaction_id,
        payment_status,
        amount,
        currency,
        payment_method
    ) VALUES (
        v_order_id,
        p_payment_method,
        'TXN-' || v_order_id::text,
        'pending',
        v_total,
        'INR',
        p_payment_method
    );

    RETURN jsonb_build_object(
        'success', true,
        'order_id', v_order_id,
        'subtotal', v_subtotal,
        'discount', v_discount,
        'shipping_fee', v_shipping_fee,
        'total', v_total
    );
END;
$$;

REVOKE ALL ON FUNCTION public.create_verified_order(TEXT, TEXT, TEXT, JSONB, JSONB, TEXT, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_verified_order(TEXT, TEXT, TEXT, JSONB, JSONB, TEXT, TEXT, TEXT) TO anon, authenticated;

-- ==============================================================================
-- 16. DEFAULT SEED DATA (Store Settings & Standard Promo Codes)
-- ==============================================================================
INSERT INTO public.store_settings (id, store_name, contact_email, contact_phone, free_delivery_threshold, default_shipping_fee)
VALUES ('default', 'Zaika Heritage', 'care@zaikaheritage.com', '+91 98765 43210', 499.00, 60.00)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.coupons (code, discount_type, discount_value, min_order_amount, description, is_active)
VALUES 
    ('ZAIKA10', 'percentage', 10.00, 499.00, '10% off on orders above ₹499', true),
    ('TASTE50', 'fixed', 50.00, 399.00, 'Flat ₹50 off on minimum cart of ₹399', true),
    ('ROYAL20', 'percentage', 20.00, 999.00, '20% off on heritage gift chests & bulk orders above ₹999', true)
ON CONFLICT (code) DO NOTHING;
