-- ==============================================================================
-- REMEDIATION FOR SUPABASE SECURITY ADVISOR: Security Definer View
-- View: public.product_variant_availability
-- ==============================================================================

ALTER VIEW public.product_variant_availability
SET (security_invoker = true);
