import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  Package,
  MapPin,
  Clock,
  CheckCircle2,
  Truck,
  RotateCcw,
  XCircle,
  Plus,
  Trash2,
  Edit2,
  FileText,
  Phone,
  Mail,
  ShieldCheck,
  Calendar,
  CreditCard,
  Tag,
  ArrowRight,
  ExternalLink,
  Sparkles,
  ChevronRight,
  LogOut,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { CustomerProfile, CustomerSavedAddress, CustomerOrderRecord } from '../../types';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import {
  getCustomerProfile,
  ensureCustomerProfile,
  updateCustomerProfile,
  saveCustomerAddress,
  deleteCustomerAddress,
  setDefaultCustomerAddress,
  getCustomerOrders,
  linkVerifiedGuestOrders,
  customerSignOut
} from '../../lib/customerAuth';
import { formatDisplayOrderId } from '../../lib/adminOrders';
import { CustomerOrderInvoiceModal } from './CustomerOrderInvoiceModal';
import { PublicStoreSettings } from '../../lib/storeSettings';

interface CustomerAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile?: CustomerProfile | null;
  customerProfile?: CustomerProfile | null;
  onProfileUpdated: (updated: CustomerProfile) => void;
  onSignOut: () => void;
  initialTab?: 'orders' | 'addresses' | 'profile';
  storeSettings?: PublicStoreSettings;
}

export const CustomerAccountModal: React.FC<CustomerAccountModalProps> = ({
  isOpen,
  onClose,
  profile: propProfile,
  customerProfile: propCustomerProfile,
  onProfileUpdated,
  onSignOut,
  initialTab = 'orders',
  storeSettings,
}) => {
  const profile = propProfile || propCustomerProfile;
  const [activeTab, setActiveTab] = useState<'orders' | 'addresses' | 'profile'>(initialTab);
  
  // Orders State
  const [orders, setOrders] = useState<CustomerOrderRecord[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<CustomerOrderRecord | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<CustomerOrderRecord | null>(null);

  // Profile Form State
  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Address Form State
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [addressForm, setAddressForm] = useState<Omit<CustomerSavedAddress, 'id'>>({
    label: 'Home',
    fullName: profile?.fullName || '',
    phone: profile?.phone || '',
    street: '',
    apartment: '',
    city: '',
    state: '',
    pincode: '',
    landmark: '',
    isDefault: (profile?.savedAddresses?.length || 0) === 0,
  });
  const [isSavingAddress, setIsSavingAddress] = useState(false);
  const [addressError, setAddressError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (initialTab) {
        setActiveTab(initialTab);
      }
      loadOrders();
      if (profile?.fullName) setFullName(profile.fullName);
      if (profile?.phone) setPhone(profile.phone);
    }
  }, [isOpen, initialTab, profile?.id, profile?.fullName, profile?.phone]);

  // Live order refresh listener: updates order list immediately when an order is created or updated
  useEffect(() => {
    const handleOrdersUpdated = () => {
      loadOrders();
    };

    window.addEventListener('customer_orders_updated', handleOrdersUpdated);
    return () => {
      window.removeEventListener('customer_orders_updated', handleOrdersUpdated);
    };
  }, []);

  const loadOrders = async () => {
    setIsLoadingOrders(true);
    setOrdersError(null);
    try {
      // 1. Authoritatively determine current authenticated user ID & email from Supabase Auth
      let authUserId = profile?.id;
      let userEmail = profile?.email;
      if (isSupabaseConfigured) {
        try {
          const { data: { user }, error: authUserErr } = await supabase.auth.getUser();
          if (authUserErr) {
            console.warn('Supabase auth.getUser() notice:', authUserErr.message);
          }
          if (user?.id) {
            authUserId = user.id;
            if (user.email) userEmail = user.email;
            // Ensure customer profile row exists in customer_profiles table
            await ensureCustomerProfile(user).catch(() => null);
            // Link any historical guest orders placed using this email
            await linkVerifiedGuestOrders(userEmail, authUserId).catch(() => null);
          }
        } catch {
          // offline/network fallback
        }
      }

      if (!authUserId && !userEmail) {
        setIsLoadingOrders(false);
        return;
      }

      // 2. Query authoritative customer orders for this user ID & email
      const res = await getCustomerOrders(authUserId, userEmail);
      if (res.error) {
        setOrdersError(res.error);
        setOrders(res.orders || []);
      } else {
        setOrders(res.orders);
        setOrdersError(null);
      }
    } catch (err: any) {
      console.warn('Notice in loadOrders:', err?.message || err);
      const fallbackOrders = getCustomerOrders(profile?.id, profile?.email);
      if (fallbackOrders instanceof Promise) {
        fallbackOrders.then(r => setOrders(r.orders || [])).catch(() => setOrders([]));
      }
      setOrdersError(null);
    } finally {
      setIsLoadingOrders(false);
    }
  };

  const handleTabClick = (tab: 'orders' | 'addresses' | 'profile') => {
    setActiveTab(tab);
    if (tab === 'orders') {
      setSelectedOrder(null);
      loadOrders();
    }
  };

  if (!isOpen || !profile) return null;

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '—';
    try {
      return new Date(dateStr).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    if (!fullName.trim()) {
      setProfileMsg({ type: 'error', text: 'Full name is required' });
      return;
    }

    setIsSavingProfile(true);
    const res = await updateCustomerProfile(profile.id, {
      fullName: fullName.trim(),
      phone: phone.trim() || undefined,
    });
    setIsSavingProfile(false);

    if (res.error || !res.profile) {
      setProfileMsg({ type: 'error', text: res.error || 'Failed to update profile' });
    } else {
      setProfileMsg({ type: 'success', text: 'Profile updated successfully!' });
      onProfileUpdated(res.profile);
      setTimeout(() => setProfileMsg(null), 3000);
    }
  };

  const handleOpenAddAddress = () => {
    setEditingAddressId(null);
    setAddressForm({
      label: 'Home',
      fullName: profile.fullName || '',
      phone: profile.phone || '',
      street: '',
      apartment: '',
      city: '',
      state: '',
      pincode: '',
      landmark: '',
      isDefault: (profile.savedAddresses?.length || 0) === 0,
    });
    setAddressError(null);
    setIsAddingAddress(true);
  };

  const handleOpenEditAddress = (addr: CustomerSavedAddress) => {
    setEditingAddressId(addr.id);
    setAddressForm({
      label: addr.label,
      fullName: addr.fullName,
      phone: addr.phone,
      street: addr.street,
      apartment: addr.apartment || '',
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode,
      landmark: addr.landmark || '',
      isDefault: addr.isDefault,
    });
    setAddressError(null);
    setIsAddingAddress(true);
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddressError(null);

    if (!addressForm.fullName.trim() || !addressForm.phone.trim() || !addressForm.street.trim() || !addressForm.city.trim() || !addressForm.pincode.trim()) {
      setAddressError('Please fill in all mandatory fields (Name, Phone, Street, City, Pincode).');
      return;
    }

    setIsSavingAddress(true);
    const res = await saveCustomerAddress(profile.id, {
      ...addressForm,
      id: editingAddressId || undefined,
    });
    setIsSavingAddress(false);

    if (res.error || !res.profile) {
      setAddressError(res.error || 'Failed to save address');
    } else {
      onProfileUpdated(res.profile);
      setIsAddingAddress(false);
      setEditingAddressId(null);
    }
  };

  const handleDeleteAddress = async (addrId: string) => {
    if (!confirm('Are you sure you want to remove this address?')) return;
    const res = await deleteCustomerAddress(profile.id, addrId);
    if (res.profile) {
      onProfileUpdated(res.profile);
    }
  };

  const handleSetDefaultAddress = async (addrId: string) => {
    const res = await setDefaultCustomerAddress(profile.id, addrId);
    if (res.profile) {
      onProfileUpdated(res.profile);
    }
  };

  const handleSignOutClick = async () => {
    await customerSignOut();
    onSignOut();
    onClose();
  };

  // Helper for status badge colors
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'delivered':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800"><CheckCircle2 className="w-3.5 h-3.5" /> Delivered</span>;
      case 'shipped':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800"><Truck className="w-3.5 h-3.5" /> Shipped</span>;
      case 'processing':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800"><Clock className="w-3.5 h-3.5" /> Processing</span>;
      case 'confirmed':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-800"><Sparkles className="w-3.5 h-3.5" /> Confirmed</span>;
      case 'cancelled':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800"><XCircle className="w-3.5 h-3.5" /> Cancelled</span>;
      case 'refunded':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-stone-100 text-stone-700"><RotateCcw className="w-3.5 h-3.5" /> Refunded</span>;
      default:
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-stone-100 text-stone-700 capitalize">{status}</span>;
    }
  };

  // Milestone Stepper for Order Details
  const renderOrderTracker = (status: string) => {
    const isSpecial = status === 'cancelled' || status === 'refunded';

    if (isSpecial) {
      return (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-800 text-xs">
          <XCircle className="w-5 h-5 shrink-0 text-red-600" />
          <div>
            <p className="font-bold capitalize">Order {status}</p>
            <p className="text-red-700 text-[11px] mt-0.5">
              This order was {status}. For questions or assistance, please contact support.
            </p>
          </div>
        </div>
      );
    }

    const steps = [
      { key: 'confirmed', label: 'Confirmed', desc: 'Order placed & verified' },
      { key: 'processing', label: 'Processing', desc: 'Small-batch spice blending' },
      { key: 'shipped', label: 'Shipped', desc: 'Dispatched with carrier' },
      { key: 'delivered', label: 'Delivered', desc: 'Arrived at your doorstep' },
    ];

    const stepOrder = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];
    const currentIdx = stepOrder.indexOf(status);

    return (
      <div className="py-2">
        <div className="relative flex items-center justify-between">
          <div className="absolute left-4 right-4 top-1/2 -translate-y-1/2 h-1 bg-stone-200 -z-0" />
          <div
            className="absolute left-4 top-1/2 -translate-y-1/2 h-1 bg-[#8C3A24] -z-0 transition-all duration-500"
            style={{
              width: `${Math.min(100, Math.max(0, ((Math.max(1, currentIdx) - 1) / (steps.length - 1)) * 100))}%`,
            }}
          />

          {steps.map((step, idx) => {
            const isCompleted = currentIdx >= idx + 1;
            const isCurrent = currentIdx === idx + 1 || (status === 'pending' && idx === 0);

            return (
              <div key={step.key} className="relative z-10 flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all shadow-xs ${
                    isCompleted
                      ? 'bg-[#8C3A24] text-white ring-4 ring-[#8C3A24]/20'
                      : isCurrent
                      ? 'bg-white border-2 border-[#8C3A24] text-[#8C3A24] ring-4 ring-[#8C3A24]/15'
                      : 'bg-white border-2 border-stone-300 text-stone-400'
                  }`}
                >
                  {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                </div>
                <span
                  className={`text-[11px] font-bold mt-1.5 whitespace-nowrap ${
                    isCompleted || isCurrent ? 'text-stone-900' : 'text-stone-400'
                  }`}
                >
                  {step.label}
                </span>
                <span className="text-[9px] text-stone-500 hidden sm:block text-center max-w-[80px]">
                  {step.desc}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
        <div className="bg-white rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl border border-[#DFCBB9]/70 flex flex-col max-h-[90vh]">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-[#5B2113] via-[#702E1B] to-[#8C3A24] px-6 py-5 text-white flex items-start justify-between relative shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center font-serif text-xl font-bold text-amber-200 shadow-inner">
                {profile.fullName ? profile.fullName.charAt(0).toUpperCase() : 'P'}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-serif text-xl sm:text-2xl font-bold text-white">
                    {profile.fullName || 'Valued Patron'}
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-white/20 text-amber-200 text-[10px] font-bold uppercase tracking-wider">
                    Zaika Patron
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-stone-200 mt-1">
                  <span className="inline-flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-stone-300" />
                    {profile.email}
                  </span>
                  {profile.phone && (
                    <span className="inline-flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-stone-300" />
                      {profile.phone}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-stone-300" />
                    Member since {formatDate(profile.createdAt)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleSignOutClick}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                title="Sign Out"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
              <button
                onClick={onClose}
                className="p-1.5 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Navigation Tab Bar */}
          <div className="flex items-center border-b border-stone-200 px-6 bg-[#FAF7F2] shrink-0">
            <button
              onClick={() => handleTabClick('orders')}
              className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition-colors cursor-pointer ${
                activeTab === 'orders'
                  ? 'border-[#8C3A24] text-[#8C3A24]'
                  : 'border-transparent text-stone-500 hover:text-stone-900'
              }`}
            >
              <Package className="w-4 h-4" />
              My Orders ({orders.length})
            </button>

            <button
              onClick={() => handleTabClick('addresses')}
              className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition-colors cursor-pointer ${
                activeTab === 'addresses'
                  ? 'border-[#8C3A24] text-[#8C3A24]'
                  : 'border-transparent text-stone-500 hover:text-stone-900'
              }`}
            >
              <MapPin className="w-4 h-4" />
              Saved Addresses ({profile.savedAddresses.length})
            </button>

            <button
              onClick={() => handleTabClick('profile')}
              className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition-colors cursor-pointer ${
                activeTab === 'profile'
                  ? 'border-[#8C3A24] text-[#8C3A24]'
                  : 'border-transparent text-stone-500 hover:text-stone-900'
              }`}
            >
              <User className="w-4 h-4" />
              Profile Details
            </button>
          </div>

          {/* Tab Content Container (Scrollable) */}
          <div className="flex-1 overflow-y-auto p-6 bg-stone-50/50">
            {/* ========================================================================= */}
            {/* 1. ORDERS TAB */}
            {/* ========================================================================= */}
            {activeTab === 'orders' && (
              <div className="space-y-4">
                {selectedOrder ? (
                  /* Single Order Detail & Tracker View */
                  <div className="bg-white rounded-xl border border-stone-200 p-6 space-y-6 shadow-xs animate-in fade-in duration-150">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
                      <div>
                        <button
                          onClick={() => setSelectedOrder(null)}
                          className="text-xs font-semibold text-[#8C3A24] hover:underline mb-1 inline-flex items-center gap-1 cursor-pointer"
                        >
                          ← Back to All Orders
                        </button>
                        <div className="flex items-center gap-2">
                          <h3 className="font-serif font-bold text-lg text-stone-900">
                            Order #{formatDisplayOrderId(selectedOrder.id)}
                          </h3>
                          {getStatusBadge(selectedOrder.orderStatus)}
                        </div>
                        <p className="text-xs text-stone-500">
                          Placed on {formatDate(selectedOrder.createdAt)} • Payment: {selectedOrder.paymentMethod.toUpperCase()} ({selectedOrder.paymentStatus})
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setInvoiceOrder(selectedOrder)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5 text-stone-600" />
                          View Receipt
                        </button>
                      </div>
                    </div>

                    {/* Visual Fulfillment Tracker */}
                    <div className="bg-[#FAF7F2] p-5 rounded-xl border border-[#DFCBB9]/50">
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-xs font-bold text-[#5B2113] uppercase tracking-wider">
                          Fulfillment Progression
                        </span>
                        {selectedOrder.estimatedDeliveryFrom && selectedOrder.estimatedDeliveryTo && (
                          <span className="text-xs font-semibold text-[#8C3A24]">
                            Est. Delivery: {formatDate(selectedOrder.estimatedDeliveryFrom)} – {formatDate(selectedOrder.estimatedDeliveryTo)}
                          </span>
                        )}
                      </div>
                      {renderOrderTracker(selectedOrder.orderStatus)}
                    </div>

                    {/* Delivery & Shipping Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="p-4 bg-stone-50 rounded-xl border border-stone-200">
                        <h4 className="font-bold text-stone-800 mb-2 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#8C3A24]" />
                          Shipping Destination
                        </h4>
                        <p className="font-semibold text-stone-900">{selectedOrder.customerName}</p>
                        <p className="text-stone-600">{selectedOrder.customerPhone}</p>
                        <p className="text-stone-600 mt-1">
                          {selectedOrder.shippingAddress.street}
                          {selectedOrder.shippingAddress.apartment ? `, ${selectedOrder.shippingAddress.apartment}` : ''}
                        </p>
                        <p className="text-stone-600">
                          {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} - {selectedOrder.deliveryPincode || selectedOrder.shippingAddress.pincode}
                        </p>
                      </div>

                      <div className="p-4 bg-stone-50 rounded-xl border border-stone-200">
                        <h4 className="font-bold text-stone-800 mb-2 flex items-center gap-1.5">
                          <CreditCard className="w-3.5 h-3.5 text-[#8C3A24]" />
                          Payment & Summary
                        </h4>
                        <div className="space-y-1.5 text-stone-600">
                          <div className="flex justify-between">
                            <span>Subtotal:</span>
                            <span className="font-medium text-stone-900">₹{selectedOrder.subtotal.toLocaleString('en-IN')}</span>
                          </div>
                          {selectedOrder.discountAmount > 0 && (
                            <div className="flex justify-between text-emerald-700">
                              <span>Discount {selectedOrder.couponCode ? `(${selectedOrder.couponCode})` : ''}:</span>
                              <span>-₹{selectedOrder.discountAmount.toLocaleString('en-IN')}</span>
                            </div>
                          )}
                          <div className="flex justify-between">
                            <span>Shipping Fee:</span>
                            <span className="font-medium text-stone-900">
                              {selectedOrder.shippingFee === 0 ? 'FREE' : `₹${selectedOrder.shippingFee.toLocaleString('en-IN')}`}
                            </span>
                          </div>
                          <div className="border-t border-stone-200 pt-1.5 flex justify-between font-bold text-stone-900 text-sm">
                            <span>Grand Total:</span>
                            <span className="text-[#8C3A24]">₹{selectedOrder.totalAmount.toLocaleString('en-IN')}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Purchased Items List */}
                    <div>
                      <h4 className="font-serif font-bold text-sm text-stone-900 mb-3">
                        Items in this Order ({selectedOrder.items.length})
                      </h4>
                      <div className="divide-y divide-stone-100 border border-stone-200 rounded-xl overflow-hidden bg-white">
                        {selectedOrder.items.map((item, idx) => (
                          <div key={idx} className="p-3.5 flex items-center justify-between gap-3 hover:bg-stone-50/50">
                            <div className="flex items-center gap-3">
                              {item.productImageUrl ? (
                                <img
                                  src={item.productImageUrl}
                                  alt={item.productName}
                                  referrerPolicy="no-referrer"
                                  className="w-12 h-12 rounded-lg object-cover border border-stone-200"
                                />
                              ) : (
                                <div className="w-12 h-12 rounded-lg bg-[#FAF7F2] border border-[#DFCBB9] flex items-center justify-center text-[#8C3A24]">
                                  <Package className="w-5 h-5" />
                                </div>
                              )}
                              <div>
                                <p className="font-bold text-xs text-stone-900">{item.productName}</p>
                                <p className="text-[11px] text-stone-500">
                                  Weight: <span className="font-medium">{item.variantWeight}</span> • Qty: <span className="font-medium">{item.quantity}</span>
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-xs text-stone-900">
                                ₹{item.totalPrice.toLocaleString('en-IN')}
                              </p>
                              <p className="text-[10px] text-stone-400">
                                (₹{item.unitPrice} each)
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Orders List View */
                  <div className="space-y-4">
                    {/* Order History Header with Refresh Button */}
                    <div className="flex items-center justify-between gap-3 pb-1 border-b border-stone-200">
                      <div>
                        <h3 className="font-serif font-bold text-base text-stone-900">
                          My Orders
                        </h3>
                        <p className="text-xs text-stone-500">
                          {orders.length} {orders.length === 1 ? 'order' : 'orders'} placed with this account
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => loadOrders()}
                        disabled={isLoadingOrders}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-stone-100 border border-stone-200 text-stone-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-50 shadow-xs"
                        title="Refresh order history"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 text-[#8C3A24] ${isLoadingOrders ? 'animate-spin' : ''}`} />
                        <span>{isLoadingOrders ? 'Refreshing...' : 'Refresh'}</span>
                      </button>
                    </div>

                    {/* Order Error Notification */}
                    {ordersError && (
                      <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 flex items-center justify-between gap-3 shadow-xs">
                        <div className="flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                          <span>Unable to load orders: {ordersError}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => loadOrders()}
                          className="px-2.5 py-1 bg-red-700 hover:bg-red-800 text-white font-semibold rounded-lg shrink-0 transition-colors cursor-pointer"
                        >
                          Try Again
                        </button>
                      </div>
                    )}

                    {isLoadingOrders ? (
                      <div className="py-12 text-center text-stone-500 space-y-2">
                        <div className="w-6 h-6 border-2 border-[#8C3A24]/30 border-t-[#8C3A24] rounded-full animate-spin mx-auto" />
                        <p className="text-xs">Loading your order history...</p>
                      </div>
                    ) : orders.length === 0 && !ordersError ? (
                      <div className="py-12 text-center bg-white rounded-xl border border-stone-200 p-8 space-y-3">
                        <div className="w-12 h-12 rounded-full bg-[#FAF7F2] border border-[#DFCBB9] flex items-center justify-center text-[#8C3A24] mx-auto">
                          <Package className="w-6 h-6" />
                        </div>
                        <h3 className="font-serif font-bold text-base text-stone-900">
                          No Orders Yet
                        </h3>
                        <p className="text-xs text-stone-500 max-w-sm mx-auto">
                          You haven't placed any spice orders with this account yet. Browse our curated heritage collection to place your first order!
                        </p>
                        <button
                          onClick={onClose}
                          className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 bg-[#8C3A24] hover:bg-[#702E1B] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                        >
                          Explore Spices
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {orders.map((ord) => (
                          <div
                            key={ord.id}
                            className="bg-white rounded-xl border border-stone-200 p-4 sm:p-5 shadow-xs hover:border-[#DFCBB9] transition-all space-y-3"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-bold text-stone-900">
                                  #{formatDisplayOrderId(ord.id)}
                                </span>
                                {getStatusBadge(ord.orderStatus)}
                              </div>
                              <div className="text-xs text-stone-500">
                                {formatDate(ord.createdAt)}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                              <div>
                                <p className="font-semibold text-stone-800">
                                  {ord.items.length} item{ord.items.length > 1 ? 's' : ''}:{' '}
                                  <span className="text-stone-500 font-normal">
                                    {ord.items.map((i) => i.productName).join(', ')}
                                  </span>
                                </p>
                                <p className="text-stone-500 text-[11px] mt-0.5">
                                  Ship to: {ord.customerName} ({ord.deliveryPincode || ord.shippingAddress.pincode})
                                </p>
                              </div>

                              <div className="text-right">
                                <p className="font-bold text-sm text-[#8C3A24]">
                                  ₹{ord.totalAmount.toLocaleString('en-IN')}
                                </p>
                                <p className="text-[10px] text-stone-400 uppercase">
                                  {ord.paymentMethod} • {ord.paymentStatus}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-1">
                              <button
                                onClick={() => setInvoiceOrder(ord)}
                                className="px-3 py-1.5 text-xs font-semibold text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
                              >
                                Receipt
                              </button>
                              <button
                                onClick={() => setSelectedOrder(ord)}
                                className="inline-flex items-center gap-1 px-3.5 py-1.5 bg-[#8C3A24] hover:bg-[#702E1B] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                              >
                                <span>Track Order</span>
                                <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ========================================================================= */}
            {/* 2. SAVED ADDRESSES TAB */}
            {/* ========================================================================= */}
            {activeTab === 'addresses' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-serif font-bold text-base text-stone-900">
                      Shipping Address Book
                    </h3>
                    <p className="text-xs text-stone-500">
                      Save multiple delivery addresses for quick and effortless checkout.
                    </p>
                  </div>

                  {!isAddingAddress && (
                    <button
                      onClick={handleOpenAddAddress}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#8C3A24] hover:bg-[#702E1B] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shadow-xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Address
                    </button>
                  )}
                </div>

                {/* Add / Edit Address Form Modal */}
                {isAddingAddress ? (
                  <form
                    onSubmit={handleSaveAddress}
                    className="bg-white rounded-xl border border-[#DFCBB9] p-5 shadow-xs space-y-4 animate-in fade-in duration-150"
                  >
                    <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                      <h4 className="font-serif font-bold text-sm text-stone-900">
                        {editingAddressId ? 'Edit Address' : 'Add New Shipping Address'}
                      </h4>
                      <button
                        type="button"
                        onClick={() => setIsAddingAddress(false)}
                        className="text-stone-400 hover:text-stone-600 p-1"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {addressError && (
                      <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{addressError}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="block font-semibold text-stone-700 mb-1">
                          Address Label (e.g. Home, Work)
                        </label>
                        <input
                          type="text"
                          required
                          value={addressForm.label}
                          onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })}
                          className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-xs"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-stone-700 mb-1">
                          Full Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={addressForm.fullName}
                          onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })}
                          className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-xs"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-stone-700 mb-1">
                          Phone Number <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="tel"
                          required
                          value={addressForm.phone}
                          onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                          className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-xs"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-stone-700 mb-1">
                          Pincode <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={6}
                          value={addressForm.pincode}
                          onChange={(e) => setAddressForm({ ...addressForm, pincode: e.target.value })}
                          className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-xs"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block font-semibold text-stone-700 mb-1">
                          Street Address / House No. / Building <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={addressForm.street}
                          onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                          className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-xs"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-stone-700 mb-1">
                          Apartment / Suite / Floor (Optional)
                        </label>
                        <input
                          type="text"
                          value={addressForm.apartment}
                          onChange={(e) => setAddressForm({ ...addressForm, apartment: e.target.value })}
                          className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-xs"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-stone-700 mb-1">
                          Landmark (Optional)
                        </label>
                        <input
                          type="text"
                          value={addressForm.landmark}
                          onChange={(e) => setAddressForm({ ...addressForm, landmark: e.target.value })}
                          className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-xs"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-stone-700 mb-1">
                          City <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={addressForm.city}
                          onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                          className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-xs"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-stone-700 mb-1">
                          State <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={addressForm.state}
                          onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                          className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-xs"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                      <input
                        type="checkbox"
                        id="isDefaultAddr"
                        checked={addressForm.isDefault}
                        onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                        className="rounded text-[#8C3A24] focus:ring-[#8C3A24]"
                      />
                      <label htmlFor="isDefaultAddr" className="text-xs text-stone-700 font-medium cursor-pointer">
                        Set as primary default delivery address
                      </label>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
                      <button
                        type="button"
                        onClick={() => setIsAddingAddress(false)}
                        className="px-3.5 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSavingAddress}
                        className="px-4 py-2 bg-[#8C3A24] hover:bg-[#702E1B] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {isSavingAddress ? 'Saving...' : 'Save Address'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {profile.savedAddresses.length === 0 ? (
                      <div className="sm:col-span-2 py-8 text-center bg-white rounded-xl border border-stone-200 p-6">
                        <MapPin className="w-8 h-8 text-stone-300 mx-auto mb-2" />
                        <p className="text-xs font-bold text-stone-700">No Saved Addresses</p>
                        <p className="text-[11px] text-stone-500 mt-0.5">
                          Add your home or office address to enable 1-click checkout.
                        </p>
                      </div>
                    ) : (
                      profile.savedAddresses.map((addr) => (
                        <div
                          key={addr.id}
                          className={`bg-white rounded-xl p-4 border transition-all relative flex flex-col justify-between ${
                            addr.isDefault
                              ? 'border-[#8C3A24] ring-1 ring-[#8C3A24]/30 shadow-xs'
                              : 'border-stone-200 hover:border-stone-300'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <span className="px-2 py-0.5 bg-stone-100 text-stone-800 text-[10px] font-bold rounded uppercase">
                                {addr.label}
                              </span>
                              {addr.isDefault && (
                                <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded flex items-center gap-1">
                                  <CheckCircle2 className="w-3 h-3" /> Default
                                </span>
                              )}
                            </div>

                            <p className="font-bold text-xs text-stone-900">{addr.fullName}</p>
                            <p className="text-xs text-stone-600">{addr.phone}</p>
                            <p className="text-xs text-stone-600 mt-1">
                              {addr.street}
                              {addr.apartment ? `, ${addr.apartment}` : ''}
                            </p>
                            <p className="text-xs text-stone-600">
                              {addr.city}, {addr.state} - {addr.pincode}
                            </p>
                            {addr.landmark && (
                              <p className="text-[11px] text-stone-400 mt-0.5">
                                Landmark: {addr.landmark}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center justify-between pt-3 mt-3 border-t border-stone-100 text-xs">
                            <div>
                              {!addr.isDefault && (
                                <button
                                  type="button"
                                  onClick={() => handleSetDefaultAddress(addr.id)}
                                  className="text-[11px] font-semibold text-[#8C3A24] hover:underline cursor-pointer"
                                >
                                  Set as Default
                                </button>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleOpenEditAddress(addr)}
                                className="p-1.5 text-stone-500 hover:text-stone-800 hover:bg-stone-100 rounded-md transition-colors"
                                title="Edit"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteAddress(addr.id)}
                                className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                                title="Delete"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ========================================================================= */}
            {/* 3. PROFILE DETAILS TAB */}
            {/* ========================================================================= */}
            {activeTab === 'profile' && (
              <div className="bg-white rounded-xl border border-stone-200 p-6 space-y-6 max-w-xl">
                <div>
                  <h3 className="font-serif font-bold text-base text-stone-900">
                    Patron Account Settings
                  </h3>
                  <p className="text-xs text-stone-500">
                    Manage your personal details and contact information.
                  </p>
                </div>

                {profileMsg && (
                  <div
                    className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                      profileMsg.type === 'success'
                        ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                        : 'bg-red-50 border border-red-200 text-red-700'
                    }`}
                  >
                    {profileMsg.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0" />
                    )}
                    <span>{profileMsg.text}</span>
                  </div>
                )}

                <form onSubmit={handleProfileSubmit} className="space-y-4 text-xs">
                  <div>
                    <label className="block font-semibold text-stone-700 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-xs text-stone-900"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-stone-700 mb-1">
                      Email Address (Verified)
                    </label>
                    <input
                      type="email"
                      disabled
                      value={profile.email}
                      className="w-full px-3 py-2 bg-stone-100 border border-stone-200 rounded-lg text-xs text-stone-500 cursor-not-allowed"
                    />
                    <span className="text-[10px] text-stone-400 mt-1 block">
                      Email is bound to your Supabase security identity.
                    </span>
                  </div>

                  <div>
                    <label className="block font-semibold text-stone-700 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      placeholder="e.g. 9876543210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-xs text-stone-900"
                    />
                  </div>

                  <div className="pt-2 flex items-center justify-between">
                    <button
                      type="submit"
                      disabled={isSavingProfile}
                      className="px-4 py-2 bg-[#8C3A24] hover:bg-[#702E1B] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {isSavingProfile ? 'Saving Changes...' : 'Save Profile Changes'}
                    </button>

                    <button
                      type="button"
                      onClick={handleSignOutClick}
                      className="px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Invoice Modal */}
      {invoiceOrder && (
        <CustomerOrderInvoiceModal
          isOpen={Boolean(invoiceOrder)}
          onClose={() => setInvoiceOrder(null)}
          order={invoiceOrder}
          storeSettings={storeSettings}
        />
      )}
    </>
  );
};
