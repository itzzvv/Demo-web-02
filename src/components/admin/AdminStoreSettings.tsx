import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Store, 
  Truck, 
  Headphones, 
  MapPin, 
  Save, 
  RefreshCw, 
  AlertCircle, 
  CheckCircle2, 
  ShieldCheck, 
  AlertTriangle,
  Clock,
  Coins,
  Image as ImageIcon,
  Scale,
  FileText,
  Globe,
  Share2,
  MessageCircle,
  Search,
  Instagram,
  Facebook,
  Youtube,
  Twitter,
  ExternalLink,
  Sparkles,
  Wrench,
  Calendar,
  X,
  Eye
} from 'lucide-react';
import { StoreSettings, StoreClosureMode } from '../../types';
import { getStoreSettings, updateStoreSettings } from '../../lib/adminStoreSettings';
import { formatReopeningDateIST, getStoreClosureNotice } from '../../lib/storeSettings';
import { useAdminReadOnly } from './AdminReadOnlyContext';

function toDatetimeLocalValue(isoString?: string | null): string {
  if (!isoString) return '';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return '';
    const pad = (n: number) => n.toString().padStart(2, '0');
    const year = d.getFullYear();
    const month = pad(d.getMonth() + 1);
    const day = pad(d.getDate());
    const hours = pad(d.getHours());
    const minutes = pad(d.getMinutes());
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  } catch {
    return '';
  }
}

export const AdminStoreSettings: React.FC = () => {
  const { isReadOnlyPreview, notifyReadOnlyAction } = useAdminReadOnly();
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<{ [key: string]: string }>({});

  // Form State - General & Financial
  const [storeName, setStoreName] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [currencySymbol, setCurrencySymbol] = useState('₹');
  
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [country, setCountry] = useState('India');
  const [pincode, setPincode] = useState('');
  
  const [defaultShippingFee, setDefaultShippingFee] = useState<string | number>(60);
  const [freeDeliveryThreshold, setFreeDeliveryThreshold] = useState<string | number>(499);
  const [processingMinDays, setProcessingMinDays] = useState<string | number>(1);
  const [processingMaxDays, setProcessingMaxDays] = useState<string | number>(2);
  
  // Phase 7C-2: Store Operations State
  const [isStoreOpen, setIsStoreOpen] = useState(true);
  const [isCodEnabled, setIsCodEnabled] = useState(true);
  const [closureMode, setClosureMode] = useState<StoreClosureMode>('temporary');
  const [closureMessage, setClosureMessage] = useState('');
  const [maintenanceMessage, setMaintenanceMessage] = useState('');
  const [reopeningAt, setReopeningAt] = useState('');
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string | undefined>(undefined);

  // Phase 7C-1: Legal, Contact, Social, and SEO State
  const [legalBusinessName, setLegalBusinessName] = useState('');
  const [gstin, setGstin] = useState('');
  const [fssaiLicenseNumber, setFssaiLicenseNumber] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [facebookUrl, setFacebookUrl] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [twitterUrl, setTwitterUrl] = useState('');
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [metaKeywords, setMetaKeywords] = useState('');

  const fetchSettings = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getStoreSettings();
      setSettings(data);
      
      // Populate Form State
      setStoreName(data.store_name || '');
      setLogoUrl(data.logo_url || '');
      setCurrency(data.currency || 'INR');
      setCurrencySymbol(data.currency_symbol || '₹');
      
      setContactEmail(data.contact_email || '');
      setContactPhone(data.contact_phone || '');
      
      const addr = data.business_address || {};
      setStreet(addr.street || '');
      setCity(addr.city || '');
      setState(addr.state || '');
      setCountry(addr.country || 'India');
      setPincode(addr.pincode || '');
      
      const safeNum = (v: any, fallback: number): number => {
        if (typeof v === 'number' && !isNaN(v)) return v;
        if (v !== null && v !== undefined && v !== '') {
          const parsed = Number(v);
          if (!isNaN(parsed)) return parsed;
        }
        return fallback;
      };

      setDefaultShippingFee(safeNum(data.default_shipping_fee, 60));
      setFreeDeliveryThreshold(safeNum(data.free_delivery_threshold, 499));
      setProcessingMinDays(safeNum(data.processing_buffer_min_days, 1));
      setProcessingMaxDays(safeNum(data.processing_buffer_max_days, 2));
      
      setIsStoreOpen(data.is_store_open ?? true);
      setIsCodEnabled(data.is_cod_enabled ?? true);
      setClosureMode(data.closure_mode || 'temporary');
      setClosureMessage(data.closure_message || '');
      setMaintenanceMessage(data.maintenance_message || '');
      setReopeningAt(toDatetimeLocalValue(data.reopening_at));
      setLastUpdatedAt(data.updated_at);

      // Phase 7C-1 values
      setLegalBusinessName(data.legal_business_name || '');
      setGstin(data.gstin || '');
      setFssaiLicenseNumber(data.fssai_license_number || '');
      setWhatsappNumber(data.whatsapp_number || '');
      
      const social = data.social_links || {};
      setInstagramUrl(social.instagram || '');
      setFacebookUrl(social.facebook || '');
      setYoutubeUrl(social.youtube || '');
      setTwitterUrl(social.twitter || '');

      const seo = data.seo_settings || {};
      setMetaTitle(seo.meta_title || '');
      setMetaDescription(seo.meta_description || '');
      setMetaKeywords(seo.meta_keywords || '');

      setValidationErrors({});
    } catch (err: any) {
      console.error('Error fetching store settings:', err);
      setError(err?.message || 'Failed to load store settings.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const validateForm = (): boolean => {
    const errors: { [key: string]: string } = {};

    // 1. Store Name
    if (!storeName.trim()) {
      errors.storeName = 'Store name is required.';
    }

    // 2. Email (if provided)
    if (contactEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      errors.contactEmail = 'Please provide a valid email address.';
    }

    // 3. Phone (if provided)
    if (contactPhone.trim() && contactPhone.trim().length < 7) {
      errors.contactPhone = 'Please provide a valid phone number with dial code.';
    }

    // 4. Shipping Fee
    const shippingFeeNum = Number(defaultShippingFee);
    if (defaultShippingFee === '' || isNaN(shippingFeeNum) || shippingFeeNum < 0) {
      errors.defaultShippingFee = 'Shipping fee must be 0 or a positive number.';
    }

    // 5. Free Delivery Threshold
    const freeThresholdNum = Number(freeDeliveryThreshold);
    if (freeDeliveryThreshold === '' || isNaN(freeThresholdNum) || freeThresholdNum < 0) {
      errors.freeDeliveryThreshold = 'Free delivery threshold must be 0 or a positive number.';
    }

    // 6. Processing Min Days
    const minDaysNum = Number(processingMinDays);
    if (processingMinDays === '' || isNaN(minDaysNum) || minDaysNum < 0) {
      errors.processingMinDays = 'Minimum processing buffer must be 0 or positive.';
    }

    // 7. Processing Max Days
    const maxDaysNum = Number(processingMaxDays);
    if (processingMaxDays === '' || isNaN(maxDaysNum) || maxDaysNum < minDaysNum) {
      errors.processingMaxDays = 'Maximum buffer must be greater than or equal to minimum buffer.';
    }

    // 8. PIN Code (if provided)
    if (pincode.trim() && !/^\d{6}$/.test(pincode.trim())) {
      errors.pincode = 'PIN code must be exactly 6 digits.';
    }

    // Phase 7C-1 Validations:
    // 9. GSTIN (if provided)
    const trimmedGstin = gstin.trim().toUpperCase();
    if (trimmedGstin && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(trimmedGstin)) {
      errors.gstin = 'Invalid GSTIN format. Expected 15-character alphanumeric (e.g. 07AAAAA0000A1Z5).';
    }

    // 10. FSSAI License (if provided)
    const trimmedFssai = fssaiLicenseNumber.trim();
    if (trimmedFssai && !/^[0-9]{14}$/.test(trimmedFssai)) {
      errors.fssaiLicenseNumber = 'FSSAI License must be exactly 14 numeric digits.';
    }

    // 11. WhatsApp Number (if provided)
    const trimmedWa = whatsappNumber.trim().replace(/[\s\-()]/g, '');
    if (trimmedWa && !/^\+?[0-9]{10,15}$/.test(trimmedWa)) {
      errors.whatsappNumber = 'Please provide a valid WhatsApp number (e.g. +919876543210 or 9876543210).';
    }

    // 12. Social Links (if provided, must be valid URL)
    const urlPattern = /^https?:\/\//i;
    if (instagramUrl.trim() && !urlPattern.test(instagramUrl.trim())) {
      errors.instagramUrl = 'Instagram URL must start with https:// or http://';
    }
    if (facebookUrl.trim() && !urlPattern.test(facebookUrl.trim())) {
      errors.facebookUrl = 'Facebook URL must start with https:// or http://';
    }
    if (youtubeUrl.trim() && !urlPattern.test(youtubeUrl.trim())) {
      errors.youtubeUrl = 'YouTube URL must start with https:// or http://';
    }
    if (twitterUrl.trim() && !urlPattern.test(twitterUrl.trim())) {
      errors.twitterUrl = 'Twitter / X URL must start with https:// or http://';
    }

    // Phase 7C-2 Validations:
    if (closureMessage.length > 500) {
      errors.closureMessage = 'Closure message cannot exceed 500 characters.';
    }
    if (maintenanceMessage.length > 500) {
      errors.maintenanceMessage = 'Maintenance message cannot exceed 500 characters.';
    }
    if (reopeningAt) {
      const d = new Date(reopeningAt);
      if (isNaN(d.getTime())) {
        errors.reopeningAt = 'Please select a valid reopening date and time.';
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isSaving) return;

    if (isReadOnlyPreview) {
      notifyReadOnlyAction('Saving store configuration');
      return;
    }

    setError(null);
    setSuccessMessage(null);

    if (!validateForm()) {
      setError('Please resolve all validation errors before saving.');
      return;
    }

    setIsSaving(true);

    try {
      const updated = await updateStoreSettings({
        store_name: storeName,
        logo_url: logoUrl || null,
        currency: currency || 'INR',
        currency_symbol: currencySymbol || '₹',
        contact_email: contactEmail || null,
        contact_phone: contactPhone || null,
        business_address: {
          street: street.trim(),
          city: city.trim(),
          state: state.trim(),
          country: country.trim() || 'India',
          pincode: pincode.trim()
        },
        default_shipping_fee: Number(defaultShippingFee),
        free_delivery_threshold: Number(freeDeliveryThreshold),
        processing_buffer_min_days: Math.floor(Number(processingMinDays)),
        processing_buffer_max_days: Math.floor(Number(processingMaxDays)),
        is_store_open: Boolean(isStoreOpen),
        is_cod_enabled: Boolean(isCodEnabled),
        // Phase 7C-2 fields
        closure_mode: closureMode,
        closure_message: closureMessage.trim() || null,
        maintenance_message: maintenanceMessage.trim() || null,
        reopening_at: reopeningAt ? new Date(reopeningAt).toISOString() : null,
        // Phase 7C-1 fields
        legal_business_name: legalBusinessName.trim() || null,
        gstin: gstin.trim() ? gstin.trim().toUpperCase() : null,
        fssai_license_number: fssaiLicenseNumber.trim() || null,
        whatsapp_number: whatsappNumber.trim() || null,
        social_links: {
          instagram: instagramUrl.trim(),
          facebook: facebookUrl.trim(),
          youtube: youtubeUrl.trim(),
          twitter: twitterUrl.trim()
        },
        seo_settings: {
          meta_title: metaTitle.trim(),
          meta_description: metaDescription.trim(),
          meta_keywords: metaKeywords.trim()
        }
      });

      setSettings(updated);
      setLastUpdatedAt(updated.updated_at);
      setSuccessMessage('Store settings saved and synchronized successfully.');
      
      try {
        window.dispatchEvent(new CustomEvent('store_settings_updated'));
      } catch {}
      
      // Auto-hide success toast after 4 seconds
      setTimeout(() => {
        setSuccessMessage(null);
      }, 4000);
    } catch (err: any) {
      console.error('Error saving store settings:', err);
      setError(err?.message || 'Failed to update store settings. Ensure your administrator account has super_admin permission.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-500">
        <RefreshCw className="w-8 h-8 animate-spin text-amber-600 mb-3" />
        <p className="text-sm font-medium">Loading store operations & settings...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Top Banner / Actions Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-serif font-bold text-slate-900">
              Store Settings & Operations
            </h1>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
              Singleton Config (id: default)
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Authoritative configuration governing business coordinates, checkout delivery fees, and transit buffers.
          </p>
          {lastUpdatedAt && (
            <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-400" />
              Last synchronized: {new Date(lastUpdatedAt).toLocaleString('en-IN', {
                dateStyle: 'medium',
                timeStyle: 'short'
              })}
            </p>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={fetchSettings}
            disabled={isLoading || isSaving}
            className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            title="Reload from Supabase"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          
          <button
            type="button"
            onClick={() => handleSave()}
            disabled={isSaving}
            className="px-5 py-2 text-xs font-bold text-white bg-amber-500 hover:bg-amber-600 rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {isSaving ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Saving Changes...</span>
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                <span>Save Settings</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Alert Messages */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-start gap-2.5 animate-in fade-in">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div className="flex-1 font-medium">{error}</div>
        </div>
      )}

      {successMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-start gap-2.5 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div className="flex-1 font-medium">{successMessage}</div>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* SECTION 1: STORE IDENTITY */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
              <Store className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-serif font-bold text-slate-900">
                Store Identity & Branding
              </h2>
              <p className="text-[11px] text-slate-500">
                Public brand name, currency display, and official logo asset.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Store Display Name <span className="text-amber-600">*</span>
              </label>
              <input
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="e.g. Zaika Heritage"
                className={`w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:bg-white focus:outline-hidden focus:ring-1 text-slate-900 ${
                  validationErrors.storeName 
                    ? 'border-rose-300 focus:ring-rose-500 focus:border-rose-500' 
                    : 'border-slate-200 focus:ring-amber-500 focus:border-amber-500'
                }`}
                required
              />
              {validationErrors.storeName && (
                <p className="text-[10px] text-rose-600 mt-1">{validationErrors.storeName}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Logo Asset URL (Optional)
              </label>
              <div className="relative">
                <input
                  type="url"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  placeholder="https://example.com/logo.png"
                  className="w-full pl-9 pr-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-amber-500 focus:border-amber-500 text-slate-900"
                />
                <ImageIcon className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              </div>
              <p className="text-[10px] text-slate-400 mt-1">
                Direct HTTPS URL to brand icon or vector mark.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Currency Code
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value.toUpperCase())}
                  placeholder="INR"
                  className="w-full pl-9 pr-3.5 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-amber-500 focus:border-amber-500 text-slate-900"
                  required
                />
                <Coins className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              </div>
              <p className="text-[10px] text-slate-400 mt-1">ISO 4217 currency code (e.g. INR, USD).</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Currency Symbol
              </label>
              <input
                type="text"
                value={currencySymbol}
                onChange={(e) => setCurrencySymbol(e.target.value)}
                placeholder="₹"
                className="w-full px-3.5 py-2 text-sm font-bold bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-amber-500 focus:border-amber-500 text-slate-900"
                required
              />
              <p className="text-[10px] text-slate-400 mt-1">Character prefix for store prices (e.g. ₹).</p>
            </div>
          </div>
        </div>

        {/* SECTION 2: CUSTOMER SUPPORT */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
              <Headphones className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-serif font-bold text-slate-900">
                Customer Support Coordinates
              </h2>
              <p className="text-[11px] text-slate-500">
                Primary channels for customer inquiries, order assistance, and receipts.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Support Email
              </label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="namaste@zaikaheritage.com"
                className={`w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:bg-white focus:outline-hidden focus:ring-1 text-slate-900 ${
                  validationErrors.contactEmail 
                    ? 'border-rose-300 focus:ring-rose-500 focus:border-rose-500' 
                    : 'border-slate-200 focus:ring-amber-500 focus:border-amber-500'
                }`}
              />
              {validationErrors.contactEmail && (
                <p className="text-[10px] text-rose-600 mt-1">{validationErrors.contactEmail}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Support Phone / Helpdesk
              </label>
              <input
                type="text"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+91 (011) 2389-4400"
                className={`w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:bg-white focus:outline-hidden focus:ring-1 text-slate-900 ${
                  validationErrors.contactPhone 
                    ? 'border-rose-300 focus:ring-rose-500 focus:border-rose-500' 
                    : 'border-slate-200 focus:ring-amber-500 focus:border-amber-500'
                }`}
              />
              {validationErrors.contactPhone && (
                <p className="text-[10px] text-rose-600 mt-1">{validationErrors.contactPhone}</p>
              )}
            </div>
          </div>
        </div>

        {/* SECTION 3: BUSINESS ADDRESS */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-serif font-bold text-slate-900">
                Official Business Address (JSONB)
              </h2>
              <p className="text-[11px] text-slate-500">
                Physical headquarters, billing origin, and dispatch warehouse hub.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Street Address / Facility
              </label>
              <input
                type="text"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder="e.g. Spice Mills, Civil Lines"
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-amber-500 focus:border-amber-500 text-slate-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  City
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Delhi"
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-amber-500 focus:border-amber-500 text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  State / Province
                </label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="e.g. Delhi"
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-amber-500 focus:border-amber-500 text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Postal PIN Code
                </label>
                <input
                  type="text"
                  value={pincode}
                  maxLength={6}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  placeholder="110054"
                  className={`w-full px-3.5 py-2 text-sm font-mono bg-slate-50 border rounded-xl focus:bg-white focus:outline-hidden focus:ring-1 text-slate-900 ${
                    validationErrors.pincode 
                      ? 'border-rose-300 focus:ring-rose-500 focus:border-rose-500' 
                      : 'border-slate-200 focus:ring-amber-500 focus:border-amber-500'
                  }`}
                />
                {validationErrors.pincode && (
                  <p className="text-[10px] text-rose-600 mt-1">{validationErrors.pincode}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Country
                </label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="India"
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-amber-500 focus:border-amber-500 text-slate-900"
                />
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 4: DELIVERY & SHIPPING */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
              <Truck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-serif font-bold text-slate-900">
                Delivery Rules & Handling Buffers
              </h2>
              <p className="text-[11px] text-slate-500">
                Directly consumed by the transactional <span className="font-mono text-amber-800 font-semibold">create_verified_order</span> & <span className="font-mono text-amber-800 font-semibold">get_delivery_estimate</span> RPCs.
              </p>
            </div>
          </div>

          <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Server-Side Authority Notice: </span>
              These values dictate final checkout shipping fees when no zone-specific PIN override is present, and add mandatory warehouse dispatch buffers to estimated delivery windows.
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Default Store Shipping Fee (₹)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min={0}
                  step="1"
                  value={defaultShippingFee}
                  onChange={(e) => setDefaultShippingFee(e.target.value)}
                  className={`w-full pl-8 pr-3.5 py-2 text-sm font-bold bg-slate-50 border rounded-xl focus:bg-white focus:outline-hidden focus:ring-1 text-slate-900 ${
                    validationErrors.defaultShippingFee 
                      ? 'border-rose-300 focus:ring-rose-500 focus:border-rose-500' 
                      : 'border-slate-200 focus:ring-amber-500 focus:border-amber-500'
                  }`}
                  required
                />
                <span className="absolute left-3 top-2 text-sm font-bold text-slate-400">₹</span>
              </div>
              {validationErrors.defaultShippingFee && (
                <p className="text-[10px] text-rose-600 mt-1">{validationErrors.defaultShippingFee}</p>
              )}
              <p className="text-[10px] text-slate-400 mt-1">Standard rate applied to orders below the free threshold.</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Free Delivery Threshold (₹)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min={0}
                  step="1"
                  value={freeDeliveryThreshold}
                  onChange={(e) => setFreeDeliveryThreshold(e.target.value)}
                  className={`w-full pl-8 pr-3.5 py-2 text-sm font-bold bg-slate-50 border rounded-xl focus:bg-white focus:outline-hidden focus:ring-1 text-slate-900 ${
                    validationErrors.freeDeliveryThreshold 
                      ? 'border-rose-300 focus:ring-rose-500 focus:border-rose-500' 
                      : 'border-slate-200 focus:ring-amber-500 focus:border-amber-500'
                  }`}
                  required
                />
                <span className="absolute left-3 top-2 text-sm font-bold text-slate-400">₹</span>
              </div>
              {validationErrors.freeDeliveryThreshold && (
                <p className="text-[10px] text-rose-600 mt-1">{validationErrors.freeDeliveryThreshold}</p>
              )}
              <p className="text-[10px] text-slate-400 mt-1">Cart subtotal at or above which shipping automatically becomes ₹0.</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Processing Buffer: Minimum (Days)
              </label>
              <input
                type="number"
                min={0}
                max={15}
                value={processingMinDays}
                onChange={(e) => setProcessingMinDays(e.target.value)}
                className={`w-full px-3.5 py-2 text-sm font-medium bg-slate-50 border rounded-xl focus:bg-white focus:outline-hidden focus:ring-1 text-slate-900 ${
                  validationErrors.processingMinDays 
                    ? 'border-rose-300 focus:ring-rose-500 focus:border-rose-500' 
                    : 'border-slate-200 focus:ring-amber-500 focus:border-amber-500'
                }`}
                required
              />
              {validationErrors.processingMinDays && (
                <p className="text-[10px] text-rose-600 mt-1">{validationErrors.processingMinDays}</p>
              )}
              <p className="text-[10px] text-slate-400 mt-1">Warehouse handling days added before dispatch.</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Processing Buffer: Maximum (Days)
              </label>
              <input
                type="number"
                min={Math.max(0, Number(processingMinDays) || 0)}
                max={30}
                value={processingMaxDays}
                onChange={(e) => setProcessingMaxDays(e.target.value)}
                className={`w-full px-3.5 py-2 text-sm font-medium bg-slate-50 border rounded-xl focus:bg-white focus:outline-hidden focus:ring-1 text-slate-900 ${
                  validationErrors.processingMaxDays 
                    ? 'border-rose-300 focus:ring-rose-500 focus:border-rose-500' 
                    : 'border-slate-200 focus:ring-amber-500 focus:border-amber-500'
                }`}
                required
              />
              {validationErrors.processingMaxDays && (
                <p className="text-[10px] text-rose-600 mt-1">{validationErrors.processingMaxDays}</p>
              )}
              <p className="text-[10px] text-slate-400 mt-1">Upper limit for order packaging and courier pickup.</p>
            </div>
          </div>
        </div>

        {/* SECTION 5: STORE OPERATIONS */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
              <Store className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-serif font-bold text-slate-900">
                Store Operations
              </h2>
              <p className="text-[11px] text-slate-500">
                Manage operational availability, holiday closures, maintenance notices, and expected reopening schedules.
              </p>
            </div>
          </div>

          {/* Master Store Status Toggle Card */}
          <div className={`p-4 rounded-xl border transition-colors ${
            isStoreOpen 
              ? 'border-emerald-200 bg-emerald-50/50' 
              : 'border-rose-200 bg-rose-50/50'
          }`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-900">Store Status:</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase ${
                    isStoreOpen 
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' 
                      : 'bg-rose-100 text-rose-800 border border-rose-300'
                  }`}>
                    {isStoreOpen ? 'Open (24/7 Ordering Active)' : 'Temporarily Closed'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mt-1">
                  {isStoreOpen 
                    ? 'Normal operations active. Customers can browse spices and submit orders 24/7.'
                    : 'The store is currently flagged as closed. Customers will see an operational closure notice on the storefront.'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsStoreOpen(!isStoreOpen)}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                  isStoreOpen ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
                aria-label="Toggle Store Open Status"
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    isStoreOpen ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Cash on Delivery (COD) Availability Card */}
          <div className={`p-4 rounded-xl border transition-colors ${
            isCodEnabled 
              ? 'border-emerald-200 bg-emerald-50/50' 
              : 'border-amber-200 bg-amber-50/50'
          }`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-900">Cash on Delivery:</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase ${
                    isCodEnabled 
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' 
                      : 'bg-amber-100 text-amber-800 border border-amber-300'
                  }`}>
                    {isCodEnabled ? 'Enabled' : 'Disabled (Online Only)'}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
                    <ShieldCheck className="w-2.5 h-2.5 text-slate-500" />
                    Server-Enforced
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mt-1 font-medium">
                  {isCodEnabled 
                    ? 'COD is currently available to customers.'
                    : 'COD is currently unavailable to customers.'}
                </p>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  When disabled, any attempt to place an order via Cash on Delivery is strictly rejected by the server database function (<span className="font-mono text-slate-700">create_verified_order</span>).
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsCodEnabled(!isCodEnabled)}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                  isCodEnabled ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
                aria-label="Toggle Cash on Delivery Status"
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    isCodEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Closure Warning Banner for Admin */}
          {!isStoreOpen && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-3 animate-in fade-in">
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-bold text-amber-950">Storefront Notice Active</div>
                <p className="text-amber-800 leading-relaxed">
                  Patrons visiting the store will see the operational closure notice below. Configure the closure type, custom explanation, and expected reopening time below to keep your patrons informed.
                </p>
              </div>
            </div>
          )}

          {/* Live Customer Notice Preview Card */}
          <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-900 text-white shadow-xs">
            <div className="px-4 py-2 bg-slate-800/80 border-b border-slate-700/80 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Eye className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-[11px] font-semibold text-slate-200 uppercase tracking-wider">
                  Customer-Facing Notice Preview
                </span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                isStoreOpen ? 'bg-slate-700 text-slate-300' : 'bg-amber-400/20 text-amber-300'
              }`}>
                {isStoreOpen ? 'Preview Only (Store Is Currently Open)' : 'Live on Storefront'}
              </span>
            </div>

            <div className="p-4 bg-[#5B2113] border-t border-[#7A2E1C]">
              {(() => {
                const notice = getStoreClosureNotice({
                  closure_mode: closureMode,
                  closure_message: closureMessage,
                  maintenance_message: maintenanceMessage,
                  reopening_at: reopeningAt ? new Date(reopeningAt).toISOString() : null
                });

                return (
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-white">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-xl bg-[#42160C] border border-[#7A2E1C] shrink-0 text-amber-300">
                        {closureMode === 'holiday' ? (
                          <Sparkles className="w-4 h-4" />
                        ) : closureMode === 'maintenance' ? (
                          <Wrench className="w-4 h-4" />
                        ) : (
                          <Clock className="w-4 h-4" />
                        )}
                      </div>
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-400/20 text-amber-300 border border-amber-400/30">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                            {notice.badge}
                          </span>
                          <span className="text-xs font-serif font-bold text-white">
                            {notice.headline}
                          </span>
                        </div>
                        <p className="text-xs text-[#E3D4C1] leading-relaxed">
                          {notice.message}
                        </p>
                      </div>
                    </div>

                    {notice.reopeningText && (
                      <div className="shrink-0 pt-2 sm:pt-0">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#42160C] border border-[#7A2E1C] text-xs text-amber-200">
                          <Calendar className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-1.5">
                            <span className="text-[10px] uppercase font-semibold text-[#B9987E]">Expected Reopening:</span>
                            <span className="font-semibold text-white">{notice.reopeningText}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>

          {/* Closure Details Configuration Controls */}
          <div className="space-y-4 pt-2 border-t border-slate-100">
            {/* 1. Closure Type Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Closure Type
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {[
                  {
                    id: 'holiday' as const,
                    title: 'Holiday',
                    desc: 'Festival or seasonal breaks (e.g. Diwali, Holi).',
                    icon: Sparkles
                  },
                  {
                    id: 'maintenance' as const,
                    title: 'Maintenance',
                    desc: 'Scheduled platform or warehouse updates.',
                    icon: Wrench
                  },
                  {
                    id: 'temporary' as const,
                    title: 'Temporary Closure',
                    desc: 'Short logistical or operational pause.',
                    icon: Clock
                  },
                  {
                    id: 'closed' as const,
                    title: 'General Closure',
                    desc: 'Standard store closed notice.',
                    icon: Store
                  }
                ].map((option) => {
                  const Icon = option.icon;
                  const isSelected = closureMode === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setClosureMode(option.id)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        isSelected
                          ? 'border-amber-500 bg-amber-50/60 ring-2 ring-amber-500/20 text-slate-900'
                          : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <div className={`p-1 rounded-lg ${isSelected ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'}`}>
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-xs font-bold">{option.title}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 leading-snug">{option.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Custom Closure Message */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="closureMessage" className="text-xs font-bold text-slate-700">
                  Custom Closure Message
                </label>
                <span className={`text-[10px] ${closureMessage.length > 450 ? 'text-amber-600 font-bold' : 'text-slate-400'}`}>
                  {closureMessage.length}/500
                </span>
              </div>
              <textarea
                id="closureMessage"
                rows={3}
                value={closureMessage}
                onChange={(e) => setClosureMessage(e.target.value)}
                maxLength={500}
                placeholder="e.g. We are closed for the Diwali holidays. Orders will resume shortly."
                className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-slate-900 placeholder:text-slate-400 leading-relaxed resize-y"
              />
              {validationErrors.closureMessage && (
                <p className="text-[10px] text-rose-600 mt-1">{validationErrors.closureMessage}</p>
              )}
              <p className="text-[10px] text-slate-400">
                Leave empty to display the safe default fallback message for <span className="font-semibold text-slate-600 capitalize">{closureMode}</span> mode.
              </p>
            </div>

            {/* 3. Maintenance Message (Specific to Maintenance Mode) */}
            {closureMode === 'maintenance' && (
              <div className="space-y-1.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <label htmlFor="maintenanceMessage" className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Wrench className="w-3.5 h-3.5 text-amber-600" />
                    Dedicated Maintenance Message
                  </label>
                  <span className={`text-[10px] ${maintenanceMessage.length > 450 ? 'text-amber-600 font-bold' : 'text-slate-400'}`}>
                    {maintenanceMessage.length}/500
                  </span>
                </div>
                <textarea
                  id="maintenanceMessage"
                  rows={2}
                  value={maintenanceMessage}
                  onChange={(e) => setMaintenanceMessage(e.target.value)}
                  maxLength={500}
                  placeholder="e.g. We are currently performing scheduled maintenance. Please check back soon."
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-slate-900 placeholder:text-slate-400 leading-relaxed resize-y"
                />
                {validationErrors.maintenanceMessage && (
                  <p className="text-[10px] text-rose-600 mt-1">{validationErrors.maintenanceMessage}</p>
                )}
                <p className="text-[10px] text-slate-400">
                  Takes precedence over general closure message when Maintenance Mode is selected.
                </p>
              </div>
            )}

            {/* 4. Expected Reopening Date & Time (IST) */}
            <div className="space-y-1.5">
              <label htmlFor="reopeningAt" className="text-xs font-bold text-slate-700 block">
                Expected Reopening Date & Time (Optional)
              </label>
              <div className="flex items-center gap-2 max-w-md">
                <div className="relative flex-1">
                  <input
                    type="datetime-local"
                    id="reopeningAt"
                    value={reopeningAt}
                    onChange={(e) => setReopeningAt(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-slate-900"
                  />
                </div>
                {reopeningAt && (
                  <button
                    type="button"
                    onClick={() => setReopeningAt('')}
                    className="px-2.5 py-2 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl transition-colors flex items-center gap-1 shrink-0"
                    title="Clear Reopening Date"
                  >
                    <X className="w-3.5 h-3.5" />
                    Clear
                  </button>
                )}
              </div>
              {validationErrors.reopeningAt && (
                <p className="text-[10px] text-rose-600 mt-1">{validationErrors.reopeningAt}</p>
              )}

              {/* Timezone Helper & Preview in Asia/Kolkata */}
              {reopeningAt ? (
                <div className="mt-1.5 p-2.5 rounded-lg bg-amber-50/80 border border-amber-200/80 text-[11px] text-amber-900 flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                  <div>
                    <span className="font-semibold">Patron Display (Asia/Kolkata IST): </span>
                    <span className="font-bold text-amber-950">
                      {formatReopeningDateIST(new Date(reopeningAt).toISOString())}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="text-[10px] text-slate-400">
                  Optional. If set, customer notice will display the reopening time in Indian Standard Time (IST - Asia/Kolkata).
                </p>
              )}
            </div>
          </div>
        </div>

        {/* SECTION 6: LEGAL & ONLINE PRESENCE (Phase 7C-1) */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
              <Scale className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-serif font-bold text-slate-900">
                Legal, Online Presence & SEO Settings
              </h2>
              <p className="text-[11px] text-slate-500">
                Configure corporate legal compliance, customer WhatsApp connectivity, social channels, and search engine metadata.
              </p>
            </div>
          </div>

          {/* Subsection 6.1: Legal & Compliance */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                1. Legal & Regulatory Compliance
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Legal Business Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Zaika Heritage Spices Pvt. Ltd."
                  value={legalBusinessName}
                  onChange={(e) => setLegalBusinessName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm font-medium bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-amber-500 focus:border-amber-500 text-slate-900"
                />
                <p className="text-[10px] text-slate-400 mt-1">Official registered entity name for tax invoices and legal notices.</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  GSTIN (Goods & Services Tax ID)
                </label>
                <input
                  type="text"
                  placeholder="e.g. 07AAAAA0000A1Z5"
                  maxLength={15}
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value.toUpperCase())}
                  className={`w-full px-3.5 py-2 text-sm font-mono font-medium bg-slate-50 border rounded-xl focus:bg-white focus:outline-hidden focus:ring-1 text-slate-900 uppercase ${
                    validationErrors.gstin 
                      ? 'border-rose-300 focus:ring-rose-500 focus:border-rose-500' 
                      : 'border-slate-200 focus:ring-amber-500 focus:border-amber-500'
                  }`}
                />
                {validationErrors.gstin && (
                  <p className="text-[10px] text-rose-600 mt-1">{validationErrors.gstin}</p>
                )}
                <p className="text-[10px] text-slate-400 mt-1">15-character Indian GST identification number.</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  FSSAI License Number
                </label>
                <input
                  type="text"
                  placeholder="e.g. 10022011000842"
                  maxLength={14}
                  value={fssaiLicenseNumber}
                  onChange={(e) => setFssaiLicenseNumber(e.target.value.replace(/\D/g, ''))}
                  className={`w-full px-3.5 py-2 text-sm font-mono font-medium bg-slate-50 border rounded-xl focus:bg-white focus:outline-hidden focus:ring-1 text-slate-900 ${
                    validationErrors.fssaiLicenseNumber 
                      ? 'border-rose-300 focus:ring-rose-500 focus:border-rose-500' 
                      : 'border-slate-200 focus:ring-amber-500 focus:border-amber-500'
                  }`}
                />
                {validationErrors.fssaiLicenseNumber && (
                  <p className="text-[10px] text-rose-600 mt-1">{validationErrors.fssaiLicenseNumber}</p>
                )}
                <p className="text-[10px] text-slate-400 mt-1">14-digit Food Safety & Standards Authority of India license.</p>
              </div>
            </div>
          </div>

          {/* Subsection 6.2: WhatsApp Direct Messaging */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-emerald-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                2. WhatsApp Patron Concierge
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  WhatsApp Support Phone Number
                </label>
                <input
                  type="tel"
                  placeholder="e.g. +919876543210 or 919876543210"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  className={`w-full px-3.5 py-2 text-sm font-medium bg-slate-50 border rounded-xl focus:bg-white focus:outline-hidden focus:ring-1 text-slate-900 ${
                    validationErrors.whatsappNumber 
                      ? 'border-rose-300 focus:ring-rose-500 focus:border-rose-500' 
                      : 'border-slate-200 focus:ring-amber-500 focus:border-amber-500'
                  }`}
                />
                {validationErrors.whatsappNumber && (
                  <p className="text-[10px] text-rose-600 mt-1">{validationErrors.whatsappNumber}</p>
                )}
                <p className="text-[10px] text-slate-400 mt-1">Includes country code without spaces or dashes. Displayed in storefront footer.</p>
              </div>

              {whatsappNumber.trim() && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs space-y-1">
                  <div className="flex items-center gap-1.5 text-emerald-800 font-bold">
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Active wa.me Link Preview:</span>
                  </div>
                  <a
                    href={`https://wa.me/${whatsappNumber.trim().replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-700 font-mono underline break-all flex items-center gap-1 hover:text-emerald-900"
                  >
                    <span>https://wa.me/{whatsappNumber.trim().replace(/\D/g, '')}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Subsection 6.3: Social Media Profiles */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-2">
              <Share2 className="w-4 h-4 text-indigo-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                3. Social Media Channels
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <Instagram className="w-3.5 h-3.5 text-pink-600" />
                  <span>Instagram Profile URL</span>
                </label>
                <input
                  type="url"
                  placeholder="https://instagram.com/zaikaheritage"
                  value={instagramUrl}
                  onChange={(e) => setInstagramUrl(e.target.value)}
                  className={`w-full px-3.5 py-2 text-sm font-medium bg-slate-50 border rounded-xl focus:bg-white focus:outline-hidden focus:ring-1 text-slate-900 ${
                    validationErrors.instagramUrl 
                      ? 'border-rose-300 focus:ring-rose-500 focus:border-rose-500' 
                      : 'border-slate-200 focus:ring-amber-500 focus:border-amber-500'
                  }`}
                />
                {validationErrors.instagramUrl && (
                  <p className="text-[10px] text-rose-600 mt-1">{validationErrors.instagramUrl}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <Facebook className="w-3.5 h-3.5 text-blue-600" />
                  <span>Facebook Page URL</span>
                </label>
                <input
                  type="url"
                  placeholder="https://facebook.com/zaikaheritage"
                  value={facebookUrl}
                  onChange={(e) => setFacebookUrl(e.target.value)}
                  className={`w-full px-3.5 py-2 text-sm font-medium bg-slate-50 border rounded-xl focus:bg-white focus:outline-hidden focus:ring-1 text-slate-900 ${
                    validationErrors.facebookUrl 
                      ? 'border-rose-300 focus:ring-rose-500 focus:border-rose-500' 
                      : 'border-slate-200 focus:ring-amber-500 focus:border-amber-500'
                  }`}
                />
                {validationErrors.facebookUrl && (
                  <p className="text-[10px] text-rose-600 mt-1">{validationErrors.facebookUrl}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <Youtube className="w-3.5 h-3.5 text-red-600" />
                  <span>YouTube Channel URL</span>
                </label>
                <input
                  type="url"
                  placeholder="https://youtube.com/@zaikaheritage"
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  className={`w-full px-3.5 py-2 text-sm font-medium bg-slate-50 border rounded-xl focus:bg-white focus:outline-hidden focus:ring-1 text-slate-900 ${
                    validationErrors.youtubeUrl 
                      ? 'border-rose-300 focus:ring-rose-500 focus:border-rose-500' 
                      : 'border-slate-200 focus:ring-amber-500 focus:border-amber-500'
                  }`}
                />
                {validationErrors.youtubeUrl && (
                  <p className="text-[10px] text-rose-600 mt-1">{validationErrors.youtubeUrl}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <Twitter className="w-3.5 h-3.5 text-sky-500" />
                  <span>X / Twitter Profile URL</span>
                </label>
                <input
                  type="url"
                  placeholder="https://x.com/zaikaheritage"
                  value={twitterUrl}
                  onChange={(e) => setTwitterUrl(e.target.value)}
                  className={`w-full px-3.5 py-2 text-sm font-medium bg-slate-50 border rounded-xl focus:bg-white focus:outline-hidden focus:ring-1 text-slate-900 ${
                    validationErrors.twitterUrl 
                      ? 'border-rose-300 focus:ring-rose-500 focus:border-rose-500' 
                      : 'border-slate-200 focus:ring-amber-500 focus:border-amber-500'
                  }`}
                />
                {validationErrors.twitterUrl && (
                  <p className="text-[10px] text-rose-600 mt-1">{validationErrors.twitterUrl}</p>
                )}
              </div>
            </div>
          </div>

          {/* Subsection 6.4: SEO & Meta Tags */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-amber-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                4. Search Engine Optimization (SEO)
              </h3>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Storefront Meta Title
                  </label>
                  <span className={`text-[10px] font-mono ${metaTitle.length > 70 ? 'text-amber-600 font-bold' : 'text-slate-400'}`}>
                    {metaTitle.length}/70 Recommended
                  </span>
                </div>
                <input
                  type="text"
                  placeholder="e.g. Zaika Heritage | Single-Origin Indian Spices & Artisanal Masalas"
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                  maxLength={100}
                  className="w-full px-3.5 py-2 text-sm font-medium bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-amber-500 focus:border-amber-500 text-slate-900"
                />
                <p className="text-[10px] text-slate-400 mt-1">Appears on browser tabs and Google search snippet titles.</p>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Meta Description
                  </label>
                  <span className={`text-[10px] font-mono ${metaDescription.length > 160 ? 'text-amber-600 font-bold' : 'text-slate-400'}`}>
                    {metaDescription.length}/160 Recommended
                  </span>
                </div>
                <textarea
                  placeholder="e.g. Discover single-origin spices, stone-ground powders, and authentic royal masalas crafted from farm to pantry. Free shipping on orders over ₹499."
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  rows={2}
                  maxLength={300}
                  className="w-full px-3.5 py-2 text-sm font-medium bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-amber-500 focus:border-amber-500 text-slate-900 resize-none"
                />
                <p className="text-[10px] text-slate-400 mt-1">Brief summary displayed in Google search results and Open Graph social cards.</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Meta Keywords (Comma-Separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. indian spices, artisanal masalas, garam masala, turmeric, cardamom, gourmet cooking"
                  value={metaKeywords}
                  onChange={(e) => setMetaKeywords(e.target.value)}
                  maxLength={250}
                  className="w-full px-3.5 py-2 text-sm font-medium bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-amber-500 focus:border-amber-500 text-slate-900"
                />
                <p className="text-[10px] text-slate-400 mt-1">Target keywords for search engine indexers.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Save Action Bar */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={fetchSettings}
            disabled={isLoading || isSaving}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel / Reset
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-2 text-xs font-bold text-white bg-amber-500 hover:bg-amber-600 rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {isSaving ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Saving Changes...</span>
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                <span>Save All Settings</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
