import React, { useState, useEffect } from 'react';
import { 
  X, 
  Tag, 
  Percent, 
  IndianRupee, 
  Calendar, 
  Users, 
  ShieldAlert, 
  Check, 
  Loader2, 
  AlertCircle,
  Sparkles,
  Info
} from 'lucide-react';
import { 
  AdminCouponRecord, 
  CouponDiscountType, 
  CreateAdminCouponInput, 
  UpdateAdminCouponInput 
} from '../../types';
import { 
  createAdminCoupon, 
  updateAdminCoupon 
} from '../../lib/adminCoupons';
import { useAdminReadOnly } from './AdminReadOnlyContext';

interface AdminCouponModalProps {
  coupon?: AdminCouponRecord | null;
  onClose: () => void;
  onSaved: () => void;
}

export const AdminCouponModal: React.FC<AdminCouponModalProps> = ({
  coupon,
  onClose,
  onSaved,
}) => {
  const { isReadOnlyPreview, notifyReadOnlyAction } = useAdminReadOnly();
  const isEditing = !!coupon;

  const [code, setCode] = useState(coupon?.code || '');
  const [description, setDescription] = useState(coupon?.description || '');
  const [discountType, setDiscountType] = useState<CouponDiscountType>(coupon?.discount_type || 'percentage');
  const [discountValue, setDiscountValue] = useState<string>(
    coupon?.discount_value !== undefined ? String(coupon.discount_value) : '10'
  );
  const [minOrderAmount, setMinOrderAmount] = useState<string>(
    coupon?.min_order_amount !== undefined ? String(coupon.min_order_amount) : '499'
  );
  const [maxDiscountAmount, setMaxDiscountAmount] = useState<string>(
    coupon?.max_discount_amount ? String(coupon.max_discount_amount) : ''
  );
  const [usageLimit, setUsageLimit] = useState<string>(
    coupon?.usage_limit ? String(coupon.usage_limit) : ''
  );
  
  // Format ISO to YYYY-MM-DDTHH:mm for datetime-local input
  const formatForDateTimeInput = (isoString?: string | null) => {
    if (!isoString) return '';
    try {
      const d = new Date(isoString);
      if (isNaN(d.getTime())) return '';
      const pad = (n: number) => n.toString().padStart(2, '0');
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    } catch {
      return '';
    }
  };

  const [expiresAt, setExpiresAt] = useState<string>(formatForDateTimeInput(coupon?.expires_at));
  const [isActive, setIsActive] = useState<boolean>(coupon ? coupon.is_active : true);

  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Normalize code automatically
  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const upper = e.target.value.toUpperCase().replace(/\s+/g, '');
    setCode(upper);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (isReadOnlyPreview) {
      notifyReadOnlyAction('Saving coupon code');
      return;
    }

    // Front validations
    if (!code.trim()) {
      setErrorMessage('Coupon code is required.');
      return;
    }

    const dVal = parseFloat(discountValue);
    if (isNaN(dVal) || dVal <= 0) {
      setErrorMessage('Discount value must be a positive number greater than 0.');
      return;
    }

    if (discountType === 'percentage' && dVal > 100) {
      setErrorMessage('Percentage discount cannot exceed 100%.');
      return;
    }

    const minAmt = parseFloat(minOrderAmount) || 0;
    if (minAmt < 0) {
      setErrorMessage('Minimum order amount cannot be negative.');
      return;
    }

    let maxCap: number | null = null;
    if (discountType === 'percentage' && maxDiscountAmount.trim()) {
      maxCap = parseFloat(maxDiscountAmount);
      if (isNaN(maxCap) || maxCap <= 0) {
        setErrorMessage('Maximum discount cap must be greater than 0.');
        return;
      }
    }

    let limit: number | null = null;
    if (usageLimit.trim()) {
      limit = parseInt(usageLimit, 10);
      if (isNaN(limit) || limit <= 0) {
        setErrorMessage('Usage limit must be a positive integer.');
        return;
      }
    }

    let expiryIso: string | null = null;
    if (expiresAt) {
      const expDate = new Date(expiresAt);
      if (isNaN(expDate.getTime())) {
        setErrorMessage('Invalid expiration date format.');
        return;
      }
      expiryIso = expDate.toISOString();
    }

    setSaving(true);

    if (isEditing && coupon) {
      const updatePayload: UpdateAdminCouponInput = {
        code,
        description: description.trim() || null,
        discount_type: discountType,
        discount_value: dVal,
        min_order_amount: minAmt,
        max_discount_amount: discountType === 'percentage' ? maxCap : null,
        usage_limit: limit,
        expires_at: expiryIso,
        is_active: isActive,
      };

      const res = await updateAdminCoupon(coupon.id, updatePayload);
      if (res.success) {
        onSaved();
        onClose();
      } else {
        setErrorMessage(res.error || 'Failed to update coupon.');
        setSaving(false);
      }
    } else {
      const createPayload: CreateAdminCouponInput = {
        code,
        description: description.trim() || null,
        discount_type: discountType,
        discount_value: dVal,
        min_order_amount: minAmt,
        max_discount_amount: discountType === 'percentage' ? maxCap : null,
        usage_limit: limit,
        expires_at: expiryIso,
        is_active: isActive,
      };

      const res = await createAdminCoupon(createPayload);
      if (res.success) {
        onSaved();
        onClose();
      } else {
        setErrorMessage(res.error || 'Failed to create coupon.');
        setSaving(false);
      }
    }
  };

  // Live preview calculations based on a sample cart of ₹1,000
  const sampleCartTotal = 1000;
  const numDiscountVal = parseFloat(discountValue) || 0;
  const numMinOrder = parseFloat(minOrderAmount) || 0;
  const numMaxCap = parseFloat(maxDiscountAmount) || 0;

  let calculatedDiscount = 0;
  if (numDiscountVal > 0) {
    if (discountType === 'percentage') {
      const rawPerc = (sampleCartTotal * numDiscountVal) / 100;
      calculatedDiscount = numMaxCap > 0 ? Math.min(rawPerc, numMaxCap) : rawPerc;
    } else {
      calculatedDiscount = Math.min(numDiscountVal, sampleCartTotal);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 w-full max-w-2xl rounded-2xl shadow-xl overflow-hidden my-8">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
              <Tag className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold font-serif text-slate-900">
                {isEditing ? `Edit Coupon: ${coupon.code}` : 'Create New Promotional Offer'}
              </h2>
              <p className="text-[11px] text-slate-500">
                Server-validated coupon rules connected to public.coupons
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="mx-6 mt-4 p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2.5 text-xs text-rose-800">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          
          {/* Code & Type */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            
            {/* Promo Code Input */}
            <div className="sm:col-span-7 space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Coupon Code <span className="text-amber-600">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={code}
                  onChange={handleCodeChange}
                  placeholder="e.g. HERITAGE20, ZAIKA100"
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl px-3.5 py-2.5 text-sm font-mono font-bold text-slate-900 placeholder-slate-400 tracking-wider focus:outline-hidden uppercase"
                />
              </div>
              <p className="text-[10px] text-slate-500">
                Uppercase alphanumeric code entered by customers in cart/checkout.
              </p>
            </div>

            {/* Discount Type Selector */}
            <div className="sm:col-span-5 space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Discount Type <span className="text-amber-600">*</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setDiscountType('percentage')}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    discountType === 'percentage'
                      ? 'bg-amber-500 text-white border-amber-500 font-bold shadow-xs'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Percent className="w-3.5 h-3.5" />
                  <span>Percent (%)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDiscountType('fixed')}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    discountType === 'fixed'
                      ? 'bg-amber-500 text-white border-amber-500 font-bold shadow-xs'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <IndianRupee className="w-3.5 h-3.5" />
                  <span>Fixed (₹)</span>
                </button>
              </div>
            </div>

          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Description / Internal Campaign Note
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. 15% discount for Royal Spice Enthusiasts on cart above ₹499"
              className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden"
            />
          </div>

          {/* Value, Min Order, Max Cap */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            {/* Discount Value */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                {discountType === 'percentage' ? 'Percentage Off (%)' : 'Flat Discount (₹)'}{' '}
                <span className="text-amber-600">*</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="any"
                  min="0.01"
                  max={discountType === 'percentage' ? 100 : undefined}
                  required
                  value={discountValue}
                  onChange={(e) => setDiscountValue(e.target.value)}
                  placeholder={discountType === 'percentage' ? '15' : '100'}
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-900 placeholder-slate-400 focus:outline-hidden"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-bold">
                  {discountType === 'percentage' ? '%' : '₹'}
                </span>
              </div>
            </div>

            {/* Minimum Order Amount */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Min Order Subtotal (₹)
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={minOrderAmount}
                  onChange={(e) => setMinOrderAmount(e.target.value)}
                  placeholder="0"
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                  ₹
                </span>
              </div>
            </div>

            {/* Maximum Discount Cap (Percentage only) */}
            <div className="space-y-1.5">
              <label className={`block text-xs font-semibold ${discountType === 'percentage' ? 'text-slate-700' : 'text-slate-400'}`}>
                Max Discount Cap (₹)
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="any"
                  min="0.01"
                  disabled={discountType !== 'percentage'}
                  value={discountType === 'percentage' ? maxDiscountAmount : ''}
                  onChange={(e) => setMaxDiscountAmount(e.target.value)}
                  placeholder={discountType === 'percentage' ? 'e.g. 250 (Optional)' : 'N/A for flat off'}
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden disabled:opacity-40 disabled:cursor-not-allowed"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                  ₹
                </span>
              </div>
            </div>

          </div>

          {/* Usage Limit, Expiration & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            {/* Total Usage Limit */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Redemption Limit
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="1"
                  min="1"
                  value={usageLimit}
                  onChange={(e) => setUsageLimit(e.target.value)}
                  placeholder="Unlimited if blank"
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                  uses
                </span>
              </div>
            </div>

            {/* Expiration Date & Time */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Expiry Date & Time
              </label>
              <input
                type="datetime-local"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden"
              />
            </div>

            {/* Active Switch */}
            <div className="space-y-1.5 flex flex-col justify-end">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Promotion Status
              </label>
              <button
                type="button"
                onClick={() => setIsActive(!isActive)}
                className={`w-full py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300 shadow-2xs'
                    : 'bg-rose-50 text-rose-800 border-rose-300'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${isActive ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
                <span>{isActive ? 'Active (Live)' : 'Disabled / Paused'}</span>
              </button>
            </div>

          </div>

          {/* Live Customer Preview Card */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1.5 font-semibold text-slate-700">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                Customer Storefront Preview
              </span>
              <span>Sample Cart: ₹1,000</span>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-3 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-sm text-amber-800 tracking-wider px-2 py-0.5 bg-amber-50 rounded border border-amber-200">
                    {code || 'YOURCODE'}
                  </span>
                  <span className="text-xs font-bold text-emerald-700">
                    {discountType === 'percentage' ? `${numDiscountVal || 0}% OFF` : `₹${numDiscountVal || 0} OFF`}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  {description || (numMinOrder > 0 ? `Valid on orders above ₹${numMinOrder}` : 'Valid on all orders')}
                  {discountType === 'percentage' && numMaxCap > 0 ? ` (Capped at ₹${numMaxCap})` : ''}
                </p>
              </div>

              <div className="text-right">
                <div className="text-[10px] text-slate-400">Discount on ₹1,000 Cart</div>
                <div className="text-sm font-bold text-emerald-700">
                  -₹{calculatedDiscount.toLocaleString('en-IN')}
                </div>
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-slate-900 rounded-xl text-xs font-semibold border border-slate-200 transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving to Database...</span>
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>{isEditing ? 'Save Changes' : 'Publish Coupon'}</span>
                </>
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
