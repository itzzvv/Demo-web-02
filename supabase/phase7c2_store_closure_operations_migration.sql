-- ==============================================================================
-- ZAIKA HERITAGE - PHASE 7C-2: STORE CLOSURE, HOLIDAY & MAINTENANCE OPERATIONS
-- Non-Destructive Additive Migration | Idempotent Column Additions
-- ==============================================================================

-- 1. ADD NEW OPERATIONAL & CLOSURE COLUMNS TO public.store_settings (id = 'default')
ALTER TABLE public.store_settings
ADD COLUMN IF NOT EXISTS processing_buffer_min_days INTEGER DEFAULT 1,
ADD COLUMN IF NOT EXISTS processing_buffer_max_days INTEGER DEFAULT 2,
ADD COLUMN IF NOT EXISTS closure_mode VARCHAR(20) DEFAULT 'temporary',
ADD COLUMN IF NOT EXISTS closure_message TEXT,
ADD COLUMN IF NOT EXISTS maintenance_message TEXT,
ADD COLUMN IF NOT EXISTS reopening_at TIMESTAMPTZ;

-- 2. ENSURE DEFAULT ROW HAS SAFE DEFAULTS FOR PROCESSING BUFFERS
UPDATE public.store_settings
SET 
  processing_buffer_min_days = COALESCE(processing_buffer_min_days, 1),
  processing_buffer_max_days = COALESCE(processing_buffer_max_days, 2)
WHERE id = 'default';

-- 3. ADD COLUMN CONSTRAINT FOR closure_mode VIA SAFE IDEMPOTENT CHECK
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'chk_store_settings_closure_mode'
    ) THEN
        ALTER TABLE public.store_settings
        ADD CONSTRAINT chk_store_settings_closure_mode
        CHECK (closure_mode IS NULL OR closure_mode IN ('holiday', 'maintenance', 'temporary', 'closed'));
    END IF;
END $$;

-- 4. ENSURE PERMISSIONS
GRANT SELECT ON public.store_settings TO anon, authenticated;
GRANT ALL ON public.store_settings TO service_role;
