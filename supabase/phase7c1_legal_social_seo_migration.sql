-- ==============================================================================
-- ZAIKA HERITAGE - PHASE 7C-1: LEGAL, CONTACT, SOCIAL & SEO SETTINGS MIGRATION
-- Non-Destructive Additive Migration | Idempotent Column Additions
-- ==============================================================================

-- 1. ADD NEW COLUMNS TO public.store_settings (id = 'default')
ALTER TABLE public.store_settings
ADD COLUMN IF NOT EXISTS legal_business_name TEXT,
ADD COLUMN IF NOT EXISTS gstin VARCHAR(15),
ADD COLUMN IF NOT EXISTS fssai_license_number VARCHAR(14),
ADD COLUMN IF NOT EXISTS whatsapp_number VARCHAR(20),
ADD COLUMN IF NOT EXISTS social_links JSONB DEFAULT '{"instagram": "", "facebook": "", "youtube": "", "twitter": ""}'::jsonb,
ADD COLUMN IF NOT EXISTS seo_settings JSONB DEFAULT '{"meta_title": "", "meta_description": "", "meta_keywords": ""}'::jsonb;

-- 2. ADD COLUMN CONSTRAINTS (IF APPLICABLE) VIA SAFE CHECKS
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'chk_store_settings_gstin_format'
    ) THEN
        ALTER TABLE public.store_settings
        ADD CONSTRAINT chk_store_settings_gstin_format
        CHECK (gstin IS NULL OR gstin = '' OR gstin ~ '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$');
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'chk_store_settings_fssai_format'
    ) THEN
        ALTER TABLE public.store_settings
        ADD CONSTRAINT chk_store_settings_fssai_format
        CHECK (fssai_license_number IS NULL OR fssai_license_number = '' OR fssai_license_number ~ '^[0-9]{14}$');
    END IF;
END $$;

-- 3. ENSURE PERMISSIONS
GRANT SELECT ON public.store_settings TO anon, authenticated;
GRANT ALL ON public.store_settings TO service_role;
