import React, { useState, useEffect } from 'react';
import { 
  X, 
  ShieldCheck, 
  Truck, 
  CreditCard, 
  Smartphone, 
  Building2, 
  Banknote, 
  Lock, 
  Check, 
  ArrowLeft, 
  ArrowRight,
  Sparkles,
  AlertCircle,
  Clock,
  MapPin,
  Ban,
  User,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  Wrench,
  Store,
  QrCode
} from 'lucide-react';
import { CartItem, Address, DeliveryMethod, PaymentMethodType, Order, CustomerProfile, CustomerSavedAddress } from '../types';
import { checkDeliveryServiceability, placeVerifiedOrder, checkVariantsAvailability, DeliveryEstimateResult } from '../lib/db';
import { linkVerifiedGuestOrders } from '../lib/customerAuth';
import { getPublicStoreSettings, getStoreClosureNotice, PublicStoreSettings, DEFAULT_PUBLIC_STORE_SETTINGS } from '../lib/storeSettings';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  subtotal: number;
  discount: number;
  discountCode?: string;
  onOrderPlaced: (order: Order) => void;
  customerProfile?: CustomerProfile | null;
  onOpenCustomerAuth?: () => void;
  storeSettings?: PublicStoreSettings | null;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  items,
  subtotal,
  discount,
  discountCode,
  onOrderPlaced,
  customerProfile,
  onOpenCustomerAuth,
  storeSettings,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Storefront settings & operational status synchronization
  const [liveSettings, setLiveSettings] = useState<PublicStoreSettings>(storeSettings || DEFAULT_PUBLIC_STORE_SETTINGS);

  useEffect(() => {
    if (storeSettings) {
      setLiveSettings(storeSettings);
    }
  }, [storeSettings]);

  useEffect(() => {
    if (isOpen) {
      getPublicStoreSettings()
        .then((s) => {
          if (s) setLiveSettings(s);
        })
        .catch(() => {});
    }

    const handleSettingsUpdate = () => {
      getPublicStoreSettings()
        .then((s) => {
          if (s) setLiveSettings(s);
        })
        .catch(() => {});
    };

    window.addEventListener('store_settings_updated', handleSettingsUpdate);
    window.addEventListener('focus', handleSettingsUpdate);
    return () => {
      window.removeEventListener('store_settings_updated', handleSettingsUpdate);
      window.removeEventListener('focus', handleSettingsUpdate);
    };
  }, [isOpen]);

  const isStoreOpen = liveSettings.is_store_open !== false;
  const isCodEnabled = liveSettings.is_cod_enabled !== false;
  const closureNotice = getStoreClosureNotice(liveSettings);

  // 1. Delivery Address
  const [address, setAddress] = useState<Address>({
    fullName: customerProfile?.fullName || 'Vivek Sharma',
    phone: customerProfile?.phone || '9876543210',
    email: customerProfile?.email || 'asusvivek007@gmail.com',
    street: '142, Heritage Enclave, Civil Lines',
    apartment: 'Tower B, Flat 402',
    city: 'New Delhi',
    state: 'Delhi',
    pincode: '110001'
  });

  const [selectedSavedAddrId, setSelectedSavedAddrId] = useState<string | null>(null);

  // Auto-fill from customer profile whenever modal opens or profile updates
  useEffect(() => {
    if (customerProfile) {
      const defaultAddr = customerProfile.savedAddresses.find(a => a.isDefault) || customerProfile.savedAddresses[0];
      if (defaultAddr) {
        setSelectedSavedAddrId(defaultAddr.id);
        setAddress({
          fullName: defaultAddr.fullName || customerProfile.fullName,
          phone: defaultAddr.phone || customerProfile.phone || '',
          email: customerProfile.email,
          street: defaultAddr.street,
          apartment: defaultAddr.apartment || '',
          city: defaultAddr.city,
          state: defaultAddr.state,
          pincode: defaultAddr.pincode,
        });
      } else {
        setAddress(prev => ({
          ...prev,
          fullName: customerProfile.fullName || prev.fullName,
          phone: customerProfile.phone || prev.phone,
          email: customerProfile.email || prev.email,
        }));
      }
    }
  }, [customerProfile, isOpen]);

  const handleSelectSavedAddress = (saved: CustomerSavedAddress) => {
    setSelectedSavedAddrId(saved.id);
    setAddress({
      fullName: saved.fullName,
      phone: saved.phone,
      email: customerProfile?.email || address.email,
      street: saved.street,
      apartment: saved.apartment || '',
      city: saved.city,
      state: saved.state,
      pincode: saved.pincode,
    });
  };

  // Delivery estimation state from RPC
  const [deliveryEstimate, setDeliveryEstimate] = useState<DeliveryEstimateResult | null>(null);
  const [isCheckingPincode, setIsCheckingPincode] = useState(false);
  const [pincodeError, setPincodeError] = useState<string | null>(null);
  const [addressFormError, setAddressFormError] = useState<string | null>(null);

  // 2. Delivery Method
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>({
    id: 'standard',
    name: 'Standard Express Cargo',
    estimatedDays: '2-4 Business Days',
    price: subtotal >= 499 ? 0 : 60,
    description: 'Direct dispatch from our regional stone-milling facility.'
  });

  // 3. Payment Method
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>(() => (storeSettings?.is_cod_enabled === false ? 'upi' : 'cod'));
  const [upiVpa, setUpiVpa] = useState('vivek@okaxis');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8821');
  const [cardExpiry, setCardExpiry] = useState('08/28');
  const [cardCvv, setCardCvv] = useState('421');
  const [customerNotes, setCustomerNotes] = useState('');

  // Fallback if COD is dynamically disabled while selected
  useEffect(() => {
    if (!isCodEnabled && paymentMethod === 'cod') {
      setPaymentMethod('upi');
    }
  }, [isCodEnabled, paymentMethod]);
  
  // Submission & error handling
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);

  // Verify PIN serviceability whenever 6-digit PIN is entered
  useEffect(() => {
    const cleanPin = address.pincode.trim();
    if (cleanPin.length === 6 && /^[1-9][0-9]{5}$/.test(cleanPin)) {
      let isMounted = true;
      setIsCheckingPincode(true);
      setPincodeError(null);

      checkDeliveryServiceability(cleanPin).then((res) => {
        if (!isMounted) return;
        setIsCheckingPincode(false);
        setDeliveryEstimate(res);
        if (!res.serviceable) {
          setPincodeError(res.message || 'Delivery is currently not available for this PIN code.');
        } else {
          setPincodeError(null);
          if (res.formatted_window) {
            setDeliveryMethod(prev => ({
              ...prev,
              estimatedDays: res.formatted_window || prev.estimatedDays,
            }));
          }
        }
      });

      return () => {
        isMounted = false;
      };
    } else if (cleanPin.length === 6 && !/^[1-9][0-9]{5}$/.test(cleanPin)) {
      setDeliveryEstimate(null);
      setPincodeError('Please enter a valid 6-digit Indian PIN code.');
    } else {
      setDeliveryEstimate(null);
      setPincodeError(null);
    }
  }, [address.pincode]);

  if (!isOpen) return null;

  const deliveryCharge = deliveryMethod.price;
  const grandTotal = Math.max(0, subtotal - discount + deliveryCharge);

  const unavailableItems = items.filter((item) => item.selectedVariant.inStock === false);
  const hasUnavailableItems = unavailableItems.length > 0;

  // Validate step 1 before proceeding
  const handleProceedToDelivery = () => {
    setAddressFormError(null);

    if (!address.fullName.trim()) {
      setAddressFormError('Please enter your full name.');
      return;
    }
    if (!address.phone.trim() || address.phone.trim().length < 10) {
      setAddressFormError('Please enter a valid 10-digit phone number.');
      return;
    }
    if (!address.email.trim() || !address.email.includes('@')) {
      setAddressFormError('Please enter a valid email address for delivery updates.');
      return;
    }
    if (!address.street.trim()) {
      setAddressFormError('Please enter your house/street address.');
      return;
    }
    if (!address.city.trim()) {
      setAddressFormError('Please enter your city.');
      return;
    }
    if (!address.state.trim()) {
      setAddressFormError('Please enter your state.');
      return;
    }
    if (!/^[1-9][0-9]{5}$/.test(address.pincode.trim())) {
      setAddressFormError('Please enter a valid 6-digit Indian PIN code.');
      return;
    }
    if (deliveryEstimate && !deliveryEstimate.serviceable) {
      setAddressFormError('Delivery is not available for this PIN code. Please provide a serviceable PIN.');
      return;
    }

    setStep(2);
  };

  // Authoritative Order Placement via RPC create_verified_order
  const handlePlaceOrder = async () => {
    setOrderError(null);

    // 0. Guard against store closure or disabled COD
    if (!isStoreOpen) {
      setOrderError("We're currently not accepting new orders. Please check back soon.");
      return;
    }

    if (paymentMethod === 'cod' && !isCodEnabled) {
      setOrderError('Cash on Delivery is currently unavailable. Please select another payment method.');
      return;
    }

    // 1. Guard against empty cart and unavailable items
    if (!items || items.length === 0) {
      setOrderError('Your cart is empty. Please add items to continue.');
      return;
    }

    if (hasUnavailableItems) {
      setOrderError('Your cart contains unavailable items. Please remove them before placing your order.');
      return;
    }

    // 2. Validate PIN code serviceability
    if (!/^[1-9][0-9]{5}$/.test(address.pincode.trim())) {
      setOrderError('Please provide a valid 6-digit Indian PIN code.');
      return;
    }

    if (deliveryEstimate && !deliveryEstimate.serviceable) {
      setOrderError('Delivery is currently not available for PIN ' + address.pincode + '. Please enter a serviceable address.');
      return;
    }

    // 3. Format items and ensure variant IDs are present
    const formattedItems: Array<{ variant_id: string; quantity: number }> = [];
    for (const item of items) {
      if (!item.selectedVariant || !item.selectedVariant.id) {
        setOrderError(`Product variant for "${item.product.name}" is missing a valid database ID. Please re-add the item to cart.`);
        return;
      }
      formattedItems.push({
        variant_id: item.selectedVariant.id,
        quantity: item.quantity,
      });
    }

    setIsProcessing(true);

    // 4. Pre-verify real-time availability using customer-facing availability view
    try {
      const variantIds = items.map(item => item.selectedVariant.id).filter(Boolean);
      if (variantIds.length > 0) {
        const availMap = await checkVariantsAvailability(variantIds);
        for (const item of items) {
          const avail = availMap[item.selectedVariant.id];
          if (!avail || !avail.inStock) {
            setIsProcessing(false);
            setOrderError(`"${item.product.name} (${item.selectedVariant.weight})" is currently unavailable. Please remove it from your cart to proceed.`);
            return;
          }
        }
      }
    } catch {
      // Non-blocking fallback to RPC verification
    }

    try {
      const result = await placeVerifiedOrder({
        customerName: address.fullName,
        customerEmail: address.email,
        customerPhone: address.phone,
        shippingAddress: {
          fullName: address.fullName,
          phone: address.phone,
          email: address.email,
          street: address.street,
          apartment: address.apartment || '',
          city: address.city,
          state: address.state,
          pincode: address.pincode.trim(),
        },
        items: formattedItems,
        couponCode: discountCode || null,
        paymentMethod: paymentMethod,
        customerNotes: customerNotes.trim() || null,
      });

      if (!result.success || !result.order_id) {
        setIsProcessing(false);
        setOrderError(result.error || 'Could not place your order. Please check item availability and try again.');
        return;
      }

      setIsProcessing(false);

      // Dispatch event to notify customer account and any active listeners of the new order
      try {
        if (address.email) {
          linkVerifiedGuestOrders(address.email, customerProfile?.id).catch(() => {});
        }
        window.dispatchEvent(new CustomEvent('customer_orders_updated'));
      } catch (evtErr) {
        console.warn('Could not dispatch customer_orders_updated event:', evtErr);
      }

      // Construct verified Order snapshot with the authoritative database UUID
      const finalOrderId = result.order_id;
      const verifiedOrder: Order = {
        id: finalOrderId,
        date: new Date().toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
        items: items.map(item => ({
          productId: item.product.id,
          productName: item.product.name,
          productImage: item.product.images.main,
          weight: item.selectedVariant.weight,
          quantity: item.quantity,
          unitPrice: item.selectedVariant.price,
          totalPrice: item.selectedVariant.price * item.quantity,
        })),
        shippingAddress: address,
        deliveryMethod: deliveryMethod,
        paymentMethod: paymentMethod,
        paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
        subtotal: result.subtotal ?? subtotal,
        discount: result.discount ?? discount,
        discountCode: discountCode,
        shippingCharge: result.shipping_fee ?? deliveryCharge,
        total: result.total ?? grandTotal,
        status: 'processing',
        trackingNumber: `EXP-IN-${Math.floor(1000000 + Math.random() * 9000000)}`,
        estimatedDeliveryDate: deliveryEstimate?.formatted_window || '3-5 Business Days',
      };

      onOrderPlaced(verifiedOrder);
    } catch (err: any) {
      setIsProcessing(false);
      setOrderError(err?.message || 'An unexpected error occurred while communicating with the server.');
    }
  };

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-[#24140E]/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 md:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-[#FAF7F2] rounded-2xl shadow-2xl border border-[#DFCBB9] overflow-hidden my-auto max-h-[95vh] flex flex-col">
        
        {/* Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8DFD3] bg-[#FAF7F2] sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <Lock className="w-4 h-4 text-[#8C3A24]" />
            <h2 className="font-display text-xl font-bold text-[#2C1810]">
              Secure Checkout
            </h2>
          </div>

          {/* Stepper Indicator */}
          <div className="hidden sm:flex items-center gap-2 text-xs">
            {[
              { num: 1, label: 'Address' },
              { num: 2, label: 'Delivery' },
              { num: 3, label: 'Payment' },
              { num: 4, label: 'Review' },
            ].map((s) => (
              <div key={s.num} className="flex items-center gap-1.5">
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                  step === s.num
                    ? 'bg-[#5B2113] text-white'
                    : step > s.num
                    ? 'bg-[#2E6F40] text-white'
                    : 'bg-[#DFCBB9] text-[#55382B]'
                }`}>
                  {step > s.num ? '✓' : s.num}
                </span>
                <span className={`font-semibold ${step === s.num ? 'text-[#5B2113]' : 'text-[#8C6D58]'}`}>
                  {s.label}
                </span>
                {s.num < 4 && <span className="text-[#DFCBB9] mx-1">›</span>}
              </div>
            ))}
          </div>

          <button
            onClick={onClose}
            className="p-2 text-[#55382B] hover:text-[#2C1810] hover:bg-[#F5EDE4] rounded-full transition-colors"
            aria-label="Close checkout"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scroll Content */}
        <div className="overflow-y-auto p-6">
          {/* Store Closure Notice Banner */}
          {!isStoreOpen && (
            <div className="p-4 mb-6 bg-amber-50 border border-amber-300 rounded-2xl text-xs text-amber-950 flex items-start gap-3 shadow-xs">
              <div className="p-2 rounded-xl bg-amber-100 border border-amber-300 text-amber-800 shrink-0 mt-0.5">
                {closureNotice.mode === 'holiday' ? (
                  <Sparkles className="w-4 h-4 text-amber-800" />
                ) : closureNotice.mode === 'maintenance' ? (
                  <Wrench className="w-4 h-4 text-amber-800" />
                ) : (
                  <Store className="w-4 h-4 text-amber-800" />
                )}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-200 text-amber-900 border border-amber-300">
                    {closureNotice.badge}
                  </span>
                  <span className="font-serif font-bold text-amber-950 text-sm">
                    {closureNotice.headline}
                  </span>
                </div>
                <p className="text-amber-900 leading-relaxed font-medium">
                  {closureNotice.message}
                </p>
                {closureNotice.reopeningText && (
                  <div className="inline-flex items-center gap-1.5 pt-1 text-[11px] text-amber-800 font-semibold">
                    <Calendar className="w-3.5 h-3.5 text-amber-700" />
                    <span>Expected Reopening: {closureNotice.reopeningText}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Form Area (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* STEP 1: DELIVERY ADDRESS */}
              {step === 1 && (
                <div className="space-y-4 animate-in fade-in">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-bold text-[#2C1810]">
                      1. Shipping & Delivery Address
                    </h3>
                    <span className="text-xs text-[#8C6D58]">Pan-India Verified Delivery</span>
                  </div>

                  {addressFormError && (
                    <div className="p-3 bg-[#8C3A24]/10 border border-[#8C3A24]/30 rounded-xl text-xs text-[#8C3A24] flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{addressFormError}</span>
                    </div>
                  )}

                  {/* Customer Saved Addresses or Guest Sign In Nudge */}
                  {customerProfile ? (
                    customerProfile.savedAddresses.length > 0 && (
                      <div className="p-3.5 bg-[#FAF6EE] border border-[#DFCBB9] rounded-xl space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-[#5B2113] uppercase tracking-wider flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-[#8C3A24]" />
                            Your Saved Addresses ({customerProfile.savedAddresses.length})
                          </span>
                          <span className="text-[10px] text-stone-500">Click to autofill</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {customerProfile.savedAddresses.map((sa) => {
                            const isSelected = selectedSavedAddrId === sa.id;
                            return (
                              <button
                                key={sa.id}
                                type="button"
                                onClick={() => handleSelectSavedAddress(sa)}
                                className={`p-2.5 rounded-lg text-left text-xs border transition-all cursor-pointer flex flex-col justify-between ${
                                  isSelected
                                    ? 'bg-white border-[#8C3A24] ring-1 ring-[#8C3A24] shadow-xs'
                                    : 'bg-white/80 border-stone-200 hover:border-stone-300'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-1 mb-1">
                                  <span className="font-bold text-stone-900 flex items-center gap-1">
                                    {sa.label}
                                    {sa.isDefault && (
                                      <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-semibold">
                                        Default
                                      </span>
                                    )}
                                  </span>
                                  {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-[#8C3A24]" />}
                                </div>
                                <p className="text-[11px] text-stone-600 truncate">{sa.fullName} • {sa.phone}</p>
                                <p className="text-[10px] text-stone-500 truncate">{sa.street}, {sa.city} ({sa.pincode})</p>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )
                  ) : (
                    onOpenCustomerAuth && (
                      <div className="p-3 bg-[#FAF6EE] border border-[#DFCBB9] rounded-xl flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-[#8C3A24] shrink-0" />
                          <span className="text-stone-700">
                            Have an account? <span className="font-semibold text-stone-900">Sign in</span> for 1-click address autofill and tracking.
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={onOpenCustomerAuth}
                          className="px-3 py-1 bg-[#8C3A24] hover:bg-[#702E1B] text-white text-[11px] font-bold rounded-lg transition-colors cursor-pointer shrink-0"
                        >
                          Sign In
                        </button>
                      </div>
                    )
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-[#55382B] uppercase tracking-wider block mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={address.fullName}
                        onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                        placeholder="e.g. Vivek Sharma"
                        className="w-full px-3 py-2 bg-white border border-[#DFCBB9] rounded-lg text-xs focus:outline-none focus:border-[#8C3A24]"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-[#55382B] uppercase tracking-wider block mb-1">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        maxLength={12}
                        value={address.phone}
                        onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                        placeholder="e.g. 9876543210"
                        className="w-full px-3 py-2 bg-white border border-[#DFCBB9] rounded-lg text-xs focus:outline-none focus:border-[#8C3A24]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#55382B] uppercase tracking-wider block mb-1">
                      Email Address (For Order Tracking & Invoices) *
                    </label>
                    <input
                      type="email"
                      required
                      value={address.email}
                      onChange={(e) => setAddress({ ...address, email: e.target.value })}
                      placeholder="e.g. yourname@example.com"
                      className="w-full px-3 py-2 bg-white border border-[#DFCBB9] rounded-lg text-xs focus:outline-none focus:border-[#8C3A24]"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#55382B] uppercase tracking-wider block mb-1">
                      House / Flat / Street Address *
                    </label>
                    <input
                      type="text"
                      required
                      value={address.street}
                      onChange={(e) => setAddress({ ...address, street: e.target.value })}
                      placeholder="e.g. 142, Heritage Enclave, Civil Lines"
                      className="w-full px-3 py-2 bg-white border border-[#DFCBB9] rounded-lg text-xs focus:outline-none focus:border-[#8C3A24]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-[#55382B] uppercase tracking-wider block mb-1">
                        City *
                      </label>
                      <input
                        type="text"
                        required
                        value={address.city}
                        onChange={(e) => setAddress({ ...address, city: e.target.value })}
                        placeholder="e.g. New Delhi"
                        className="w-full px-3 py-2 bg-white border border-[#DFCBB9] rounded-lg text-xs focus:outline-none focus:border-[#8C3A24]"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-[#55382B] uppercase tracking-wider block mb-1">
                        State *
                      </label>
                      <input
                        type="text"
                        required
                        value={address.state}
                        onChange={(e) => setAddress({ ...address, state: e.target.value })}
                        placeholder="e.g. Delhi"
                        className="w-full px-3 py-2 bg-white border border-[#DFCBB9] rounded-lg text-xs focus:outline-none focus:border-[#8C3A24]"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-[#55382B] uppercase tracking-wider block mb-1">
                        PIN Code *
                      </label>
                      <input
                        type="text"
                        maxLength={6}
                        required
                        value={address.pincode}
                        onChange={(e) => setAddress({ ...address, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })}
                        placeholder="6-digit PIN"
                        className={`w-full px-3 py-2 bg-white border rounded-lg text-xs focus:outline-none ${
                          pincodeError 
                            ? 'border-red-500 bg-red-50/20' 
                            : deliveryEstimate?.serviceable 
                            ? 'border-green-600 bg-green-50/20' 
                            : 'border-[#DFCBB9] focus:border-[#8C3A24]'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Real-Time Delivery Serviceability Feedback from RPC */}
                  <div className="pt-1">
                    {isCheckingPincode && (
                      <div className="text-xs text-[#8C6D58] flex items-center gap-1.5 py-1">
                        <div className="w-3.5 h-3.5 border-2 border-[#8C3A24] border-t-transparent rounded-full animate-spin" />
                        <span>Verifying delivery zone serviceability...</span>
                      </div>
                    )}

                    {!isCheckingPincode && deliveryEstimate?.serviceable && (
                      <div className="p-3 bg-[#2E6F40]/10 border border-[#2E6F40]/30 rounded-xl text-xs text-[#2E6F40] flex items-start gap-2 animate-in fade-in">
                        <Check className="w-4 h-4 mt-0.5 shrink-0" />
                        <div>
                          <p className="font-bold">
                            Delivery Serviceable • {deliveryEstimate.zone_name || 'Verified Zone'}
                          </p>
                          <p className="text-[11px] text-[#2E6F40]/90 mt-0.5">
                            Estimated Delivery: <strong>{deliveryEstimate.formatted_window || `${deliveryEstimate.min_delivery_days}–${deliveryEstimate.max_delivery_days} days`}</strong>
                          </p>
                        </div>
                      </div>
                    )}

                    {!isCheckingPincode && pincodeError && (
                      <div className="p-3 bg-[#8C3A24]/10 border border-[#8C3A24]/30 rounded-xl text-xs text-[#8C3A24] flex items-start gap-2 animate-in fade-in">
                        <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                        <div>
                          <p className="font-bold">Delivery Unavailable</p>
                          <p className="text-[11px] text-[#8C3A24]/90 mt-0.5">
                            {pincodeError}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 flex justify-end">
                    {!isStoreOpen ? (
                      <button
                        disabled
                        className="px-6 py-2.5 bg-[#EFE4D6] text-[#8C6D58] border border-[#DFCBB9] text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-not-allowed shadow-none"
                      >
                        <Store className="w-4 h-4 text-[#8C6D58]" />
                        <span>Orders Temporarily Paused</span>
                      </button>
                    ) : (
                      <button
                        onClick={handleProceedToDelivery}
                        disabled={isCheckingPincode || (deliveryEstimate !== null && !deliveryEstimate.serviceable)}
                        className="px-6 py-2.5 bg-[#5B2113] hover:bg-[#43160B] text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-xs disabled:opacity-50"
                      >
                        <span>Continue to Delivery</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 2: DELIVERY METHOD */}
              {step === 2 && (
                <div className="space-y-4 animate-in fade-in">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-bold text-[#2C1810]">
                      2. Estimated Delivery Transit
                    </h3>
                    {deliveryEstimate?.zone_name && (
                      <span className="text-xs bg-[#2E6F40]/10 text-[#2E6F40] font-bold px-2 py-0.5 rounded-full">
                        {deliveryEstimate.zone_name}
                      </span>
                    )}
                  </div>

                  <div className="space-y-3">
                    {/* Standard Method (Connected to RPC calculation) */}
                    <div
                      onClick={() => setDeliveryMethod({
                        id: 'standard',
                        name: 'Standard Fresh-Mill Cargo',
                        estimatedDays: deliveryEstimate?.formatted_window || '2-4 Business Days',
                        price: subtotal >= 499 ? 0 : 60,
                        description: 'Dispatched in nitrogen-sealed moisture lock cartons.'
                      })}
                      className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                        deliveryMethod.id === 'standard'
                          ? 'border-[#5B2113] bg-[#F5EDE4] ring-2 ring-[#5B2113]/20'
                          : 'border-[#DFCBB9] bg-white hover:border-[#8C6D58]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <Truck className="w-5 h-5 text-[#8C3A24] mt-0.5" />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#2C1810]">
                              Standard Express Delivery
                            </span>
                            {subtotal >= 499 && (
                              <span className="text-[10px] bg-[#2E6F40]/10 text-[#2E6F40] font-bold px-2 py-0.5 rounded">
                                FREE
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#8C6D58] mt-0.5">
                            Estimated Window: <strong>{deliveryEstimate?.formatted_window || '2-4 Business Days'}</strong>
                          </p>
                          <p className="text-[10px] text-[#8C6D58]">
                            Direct dispatch from regional estate milling facility.
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#2C1810]">
                        {subtotal >= 499 ? '₹0' : '₹60'}
                      </span>
                    </div>

                    {/* Express Option */}
                    <div
                      onClick={() => setDeliveryMethod({
                        id: 'express',
                        name: 'Priority Air Express (Next Day Dispatched)',
                        estimatedDays: '1-2 Business Days',
                        price: 95,
                        description: 'Priority flight courier with real-time tracking.'
                      })}
                      className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                        deliveryMethod.id === 'express'
                          ? 'border-[#5B2113] bg-[#F5EDE4] ring-2 ring-[#5B2113]/20'
                          : 'border-[#DFCBB9] bg-white hover:border-[#8C6D58]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <Sparkles className="w-5 h-5 text-[#E58C36] mt-0.5" />
                        <div>
                          <span className="text-xs font-bold text-[#2C1810]">
                            Priority Air Express
                          </span>
                          <p className="text-[11px] text-[#8C6D58] mt-0.5">
                            Estimated Delivery: 1-2 Business Days (High Speed)
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#2C1810]">
                        ₹95
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 flex justify-between">
                    <button
                      onClick={() => setStep(1)}
                      className="px-4 py-2 text-xs font-semibold text-[#55382B] hover:text-[#2C1810] flex items-center gap-1"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back to Address</span>
                    </button>
                    <button
                      onClick={() => setStep(3)}
                      className="px-6 py-2.5 bg-[#5B2113] hover:bg-[#43160B] text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-xs"
                    >
                      <span>Continue to Payment</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: PAYMENT METHOD */}
              {step === 3 && (
                <div className="space-y-4 animate-in fade-in">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-bold text-[#2C1810]">
                      3. Select Payment Method
                    </h3>
                    <span className="text-xs text-[#2E6F40] font-bold">100% Safe & Verified</span>
                  </div>

                  <div className="space-y-3">
                    {/* COD Option: Active vs Paused/Disabled state */}
                    {isCodEnabled ? (
                      <div 
                        onClick={() => setPaymentMethod('cod')}
                        className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                          paymentMethod === 'cod'
                            ? 'border-[#5B2113] bg-[#F5EDE4] ring-2 ring-[#5B2113]/20'
                            : 'border-[#DFCBB9] bg-white hover:border-[#8C6D58]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <Banknote className="w-4 h-4 text-[#8C3A24]" />
                            <div>
                              <span className="text-xs font-bold text-[#2C1810] block">
                                Cash on Delivery (Pay upon arrival)
                              </span>
                              <span className="text-[11px] text-[#8C6D58]">
                                Pay securely by Cash or UPI to the delivery courier
                              </span>
                            </div>
                          </div>
                          <span className="text-[10px] bg-[#2E6F40]/10 text-[#2E6F40] font-bold px-2 py-0.5 rounded">
                            Recommended
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3.5 rounded-xl border border-amber-300 bg-amber-50/70 text-amber-950">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-2.5">
                            <Ban className="w-4 h-4 text-amber-700 mt-0.5 shrink-0" />
                            <div>
                              <span className="text-xs font-bold text-amber-950 block">
                                Cash on Delivery (Temporarily Unavailable)
                              </span>
                              <span className="text-[11px] text-amber-800">
                                Cash on Delivery is currently paused. Please select one of the secure digital payment methods below.
                              </span>
                            </div>
                          </div>
                          <span className="text-[9px] bg-amber-200 text-amber-900 font-bold px-2 py-0.5 rounded uppercase tracking-wider shrink-0">
                            Paused
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Online Payment Options */}
                    <div className="space-y-2 pt-1">
                      <p className="text-[11px] font-bold text-[#55382B] uppercase tracking-wider">
                        Online Digital Payment Methods
                      </p>

                      {/* UPI Option */}
                      <div
                        onClick={() => setPaymentMethod('upi')}
                        className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                          paymentMethod === 'upi'
                            ? 'border-[#5B2113] bg-[#F5EDE4] ring-2 ring-[#5B2113]/20'
                            : 'border-[#DFCBB9] bg-white hover:border-[#8C6D58]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <Smartphone className="w-4 h-4 text-[#8C3A24]" />
                            <div>
                              <span className="text-xs font-bold text-[#2C1810] block">
                                Instant UPI (Google Pay, PhonePe, Paytm, BHIM)
                              </span>
                              <span className="text-[11px] text-[#8C6D58]">
                                Fast & seamless zero-touch payment via UPI app or QR scan
                              </span>
                            </div>
                          </div>
                          <span className="text-[10px] bg-[#5B2113]/10 text-[#5B2113] font-bold px-2 py-0.5 rounded">
                            Fast & Direct
                          </span>
                        </div>
                      </div>

                      {/* Card Option */}
                      <div
                        onClick={() => setPaymentMethod('card')}
                        className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                          paymentMethod === 'card'
                            ? 'border-[#5B2113] bg-[#F5EDE4] ring-2 ring-[#5B2113]/20'
                            : 'border-[#DFCBB9] bg-white hover:border-[#8C6D58]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <CreditCard className="w-4 h-4 text-[#8C3A24]" />
                            <div>
                              <span className="text-xs font-bold text-[#2C1810] block">
                                Credit / Debit Card (Visa, Mastercard, RuPay)
                              </span>
                              <span className="text-[11px] text-[#8C6D58]">
                                Encrypted bank-grade checkout with OTP verification
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Netbanking Option */}
                      <div
                        onClick={() => setPaymentMethod('netbanking')}
                        className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                          paymentMethod === 'netbanking'
                            ? 'border-[#5B2113] bg-[#F5EDE4] ring-2 ring-[#5B2113]/20'
                            : 'border-[#DFCBB9] bg-white hover:border-[#8C6D58]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <Building2 className="w-4 h-4 text-[#8C3A24]" />
                            <div>
                              <span className="text-xs font-bold text-[#2C1810] block">
                                Net Banking (All Indian Commercial Banks)
                              </span>
                              <span className="text-[11px] text-[#8C6D58]">
                                Direct account debit via HDFC, SBI, ICICI, Axis & 50+ banks
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Customer Notes */}
                  <div className="pt-2">
                    <label className="text-[11px] font-bold text-[#55382B] uppercase tracking-wider block mb-1">
                      Delivery Instructions / Notes (Optional)
                    </label>
                    <input
                      type="text"
                      value={customerNotes}
                      onChange={(e) => setCustomerNotes(e.target.value)}
                      placeholder="e.g. Leave package with security if unavailable"
                      className="w-full px-3 py-2 bg-white border border-[#DFCBB9] rounded-lg text-xs focus:outline-none focus:border-[#8C3A24]"
                    />
                  </div>

                  <div className="pt-4 flex justify-between">
                    <button
                      onClick={() => setStep(2)}
                      className="px-4 py-2 text-xs font-semibold text-[#55382B] hover:text-[#2C1810] flex items-center gap-1"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back to Delivery</span>
                    </button>
                    <button
                      onClick={() => setStep(4)}
                      className="px-6 py-2.5 bg-[#5B2113] hover:bg-[#43160B] text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-xs"
                    >
                      <span>Review Final Order</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 4: FINAL REVIEW & PLACE ORDER */}
              {step === 4 && (
                <div className="space-y-4 animate-in fade-in">
                  <h3 className="font-display text-lg font-bold text-[#2C1810]">
                    4. Final Order Summary & Confirmation
                  </h3>

                  {orderError && (
                    <div className="p-3.5 bg-[#8C3A24]/10 border border-[#8C3A24]/30 rounded-xl text-xs text-[#8C3A24] flex items-start gap-2 animate-in fade-in">
                      <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                      <div>
                        <p className="font-bold">Unable to Place Order</p>
                        <p className="text-[11px] text-[#8C3A24]/90 mt-0.5">{orderError}</p>
                      </div>
                    </div>
                  )}

                  {/* Summary Cards */}
                  <div className="space-y-3 text-xs">
                    <div className="p-3.5 rounded-xl bg-[#F5EDE4] border border-[#DFCBB9] flex justify-between items-start">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-[#8C6D58] block">Delivering To:</span>
                        <p className="font-bold text-[#2C1810]">{address.fullName} ({address.phone})</p>
                        <p className="text-[#55382B]">{address.street}, {address.city}, {address.state} - <strong>{address.pincode}</strong></p>
                        {deliveryEstimate?.formatted_window && (
                          <p className="text-[#2E6F40] font-semibold text-[11px] mt-1">
                            Estimated Window: {deliveryEstimate.formatted_window}
                          </p>
                        )}
                      </div>
                      <button onClick={() => setStep(1)} className="text-[#8C3A24] font-semibold underline text-[11px]">
                        Edit
                      </button>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#F5EDE4] border border-[#DFCBB9] flex justify-between items-start">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-[#8C6D58] block">Payment Mode:</span>
                        <p className="font-bold text-[#2C1810] uppercase">{paymentMethod === 'cod' ? 'Cash on Delivery (COD)' : paymentMethod}</p>
                      </div>
                      <button onClick={() => setStep(3)} className="text-[#8C3A24] font-semibold underline text-[11px]">
                        Edit
                      </button>
                    </div>
                  </div>

                  <div className="pt-4 flex justify-between">
                    <button
                      onClick={() => setStep(3)}
                      disabled={isProcessing}
                      className="px-4 py-2 text-xs font-semibold text-[#55382B] hover:text-[#2C1810] flex items-center gap-1 disabled:opacity-50"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back to Payment</span>
                    </button>

                    {!isStoreOpen ? (
                      <button
                        id="place-order-final-btn"
                        disabled
                        className="px-8 py-3 bg-[#EFE4D6] text-[#8C6D58] border border-[#DFCBB9] text-xs font-bold rounded-xl flex items-center gap-2 cursor-not-allowed shadow-none"
                      >
                        <Store className="w-4 h-4 text-[#8C6D58]" />
                        <span>Orders Temporarily Paused</span>
                      </button>
                    ) : hasUnavailableItems ? (
                      <button
                        id="place-order-final-btn"
                        disabled
                        className="px-8 py-3 bg-[#EFE4D6] text-[#8C6D58] border border-[#DFCBB9] text-xs font-bold rounded-xl flex items-center gap-2 cursor-not-allowed shadow-none"
                      >
                        <Ban className="w-4 h-4 text-[#8C6D58]" />
                        <span>Remove Unavailable Items to Order</span>
                      </button>
                    ) : (
                      <button
                        id="place-order-final-btn"
                        disabled={isProcessing}
                        onClick={handlePlaceOrder}
                        className="px-8 py-3 bg-[#5B2113] hover:bg-[#43160B] text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow-spice-md transition-all active:scale-95 disabled:opacity-75 cursor-pointer"
                      >
                        {isProcessing ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>Verifying & Securing Order...</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-4 h-4" />
                            <span>Place Order • ₹{grandTotal}</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              )}

            </div>

            {/* Right Side: Order Summary Panel (5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              <div className="p-5 rounded-2xl bg-[#F5EDE4] border border-[#DFCBB9] space-y-4">
                <h4 className="font-display text-base font-bold text-[#2C1810] pb-2 border-b border-[#DFCBB9]">
                  Order Summary ({items.reduce((s, i) => s + i.quantity, 0)} Items)
                </h4>

                {/* Items List */}
                <div className="max-h-56 overflow-y-auto space-y-2.5 divide-y divide-[#EFE4D6] pr-1">
                  {items.map((item) => {
                    const isUnavailable = item.selectedVariant.inStock === false;
                    return (
                      <div key={item.id} className={`pt-2 flex items-center justify-between text-xs ${isUnavailable ? 'opacity-80' : ''}`}>
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={item.product.images.main}
                            alt={item.product.name}
                            className="w-10 h-10 rounded-lg object-cover border border-[#DFCBB9] shrink-0"
                          />
                          <div className="truncate">
                            <p className="font-bold text-[#2C1810] truncate">{item.product.name}</p>
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] text-[#8C6D58]">{item.selectedVariant.weight} × {item.quantity}</span>
                              {isUnavailable && (
                                <span className="text-[9px] font-bold text-amber-900 bg-amber-100 px-1.5 py-0.2 rounded border border-amber-300">
                                  Unavailable
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <span className="font-bold text-[#2C1810] ml-2 shrink-0">
                          ₹{item.selectedVariant.price * item.quantity}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Calculation breakdown */}
                <div className="pt-3 border-t border-[#DFCBB9] space-y-1.5 text-xs text-[#55382B]">
                  <div className="flex justify-between">
                    <span>Items Subtotal</span>
                    <span className="font-semibold text-[#2C1810]">₹{subtotal}</span>
                  </div>

                  {discount > 0 && (
                    <div className="flex justify-between text-[#2E6F40]">
                      <span>Discount ({discountCode || 'Applied'})</span>
                      <span>-₹{discount}</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span>Shipping Charge</span>
                    <span>
                      {deliveryCharge === 0 ? <strong className="text-[#2E6F40]">FREE</strong> : `₹${deliveryCharge}`}
                    </span>
                  </div>

                  <div className="flex justify-between text-base font-bold text-[#2C1810] pt-2 border-t border-[#DFCBB9]">
                    <span>Total Pay</span>
                    <span>₹{grandTotal}</span>
                  </div>
                </div>

                {/* Trust Guarantee Stamps */}
                <div className="pt-3 border-t border-[#DFCBB9] space-y-1.5 text-[11px] text-[#8C6D58]">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#2E6F40]" />
                    <span>Stone-ground within 14 days of dispatch</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#2E6F40]" />
                    <span>100% money back freshness guarantee</span>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
