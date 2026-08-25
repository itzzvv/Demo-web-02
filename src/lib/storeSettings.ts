import { supabase, isSupabaseConfigured } from './supabase';
import { StoreBusinessAddress, StoreSocialLinks, StoreSeoSettings, StoreClosureMode } from '../types';

export interface PublicStoreSettings {
  id: string;
  store_name: string;
  logo_url: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  free_delivery_threshold: number;
  default_shipping_fee: number;
  currency: string;
  currency_symbol: string;
  business_address: StoreBusinessAddress | null;
  is_store_open: boolean;
  is_cod_enabled: boolean;
  // Phase 7C-1 additions
  legal_business_name?: string | null;
  gstin?: string | null;
  fssai_license_number?: string | null;
  whatsapp_number?: string | null;
  social_links?: StoreSocialLinks | null;
  seo_settings?: StoreSeoSettings | null;
  // Phase 7C-2 additions (Store Closure & Operations)
  closure_mode?: StoreClosureMode | null;
  closure_message?: string | null;
  maintenance_message?: string | null;
  reopening_at?: string | null;
}

export const DEFAULT_PUBLIC_STORE_SETTINGS: PublicStoreSettings = {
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
  reopening_at: null
};

/**
 * Formats an ISO date string into Indian Standard Time (Asia/Kolkata) format.
 * Example: "15 August 2026, 10:00 AM IST"
 * Does not rely on the browser's local timezone.
 */
export function formatReopeningDateIST(reopeningAt?: string | null): string | null {
  if (!reopeningAt) return null;
  try {
    const d = new Date(reopeningAt);
    if (isNaN(d.getTime())) return null;

    const formatted = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).format(d);

    return `${formatted} IST`;
  } catch (e) {
    return null;
  }
}

/**
 * Derives the active customer-facing closure notice text based on closure_mode, custom messages, and reopening time.
 */
export function getStoreClosureNotice(settings?: Partial<PublicStoreSettings> | null): {
  badge: string;
  headline: string;
  message: string;
  reopeningText: string | null;
  mode: StoreClosureMode;
} {
  const mode = (settings?.closure_mode as StoreClosureMode) || 'temporary';
  const customClosureMsg = settings?.closure_message?.trim();
  const customMaintenanceMsg = settings?.maintenance_message?.trim();
  const reopeningText = formatReopeningDateIST(settings?.reopening_at);

  let badge = 'Store Notice';
  let headline = 'Orders are temporarily paused';
  let fallbackMessage = 'Orders are temporarily paused. Please check back soon.';

  if (mode === 'holiday') {
    badge = 'Holiday Closure';
    headline = 'Holiday Season Notice';
    fallbackMessage = 'Orders are temporarily paused for the holiday. Please check back soon.';
  } else if (mode === 'maintenance') {
    badge = 'Scheduled Maintenance';
    headline = 'System Maintenance in Progress';
    fallbackMessage = "We're currently performing maintenance. Please check back soon.";
  } else if (mode === 'temporary') {
    badge = 'Temporary Pause';
    headline = 'Orders Temporarily Paused';
    fallbackMessage = 'Orders are temporarily paused. Please check back soon.';
  } else {
    badge = 'Notice';
    headline = 'Store Temporarily Closed';
    fallbackMessage = 'Orders are temporarily paused. Please check back soon.';
  }

  let finalMessage = fallbackMessage;
  if (mode === 'maintenance' && customMaintenanceMsg) {
    finalMessage = customMaintenanceMsg;
  } else if (customClosureMsg) {
    finalMessage = customClosureMsg;
  }

  return {
    badge,
    headline,
    message: finalMessage,
    reopeningText,
    mode
  };
}

/**
 * Public storefront helper to read store configuration from public.store_settings (id = 'default')
 * Handles loading errors safely and returns safe default fallbacks if database is unreachable.
 */
export async function getPublicStoreSettings(): Promise<PublicStoreSettings> {
  if (!isSupabaseConfigured) {
    return DEFAULT_PUBLIC_STORE_SETTINGS;
  }

  try {
    const { data, error } = await supabase
      .from('store_settings')
      .select('*')
      .eq('id', 'default')
      .maybeSingle();

    if (error) {
      console.warn('Unable to load public store settings from Supabase, using defaults:', error.message);
      return DEFAULT_PUBLIC_STORE_SETTINGS;
    }

    if (!data) {
      return DEFAULT_PUBLIC_STORE_SETTINGS;
    }

    const toSafeNum = (val: any, fallback: number): number => {
      if (typeof val === 'number' && !isNaN(val)) return val;
      if (val !== null && val !== undefined && val !== '') {
        const parsed = Number(val);
        if (!isNaN(parsed)) return parsed;
      }
      return fallback;
    };

    return {
      id: data.id || 'default',
      store_name: data.store_name?.trim() || 'Zaika Heritage',
      logo_url: data.logo_url?.trim() || null,
      contact_email: data.contact_email ?? 'namaste@zaikaheritage.com',
      contact_phone: data.contact_phone ?? '+91 (011) 2389-4400',
      free_delivery_threshold: toSafeNum(data.free_delivery_threshold, 499),
      default_shipping_fee: toSafeNum(data.default_shipping_fee, 60),
      currency: data.currency || 'INR',
      currency_symbol: data.currency_symbol || '₹',
      business_address: data.business_address || DEFAULT_PUBLIC_STORE_SETTINGS.business_address,
      is_store_open: data.is_store_open !== false,
      is_cod_enabled: data.is_cod_enabled !== false,
      legal_business_name: data.legal_business_name?.trim() || null,
      gstin: data.gstin?.trim() || null,
      fssai_license_number: data.fssai_license_number?.trim() || null,
      whatsapp_number: data.whatsapp_number?.trim() || null,
      social_links: data.social_links || DEFAULT_PUBLIC_STORE_SETTINGS.social_links,
      seo_settings: data.seo_settings || DEFAULT_PUBLIC_STORE_SETTINGS.seo_settings,
      closure_mode: (data.closure_mode as StoreClosureMode) || 'temporary',
      closure_message: data.closure_message?.trim() || null,
      maintenance_message: data.maintenance_message?.trim() || null,
      reopening_at: data.reopening_at || null
    };
  } catch (err) {
    console.warn('Unexpected error in getPublicStoreSettings, using safe fallbacks:', err);
    return DEFAULT_PUBLIC_STORE_SETTINGS;
  }
}
