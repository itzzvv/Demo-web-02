import React, { useState, useEffect } from 'react';
import { 
  X, 
  MapPin, 
  Clock, 
  Truck, 
  AlertCircle, 
  CheckCircle2, 
  Info,
  Calendar
} from 'lucide-react';
import { AdminDeliveryZoneRecord, CreateDeliveryZoneInput, UpdateDeliveryZoneInput } from '../../types';

interface AdminDeliveryZoneModalProps {
  isOpen: boolean;
  onClose: () => void;
  zone: AdminDeliveryZoneRecord | null;
  onSave: (input: CreateDeliveryZoneInput | UpdateDeliveryZoneInput) => Promise<boolean>;
}

export const AdminDeliveryZoneModal: React.FC<AdminDeliveryZoneModalProps> = ({
  isOpen,
  onClose,
  zone,
  onSave,
}) => {
  const isEditing = Boolean(zone);

  const [zoneName, setZoneName] = useState('');
  const [pincode, setPincode] = useState('');
  const [minDays, setMinDays] = useState<string | number>(2);
  const [maxDays, setMaxDays] = useState<string | number>(5);
  const [hasFeeOverride, setHasFeeOverride] = useState(false);
  const [feeOverride, setFeeOverride] = useState<string>('');
  const [isActive, setIsActive] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (zone) {
      setZoneName(zone.zone_name);
      setPincode(zone.pincode);
      setMinDays(zone.min_delivery_days);
      setMaxDays(zone.max_delivery_days);
      setHasFeeOverride(zone.shipping_fee_override !== null);
      setFeeOverride(zone.shipping_fee_override !== null ? String(zone.shipping_fee_override) : '');
      setIsActive(zone.is_active);
    } else {
      setZoneName('');
      setPincode('');
      setMinDays(2);
      setMaxDays(5);
      setHasFeeOverride(false);
      setFeeOverride('');
      setIsActive(true);
    }
    setError('');
  }, [zone, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanPin = pincode.trim();
    const cleanZone = zoneName.trim();

    if (!/^[1-9][0-9]{5}$/.test(cleanPin)) {
      setError('Please enter a valid 6-digit Indian PIN code (must not start with 0).');
      return;
    }

    if (!cleanZone) {
      setError('Zone label / City name is required.');
      return;
    }

    const numMinDays = Number(minDays);
    const numMaxDays = Number(maxDays);

    if (minDays === '' || isNaN(numMinDays) || numMinDays < 0) {
      setError('Minimum delivery days cannot be negative.');
      return;
    }

    if (maxDays === '' || isNaN(numMaxDays) || numMaxDays < numMinDays) {
      setError('Maximum delivery days must be greater than or equal to minimum days.');
      return;
    }

    let parsedFee: number | null = null;
    if (hasFeeOverride) {
      const num = parseFloat(feeOverride);
      if (isNaN(num) || num < 0) {
        setError('Please enter a valid shipping fee override (₹0 or greater).');
        return;
      }
      parsedFee = num;
    }

    setIsSubmitting(true);
    try {
      const payload: CreateDeliveryZoneInput = {
        zone_name: cleanZone,
        pincode: cleanPin,
        min_delivery_days: Math.floor(numMinDays),
        max_delivery_days: Math.floor(numMaxDays),
        shipping_fee_override: parsedFee,
        is_active: isActive,
      };

      const success = await onSave(payload);
      if (success) {
        onClose();
      }
    } catch (err: any) {
      setError(err?.message || 'An error occurred while saving.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Sample quick presets
  const handleApplyPreset = (preset: 'local' | 'metro' | 'regional' | 'remote') => {
    if (preset === 'local') {
      setZoneName((prev) => prev || 'Local Express Zone');
      setMinDays(1);
      setMaxDays(2);
      setHasFeeOverride(true);
      setFeeOverride('0');
    } else if (preset === 'metro') {
      setZoneName((prev) => prev || 'Metro Priority Zone');
      setMinDays(2);
      setMaxDays(4);
      setHasFeeOverride(false);
      setFeeOverride('');
    } else if (preset === 'regional') {
      setZoneName((prev) => prev || 'Standard Regional Hub');
      setMinDays(3);
      setMaxDays(5);
      setHasFeeOverride(false);
      setFeeOverride('');
    } else if (preset === 'remote') {
      setZoneName((prev) => prev || 'Remote Outlying Area');
      setMinDays(5);
      setMaxDays(8);
      setHasFeeOverride(true);
      setFeeOverride('90');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-serif font-bold text-slate-900">
                {isEditing ? `Edit PIN Rule: ${zone?.pincode}` : 'Add Serviceable Delivery PIN'}
              </h2>
              <p className="text-xs text-slate-500 font-sans">
                Configure transit duration, zone classification, and shipping rates
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-start gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Quick Presets (Only when creating) */}
          {!isEditing && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Quick Transit Presets:
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                <button
                  type="button"
                  onClick={() => handleApplyPreset('local')}
                  className="px-2 py-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-[11px] font-medium text-slate-700 transition-colors cursor-pointer"
                >
                  Local (1-2d)
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPreset('metro')}
                  className="px-2 py-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-[11px] font-medium text-slate-700 transition-colors cursor-pointer"
                >
                  Metro (2-4d)
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPreset('regional')}
                  className="px-2 py-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-[11px] font-medium text-slate-700 transition-colors cursor-pointer"
                >
                  Regional (3-5d)
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPreset('remote')}
                  className="px-2 py-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-[11px] font-medium text-slate-700 transition-colors cursor-pointer"
                >
                  Remote (5-8d)
                </button>
              </div>
            </div>
          )}

          {/* Primary PIN & Zone Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                6-Digit Indian PIN Code <span className="text-amber-600">*</span>
              </label>
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                placeholder="e.g. 273209"
                disabled={isEditing}
                className="w-full px-3.5 py-2 text-sm font-mono tracking-wider bg-slate-50 border border-slate-200 focus:bg-white rounded-xl focus:outline-hidden focus:ring-1 focus:ring-amber-500 focus:border-amber-500 disabled:bg-slate-100 disabled:text-slate-400 font-bold text-slate-900"
                required
              />
              <span className="text-[10px] text-slate-500 mt-1 block">
                {isEditing ? 'PIN code cannot be changed after creation.' : 'Must be an exact 6-digit postal PIN.'}
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Zone / City Label <span className="text-amber-600">*</span>
              </label>
              <input
                type="text"
                value={zoneName}
                onChange={(e) => setZoneName(e.target.value)}
                placeholder="e.g. Gorakhpur Local Express"
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 focus:bg-white rounded-xl focus:outline-hidden focus:ring-1 focus:ring-amber-500 focus:border-amber-500 text-slate-900 placeholder-slate-400"
                required
              />
              <span className="text-[10px] text-slate-500 mt-1 block">
                Shown to customer during checkout estimate.
              </span>
            </div>
          </div>

          {/* Transit Days Range */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                Transit Duration (Days)
              </label>
              <span className="text-[11px] text-amber-700 font-semibold">
                Window: {minDays} to {maxDays} transit days
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Min Transit Days
                </label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={minDays}
                  onChange={(e) => setMinDays(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 focus:border-amber-500 rounded-lg focus:outline-hidden text-slate-900"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Max Transit Days
                </label>
                <input
                  type="number"
                  min={Math.max(0, Number(minDays) || 0)}
                  max={30}
                  value={maxDays}
                  onChange={(e) => setMaxDays(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 focus:border-amber-500 rounded-lg focus:outline-hidden text-slate-900"
                  required
                />
              </div>
            </div>

            <p className="text-[10px] text-slate-500">
              Note: Total checkout estimate automatically adds store handling buffers (1-2 days).
            </p>
          </div>

          {/* Shipping Fee Override */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-slate-500" />
                Shipping Fee Override
              </label>
              <button
                type="button"
                onClick={() => {
                  const next = !hasFeeOverride;
                  setHasFeeOverride(next);
                  if (!next) setFeeOverride('');
                  else setFeeOverride('0');
                }}
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full transition-colors cursor-pointer ${
                  hasFeeOverride
                    ? 'bg-amber-500 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'
                }`}
              >
                {hasFeeOverride ? 'Custom Fee Active' : 'Use Default Store Fee (₹60)'}
              </button>
            </div>

            {hasFeeOverride && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-2 animate-in fade-in">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-700">₹</span>
                  <input
                    type="number"
                    min={0}
                    step="1"
                    value={feeOverride}
                    onChange={(e) => setFeeOverride(e.target.value)}
                    placeholder="0 for Free Delivery or amount (e.g. 40)"
                    className="flex-1 px-3 py-1.5 text-xs bg-white border border-amber-300 rounded-lg focus:outline-hidden focus:border-amber-500 font-semibold text-slate-900"
                    required={hasFeeOverride}
                  />
                </div>
                <p className="text-[10px] text-amber-800">
                  Set to <strong>₹0</strong> for Local Free Express, or specify a custom flat fee for this PIN. (Standard free shipping at ₹499 order subtotal still applies).
                </p>
              </div>
            )}
          </div>

          {/* Active / Inactive Status Toggle */}
          <div className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50">
            <div>
              <p className="text-xs font-semibold text-slate-800">Rule Status</p>
              <p className="text-[10px] text-slate-500">
                {isActive
                  ? 'PIN is serviceable. Shoppers can complete checkout.'
                  : 'PIN is blocked. Checkout is disallowed for this destination.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsActive(!isActive)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                isActive ? 'bg-emerald-600' : 'bg-slate-300'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                  isActive ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-bold text-white bg-amber-500 hover:bg-amber-600 rounded-xl shadow-xs transition-colors disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
            >
              {isSubmitting ? (
                <span>Saving Rule...</span>
              ) : (
                <span>{isEditing ? 'Save Changes' : 'Create PIN Rule'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
