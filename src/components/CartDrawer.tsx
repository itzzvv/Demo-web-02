import React, { useState } from 'react';
import { 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBag, 
  ArrowRight, 
  ShieldCheck, 
  Sparkles, 
  Check, 
  Tag, 
  Truck,
  AlertCircle,
  Ban
} from 'lucide-react';
import { CartItem, CouponValidationResult, CouponSuggestion } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (cartItemId: string, newQty: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onProceedToCheckout: () => void;
  appliedPromo: string;
  onApplyPromo: (code: string) => Promise<CouponValidationResult | boolean> | CouponValidationResult | boolean;
  onRemovePromo: () => void;
  discountAmount: number;
  couponSuggestion?: CouponSuggestion | null;
  freeDeliveryThreshold?: number;
  defaultShippingFee?: number;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
  appliedPromo,
  onApplyPromo,
  onRemovePromo,
  discountAmount,
  couponSuggestion,
  freeDeliveryThreshold = 499,
  defaultShippingFee = 60,
}) => {
  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');
  const [promoSuccess, setPromoSuccess] = useState('');
  const [isApplyingPromo, setIsApplyingPromo] = useState(false);

  if (!isOpen) return null;

  const unavailableItems = items.filter((item) => item.selectedVariant.inStock === false);
  const hasUnavailableItems = unavailableItems.length > 0;

  const handleRemoveAllUnavailable = () => {
    unavailableItems.forEach((item) => onRemoveItem(item.id));
  };

  const subtotal = items.reduce(
    (sum, item) => sum + item.selectedVariant.price * item.quantity,
    0
  );

  const isFreeDelivery = subtotal >= freeDeliveryThreshold;
  const amountNeededForFreeDelivery = Math.max(0, freeDeliveryThreshold - subtotal);
  const deliveryCharge = items.length === 0 ? 0 : (isFreeDelivery ? 0 : defaultShippingFee);

  const finalTotal = Math.max(0, subtotal - discountAmount + deliveryCharge);

  const handleApplyPromoCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setPromoError('');
    setPromoSuccess('');

    const cleanInput = promoInput.trim().toUpperCase();
    if (!cleanInput) return;

    setIsApplyingPromo(true);
    try {
      const res = await onApplyPromo(cleanInput);
      if (typeof res === 'boolean') {
        if (res) {
          setPromoSuccess(`Coupon "${cleanInput}" applied successfully!`);
          setPromoInput('');
        } else {
          setPromoError('Invalid coupon code. Try ZAIKA10 or TASTE50.');
        }
      } else if (res && res.valid) {
        setPromoSuccess(`Coupon "${res.coupon?.code || cleanInput}" applied successfully!`);
        setPromoInput('');
      } else {
        setPromoError(res?.error || 'Invalid coupon code. Please try again.');
      }
    } catch (err: any) {
      setPromoError(err?.message || 'Error validating coupon.');
    } finally {
      setIsApplyingPromo(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] overflow-hidden bg-[#24140E]/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200">
      <div 
        className="w-full max-w-md bg-[#FAF7F2] h-full shadow-2xl flex flex-col justify-between border-l border-[#DFCBB9] animate-in slide-in-from-right duration-300 relative z-10"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#E8DFD3] flex items-center justify-between bg-[#FAF7F2]">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#8C3A24]" />
            <h2 className="font-display text-xl font-bold text-[#2C1810]">
              Your Spice Pantry
            </h2>
            <span className="bg-[#EFE4D6] text-[#5B2113] text-xs font-bold px-2 py-0.5 rounded-full">
              {items.reduce((s, i) => s + i.quantity, 0)}
            </span>
          </div>

          <button
            id="close-cart-btn"
            onClick={onClose}
            className="p-2 text-[#55382B] hover:text-[#2C1810] hover:bg-[#F5EDE4] rounded-full transition-colors"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress Meter */}
        <div className="bg-[#F5EDE4] px-4 py-3 border-b border-[#DFCBB9] text-xs">
          {isFreeDelivery ? (
            <div className="flex items-center gap-2 text-[#2E6F40] font-semibold">
              <Check className="w-4 h-4 shrink-0" />
              <span>🎉 Congratulations! You have unlocked <strong>FREE Express Shipping</strong>!</span>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="flex justify-between text-[#55382B] font-medium">
                <span>Add <strong>₹{amountNeededForFreeDelivery}</strong> more for FREE Shipping!</span>
                <span className="font-bold text-[#8C3A24]">{Math.round((subtotal / freeDeliveryThreshold) * 100)}%</span>
              </div>
              <div className="w-full h-1.5 bg-[#DFCBB9] rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[#E58C36] rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (subtotal / freeDeliveryThreshold) * 100)}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Cart Items Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 divide-y divide-[#EFE4D6] space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
              <div className="w-16 h-16 rounded-full bg-[#EFE4D6] flex items-center justify-center text-[#8C3A24]">
                <ShoppingBag className="w-8 h-8 stroke-1" />
              </div>
              <h3 className="font-display text-lg font-bold text-[#2C1810]">
                Your Pantry is Empty
              </h3>
              <p className="text-xs text-[#8C6D58] max-w-xs leading-relaxed">
                Add freshly ground masalas, single-origin whole spices, or combo bundles to bring authentic Indian flavor home.
              </p>
              <button
                onClick={onClose}
                className="mt-2 px-5 py-2.5 bg-[#5B2113] text-[#FAF7F2] text-xs font-semibold rounded-full hover:bg-[#43160B] transition-colors"
              >
                Browse Harvests
              </button>
            </div>
          ) : (
            items.map((item) => {
              const isUnavailable = item.selectedVariant.inStock === false;
              return (
                <div 
                  key={item.id} 
                  className={`pt-3 pb-2 flex gap-3 items-start group rounded-xl p-2 transition-colors ${
                    isUnavailable ? 'bg-amber-50/70 border border-amber-200' : ''
                  }`}
                >
                  {/* Image */}
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#F5EDE4] border border-[#DFCBB9] shrink-0 relative">
                    <img
                      src={item.product.images.main}
                      alt={item.product.name}
                      className={`w-full h-full object-cover ${isUnavailable ? 'grayscale opacity-75' : ''}`}
                    />
                    {isUnavailable && (
                      <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                        <Ban className="w-5 h-5 text-amber-900 drop-shadow" />
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <h4 className="text-xs font-bold text-[#2C1810] truncate pr-2">
                        {item.product.name}
                      </h4>
                      <button
                        onClick={() => onRemoveItem(item.id)}
                        className="text-[#8C6D58] hover:text-[#8C3A24] p-1 transition-colors"
                        title="Remove item"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="text-[11px] text-[#8C6D58] block mt-0.5">
                      Size: <strong>{item.selectedVariant.weight}</strong>
                    </span>

                    {isUnavailable && (
                      <div className="flex items-center gap-1 text-[10px] font-semibold text-amber-900 bg-amber-100/90 px-2 py-0.5 rounded border border-amber-300 w-fit mt-1">
                        <AlertCircle className="w-3 h-3 text-amber-800 shrink-0" />
                        <span>Currently Unavailable — Please remove</span>
                      </div>
                    )}

                    {/* Quantity and Price */}
                    <div className="flex items-center justify-between mt-2">
                      <div className={`flex items-center border border-[#DFCBB9] rounded-lg bg-white overflow-hidden ${isUnavailable ? 'opacity-50' : ''}`}>
                        <button
                          onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                          className="p-1 text-[#55382B] hover:bg-[#F5EDE4]"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold text-[#2C1810]">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                          disabled={isUnavailable}
                          className="p-1 text-[#55382B] hover:bg-[#F5EDE4] disabled:cursor-not-allowed"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-bold text-[#2C1810]">
                          ₹{item.selectedVariant.price * item.quantity}
                        </span>
                        {item.selectedVariant.mrp > item.selectedVariant.price && (
                          <span className="text-[10px] text-[#8C6D58] line-through block">
                            ₹{item.selectedVariant.mrp * item.quantity}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Summary and Checkout */}
        {items.length > 0 && (
          <div className="p-4 sm:p-5 bg-[#F5EDE4] border-t border-[#DFCBB9] space-y-3">
            
            {/* Promo Code Input */}
            <div className="space-y-1">
              {appliedPromo ? (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between p-2 rounded-lg bg-[#2E6F40]/10 border border-[#2E6F40]/20 text-xs text-[#2E6F40] font-semibold">
                    <div className="flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5" />
                      <span>Coupon "{appliedPromo}" applied (-₹{discountAmount})</span>
                    </div>
                    <button
                      onClick={onRemovePromo}
                      className="text-[#8C3A24] underline hover:text-[#5B2113] text-[11px] cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>

                  {couponSuggestion && (
                    <div className="p-2 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900 flex items-center justify-between animate-in fade-in">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Sparkles className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                        <span className="truncate">{couponSuggestion.message}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onApplyPromo(couponSuggestion.code)}
                        className="text-[10px] font-bold text-[#8C3A24] bg-white hover:bg-amber-100/80 border border-amber-300 px-2 py-0.5 rounded ml-2 shrink-0 cursor-pointer transition-colors"
                      >
                        Use {couponSuggestion.code}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <form onSubmit={handleApplyPromoCode} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Coupon (e.g. SAVE100, ZAIKA10)"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    disabled={isApplyingPromo}
                    className="flex-1 px-3 py-1.5 bg-white border border-[#DFCBB9] rounded-lg text-xs uppercase focus:outline-none focus:border-[#8C3A24] disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={isApplyingPromo || !promoInput.trim()}
                    className="px-3 py-1.5 bg-[#FAF7F2] hover:bg-white text-[#5B2113] border border-[#DFCBB9] rounded-lg text-xs font-semibold disabled:opacity-50 cursor-pointer"
                  >
                    {isApplyingPromo ? 'Applying...' : 'Apply'}
                  </button>
                </form>
              )}

              {promoError && (
                <p className="text-[10px] text-[#8C3A24] font-medium">{promoError}</p>
              )}
              {promoSuccess && (
                <p className="text-[10px] text-[#2E6F40] font-medium">{promoSuccess}</p>
              )}
            </div>

            {/* Price Calculations */}
            <div className="space-y-1 text-xs text-[#55382B] pt-1">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-[#2C1810]">₹{subtotal}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-[#2E6F40]">
                  <span>Discount</span>
                  <span>-₹{discountAmount}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Express Delivery</span>
                <span>
                  {deliveryCharge === 0 ? (
                    <strong className="text-[#2E6F40]">FREE</strong>
                  ) : (
                    `₹${deliveryCharge}`
                  )}
                </span>
              </div>

              <div className="flex justify-between text-sm font-bold text-[#2C1810] pt-2 border-t border-[#DFCBB9]">
                <span>Total Amount</span>
                <span>₹{finalTotal}</span>
              </div>
            </div>

            {/* Unavailable items alert banner */}
            {hasUnavailableItems && (
              <div className="p-3 rounded-xl bg-amber-100/90 border border-amber-300 text-xs text-amber-950 flex flex-col gap-1.5 animate-in fade-in duration-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-bold text-amber-900">
                    <AlertCircle className="w-4 h-4 text-amber-800 shrink-0" />
                    <span>Unavailable items ({unavailableItems.length})</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveAllUnavailable}
                    className="text-[11px] font-bold text-amber-900 underline hover:text-amber-950 bg-amber-200/60 px-2 py-0.5 rounded"
                  >
                    Remove All
                  </button>
                </div>
                <p className="text-[11px] text-amber-900">
                  Please remove out-of-stock items to proceed with your checkout.
                </p>
              </div>
            )}

            {/* Checkout CTA */}
            {hasUnavailableItems ? (
              <button
                id="proceed-to-checkout-btn"
                disabled
                className="w-full py-3 px-4 bg-[#EFE4D6] text-[#8C6D58] border border-[#DFCBB9] rounded-xl font-bold text-xs flex items-center justify-center gap-2 cursor-not-allowed shadow-none"
              >
                <Ban className="w-4 h-4 text-[#8C6D58]" />
                <span>Remove Unavailable Items to Checkout</span>
              </button>
            ) : (
              <button
                id="proceed-to-checkout-btn"
                onClick={onProceedToCheckout}
                className="w-full py-3 px-4 bg-[#5B2113] hover:bg-[#43160B] text-[#FAF7F2] rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-spice-md transition-all active:scale-95"
              >
                <span>Proceed to Checkout • ₹{finalTotal}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            <div className="flex items-center justify-center gap-3 text-[10px] text-[#8C6D58]">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-[#2E6F40]" /> 256-bit Encrypted
              </span>
              <span>•</span>
              <span>Direct Estate Guarantee</span>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
