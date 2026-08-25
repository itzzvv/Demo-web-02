import { supabase } from './supabase';
import { StoreSettings, StoreClosureMode } from '../types';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  id: 'default',
  store_name: 'Zaika Heritage',
  logo_url: null,
  contact_email: 'namaste@zaikaheritage.com',
  contact_phone: '+91 (011) 2389-4400',
  free_delivery_threshold: 499,
  default_shipping_fee: 60,
  currency: 'INR',
  currency_symbol: '₹',
  business_address: {
    street: 'Spice Mills, Civil Lines',
    city: 'Delhi',
    state: 'Delhi',
    country: 'India',
    pincode: '110054'
  },
  is_store_open: true,
  is_cod_enabled: true,
  processing_buffer_min_days: 1,
  processing_buffer_max_days: 2,
  legal_business_name: null,
  gstin: null,
  fssai_license_number: null,
  whatsapp_number: null,
  social_links: {
    instagram: '',
    facebook: '',
    youtube: '',
    twitter: ''
  },
  seo_settings: {
    meta_title: '',
    meta_description: '',
    meta_keywords: ''
  },
  closure_mode: 'temporary',
  closure_message: null,
  maintenance_message: null,
  reopening_at: null,
  updated_at: new Date().toISOString()
};

function toSafeNumber(val: any, fallback: number): number {
  if (typeof val === 'number' && !isNaN(val)) return val;
  if (val !== null && val !== undefined && val !== '') {
    const parsed = Number(val);
    if (!isNaN(parsed)) return parsed;
  }
  return fallback;
}

/**
 * Loads the singleton store settings record from public.store_settings
 * Supabase is the single authoritative source of store configuration.
 */
export async function getStoreSettings(): Promise<StoreSettings> {
  const { data, error } = await supabase
    .from('store_settings')
    .select('*')
    .eq('id', 'default')
    .maybeSingle();

  if (error) {
    console.error('Error fetching store settings from Supabase:', error.message);
    throw new Error(error.message);
  }

  if (!data) {
    return DEFAULT_STORE_SETTINGS;
  }

  return {
    id: data.id || 'default',
    store_name: data.store_name ?? 'Zaika Heritage',
    logo_url: data.logo_url ?? null,
    contact_email: data.contact_email ?? '',
    contact_phone: data.contact_phone ?? '',
    free_delivery_threshold: toSafeNumber(data.free_delivery_threshold, 499),
    default_shipping_fee: toSafeNumber(data.default_shipping_fee, 60),
    currency: data.currency || 'INR',
    currency_symbol: data.currency_symbol || '₹',
    business_address: data.business_address || DEFAULT_STORE_SETTINGS.business_address,
    is_store_open: data.is_store_open !== false,
    is_cod_enabled: data.is_cod_enabled !== false,
    processing_buffer_min_days: toSafeNumber(data.processing_buffer_min_days, 1),
    processing_buffer_max_days: toSafeNumber(data.processing_buffer_max_days, 2),
    legal_business_name: data.legal_business_name ?? null,
    gstin: data.gstin ?? null,
    fssai_license_number: data.fssai_license_number ?? null,
    whatsapp_number: data.whatsapp_number ?? null,
    social_links: data.social_links || DEFAULT_STORE_SETTINGS.social_links,
    seo_settings: data.seo_settings || DEFAULT_STORE_SETTINGS.seo_settings,
    closure_mode: (data.closure_mode || 'temporary') as StoreClosureMode,
    closure_message: data.closure_message ?? null,
    maintenance_message: data.maintenance_message ?? null,
    reopening_at: data.reopening_at ?? null,
    updated_at: data.updated_at || new Date().toISOString()
  };
}

/**
 * Updates the singleton store settings record in public.store_settings (where id = 'default').
 * Dispatches the complete settings payload directly to Supabase.
 * Strictly throws an error if persistence fails.
 */
export async function updateStoreSettings(
  settings: Omit<StoreSettings, 'id' | 'updated_at'>
): Promise<StoreSettings> {
  const payload: Record<string, any> = {
    store_name: settings.store_name.trim(),
    logo_url: settings.logo_url?.trim() || null,
    contact_email: settings.contact_email?.trim() || null,
    contact_phone: settings.contact_phone?.trim() || null,
    free_delivery_threshold: toSafeNumber(settings.free_delivery_threshold, 499),
    default_shipping_fee: toSafeNumber(settings.default_shipping_fee, 60),
    currency: settings.currency.trim() || 'INR',
    currency_symbol: settings.currency_symbol.trim() || '₹',
    business_address: settings.business_address,
    is_store_open: Boolean(settings.is_store_open),
    is_cod_enabled: settings.is_cod_enabled !== false,
    processing_buffer_min_days: Math.max(0, Math.floor(toSafeNumber(settings.processing_buffer_min_days, 1))),
    processing_buffer_max_days: Math.max(
      Math.floor(toSafeNumber(settings.processing_buffer_min_days, 1)),
      Math.floor(toSafeNumber(settings.processing_buffer_max_days, 2))
    ),
    legal_business_name: settings.legal_business_name?.trim() || null,
    gstin: settings.gstin?.trim() ? settings.gstin.trim().toUpperCase() : null,
    fssai_license_number: settings.fssai_license_number?.trim() || null,
    whatsapp_number: settings.whatsapp_number?.trim() || null,
    social_links: settings.social_links || {},
    seo_settings: settings.seo_settings || {},
    closure_mode: settings.closure_mode || 'temporary',
    closure_message: settings.closure_message?.trim() || null,
    maintenance_message: settings.maintenance_message?.trim() || null,
    reopening_at: settings.reopening_at ? new Date(settings.reopening_at).toISOString() : null,
    updated_at: new Date().toISOString()
  };

  const { data, error } = await supabase
    .from('store_settings')
    .update(payload)
    .eq('id', 'default')
    .select('*')
    .single();

  if (error) {
    console.error('Failed to persist store settings to Supabase:', error);
    throw new Error(error.message || 'Failed to update store settings in database');
  }

  if (!data) {
    throw new Error('No data returned from store settings update');
  }

  return {
    id: data.id || 'default',
    store_name: data.store_name ?? settings.store_name,
    logo_url: data.logo_url ?? settings.logo_url,
    contact_email: data.contact_email ?? settings.contact_email,
    contact_phone: data.contact_phone ?? settings.contact_phone,
    free_delivery_threshold: toSafeNumber(data.free_delivery_threshold, 499),
    default_shipping_fee: toSafeNumber(data.default_shipping_fee, 60),
    currency: data.currency ?? settings.currency,
    currency_symbol: data.currency_symbol ?? settings.currency_symbol,
    business_address: data.business_address ?? settings.business_address,
    is_store_open: data.is_store_open !== false,
    is_cod_enabled: data.is_cod_enabled !== false,
    processing_buffer_min_days: toSafeNumber(data.processing_buffer_min_days, 1),
    processing_buffer_max_days: toSafeNumber(data.processing_buffer_max_days, 2),
    legal_business_name: data.legal_business_name ?? null,
    gstin: data.gstin ?? null,
    fssai_license_number: data.fssai_license_number ?? null,
    whatsapp_number: data.whatsapp_number ?? null,
    social_links: data.social_links || DEFAULT_STORE_SETTINGS.social_links,
    seo_settings: data.seo_settings || DEFAULT_STORE_SETTINGS.seo_settings,
    closure_mode: (data.closure_mode || 'temporary') as StoreClosureMode,
    closure_message: data.closure_message ?? null,
    maintenance_message: data.maintenance_message ?? null,
    reopening_at: data.reopening_at ?? null,
    updated_at: data.updated_at || new Date().toISOString()
  };
}
