import React, { useState, useEffect } from 'react';
import { 
  X, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  IndianRupee, 
  ShoppingCart, 
  CreditCard, 
  Tag, 
  Package, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  ChevronRight, 
  Building, 
  Sparkles, 
  Award, 
  ShieldCheck, 
  Truck,
  ExternalLink,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { AdminCustomerSummary, AdminCustomerDetail, AdminOrderDetailRecord } from '../../types';
import { getAdminCustomerDetail } from '../../lib/adminCustomers';
import { formatDisplayOrderId } from '../../lib/adminOrders';
import { useAdminReadOnly } from './AdminReadOnlyContext';

interface AdminCustomerDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  customerSummary: AdminCustomerSummary | null;
  onViewOrder?: (orderId: string) => void;
}

export const AdminCustomerDetailModal: React.FC<AdminCustomerDetailModalProps> = ({
  isOpen,
  onClose,
  customerSummary,
  onViewOrder
}) => {
  const { isReadOnlyPreview, maskEmail, maskPhone, maskAddress } = useAdminReadOnly();
  const [detail, setDetail] = useState<AdminCustomerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !customerSummary) {
      setDetail(null);
      return;
    }

    let isMounted = true;
    setLoading(true);
    setError(null);

    getAdminCustomerDetail(customerSummary.id, customerSummary.email)
      .then((data) => {
        if (isMounted) {
          setDetail(data);
          setLoading(false);
          // Expand the most recent order by default if available
          if (data?.orderHistory && data.orderHistory.length > 0) {
            setExpandedOrderId(data.orderHistory[0].id);
          }
        }
      })
      .catch((err) => {
        if (isMounted) {
          console.error('Error loading customer detail:', err);
          setError(err?.message || 'Failed to load detailed customer profile.');
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, customerSummary]);

  if (!isOpen || !customerSummary) return null;

  const current = detail || customerSummary;

  const renderSegmentBadge = (segment: string) => {
    switch (segment) {
      case 'vip':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-300 font-semibold text-xs shadow-xs">
            <Award className="w-3.5 h-3.5 text-amber-600" />
            VIP Connoisseur
          </span>
        );
      case 'returning':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-300 font-semibold text-xs shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            Returning Patron
          </span>
        );
      case 'high_return':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-red-800 border border-red-300 font-semibold text-xs shadow-xs">
            <AlertCircle className="w-3.5 h-3.5 text-red-600" />
            High Return / Cancelled
          </span>
        );
      case 'inactive':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-100 text-stone-700 border border-stone-300 font-semibold text-xs shadow-xs">
            <Clock className="w-3.5 h-3.5 text-stone-500" />
            Inactive / At-Risk
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-300 font-semibold text-xs shadow-xs">
            <User className="w-3.5 h-3.5 text-blue-600" />
            First-Time Buyer
          </span>
        );
    }
  };

  const renderOrderStatusPill = (status: string) => {
    switch (status) {
      case 'delivered':
        return (
          <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            Delivered
          </span>
        );
      case 'shipped':
        return (
          <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-semibold flex items-center gap-1">
            <Truck className="w-3 h-3 text-blue-600" />
            Shipped
          </span>
        );
      case 'processing':
        return (
          <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-semibold flex items-center gap-1">
            <Clock className="w-3 h-3 text-amber-600" />
            Processing
          </span>
        );
      case 'confirmed':
        return (
          <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200 text-[11px] font-semibold flex items-center gap-1">
            <Clock className="w-3 h-3 text-purple-600" />
            Confirmed
          </span>
        );
      case 'cancelled':
      case 'refunded':
        return (
          <span className="px-2 py-0.5 rounded-md bg-red-50 text-red-700 border border-red-200 text-[11px] font-semibold flex items-center gap-1">
            <AlertCircle className="w-3 h-3 text-red-600" />
            {status === 'refunded' ? 'Refunded' : 'Cancelled'}
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 border border-stone-200 text-[11px] font-semibold">
            {status}
          </span>
        );
    }
  };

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

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
              <User className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-serif font-bold text-slate-900">
                  {customerSummary.name}
                </h2>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                  customerSummary.accountType === 'registered'
                    ? 'bg-purple-50 text-purple-700 border border-purple-200'
                    : 'bg-slate-100 text-slate-600 border border-slate-200'
                }`}>
                  {customerSummary.accountType === 'registered' ? 'Registered Patron' : 'Guest Shopper'}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-sans flex items-center gap-2 mt-0.5">
                <span>First ordered {formatDate(customerSummary.firstOrderDate)}</span>
                <span>•</span>
                <span>Latest order {formatDate(customerSummary.lastOrderDate)}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {renderSegmentBadge(customerSummary.segment)}
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="overflow-y-auto p-6 space-y-6 flex-1 bg-slate-50/50">
          {/* Quick Contact & Lifetime KPI Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Contact Details Card */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-2.5">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Patron Coordinates
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2 text-slate-700">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="font-mono text-[11px] truncate select-all">{maskEmail(customerSummary.email)}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="font-mono text-[11px] select-all">{maskPhone(customerSummary.phone)}</span>
                </div>
                <div className="flex items-start gap-2 text-slate-700">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span className="text-[11px] text-slate-600">
                    {customerSummary.cities.length > 0 
                      ? isReadOnlyPreview
                        ? `${customerSummary.cities.join(', ')} (PIN Protected)`
                        : `${customerSummary.cities.join(', ')} (${customerSummary.pincodes.join(', ')})`
                      : 'Address on next order'}
                  </span>
                </div>
              </div>
            </div>

            {/* Lifetime Financial Metrics */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-2">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Lifetime Value & Spend
              </h3>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <span className="text-[10px] text-slate-400 font-medium">Total Lifetime Spend</span>
                  <p className="text-lg font-bold text-amber-700">
                    ₹{customerSummary.lifetimeSpend.toLocaleString('en-IN')}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-medium">Average Order Value</span>
                  <p className="text-lg font-bold text-slate-900">
                    ₹{customerSummary.averageOrderValue.toLocaleString('en-IN')}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-medium">Total Orders</span>
                  <p className="text-sm font-semibold text-slate-700">
                    {customerSummary.totalOrders} order{customerSummary.totalOrders === 1 ? '' : 's'}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-medium">Delivered / Success</span>
                  <p className="text-sm font-semibold text-emerald-700">
                    {customerSummary.deliveredOrders} fulfilled
                  </p>
                </div>
              </div>
            </div>

            {/* Loyalty & Payment Preferences */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-2">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Preferences & Savings
              </h3>
              <div className="space-y-1.5 text-xs pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Preferred Payment:</span>
                  <span className="font-semibold text-slate-800 uppercase text-[11px] bg-slate-100 px-2 py-0.5 rounded-md">
                    {customerSummary.preferredPaymentMethod}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Coupons Redeemed:</span>
                  <span className="font-semibold text-amber-700 text-[11px]">
                    {customerSummary.couponsUsed.length > 0 ? customerSummary.couponsUsed.join(', ') : 'None'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Total Discount Saved:</span>
                  <span className="font-bold text-emerald-700 text-[11px]">
                    ₹{customerSummary.totalDiscountReceived.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Historical Shipping Address Book */}
          {detail?.shippingAddressHistory && detail.shippingAddressHistory.length > 0 && (
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5 uppercase tracking-wider">
                  <MapPin className="w-3.5 h-3.5 text-amber-600" />
                  Shipping Address Book ({detail.shippingAddressHistory.length})
                </h3>
                <span className="text-[10px] text-slate-400">
                  Aggregated from past deliveries
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {detail.shippingAddressHistory.map((addr, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 text-xs space-y-1 relative"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-800 text-[11px] flex items-center gap-1">
                        <Building className="w-3 h-3 text-slate-400" />
                        {addr.city}, {addr.state} {isReadOnlyPreview ? '(PIN Protected)' : `(${addr.pincode})`}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-[9px] font-semibold">
                        Used {addr.timesUsed}x
                      </span>
                    </div>
                    <p className="text-slate-600 text-[11px]">
                      {isReadOnlyPreview 
                        ? maskAddress(`${addr.street || ''} ${addr.apartment ? `, ${addr.apartment}` : ''}`)
                        : `${addr.street} ${addr.apartment ? `, ${addr.apartment}` : ''}`}
                    </p>
                    {addr.landmark && !isReadOnlyPreview && (
                      <p className="text-slate-400 text-[10px]">
                        Landmark: {addr.landmark}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Complete Chronological Order History */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5 uppercase tracking-wider">
                <ShoppingCart className="w-3.5 h-3.5 text-amber-600" />
                Lifetime Purchase History ({detail?.orderHistory?.length || customerSummary.totalOrders})
              </h3>
              <span className="text-[10px] text-slate-500 font-medium">
                Authoritative orders ledger
              </span>
            </div>

            {loading ? (
              <div className="p-8 text-center text-slate-400">
                <Clock className="w-5 h-5 animate-spin mx-auto mb-2 text-amber-600" />
                <p className="text-xs">Loading customer purchase timeline...</p>
              </div>
            ) : !detail?.orderHistory || detail.orderHistory.length === 0 ? (
              <div className="p-8 text-center text-slate-400">
                <Package className="w-8 h-8 mx-auto mb-1 text-slate-300" />
                <p className="text-xs font-medium text-slate-600">No detailed orders recorded</p>
                <p className="text-[10px] text-slate-400">This user has not placed any completed orders yet.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {detail.orderHistory.map((order) => {
                  const isExpanded = expandedOrderId === order.id;
                  return (
                    <div key={order.id} className="transition-colors hover:bg-slate-50/50">
                      {/* Order Summary Row */}
                      <div
                        onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                        className="px-4 py-3.5 flex items-center justify-between cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <button className="text-slate-400 hover:text-slate-600 cursor-pointer">
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-xs text-slate-900">
                                {formatDisplayOrderId(order.id)}
                              </span>
                              {renderOrderStatusPill(order.order_status)}
                              {order.coupon_code && (
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-semibold">
                                  <Tag className="w-2.5 h-2.5 text-amber-600" />
                                  {order.coupon_code}
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-2">
                              <span>{formatDate(order.created_at)}</span>
                              <span>•</span>
                              <span>{order.items?.length || 0} item(s)</span>
                              <span>•</span>
                              <span className="uppercase">{order.payment_method}</span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="text-xs font-bold text-amber-700">
                              ₹{order.total_amount.toLocaleString('en-IN')}
                            </p>
                            <span className="text-[10px] text-slate-400">
                              {order.payment_status === 'paid' ? 'Paid' : 'Payment Pending'}
                            </span>
                          </div>
                          {onViewOrder && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onViewOrder(order.id);
                              }}
                              className="p-1.5 text-slate-400 hover:text-amber-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                              title="Open in Orders view"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Expanded Order Items & Details */}
                      {isExpanded && (
                        <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 space-y-3 text-xs">
                          {/* Line items list */}
                          <div className="space-y-1.5">
                            <span className="text-[10px] font-bold text-slate-900 uppercase tracking-wider">
                              Purchased Items
                            </span>
                            <div className="bg-white rounded-lg border border-slate-200 divide-y divide-slate-100 overflow-hidden">
                              {(order.items || []).map((item, i) => (
                                <div key={i} className="p-2.5 flex items-center justify-between">
                                  <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-md bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                                      {item.product_image_url ? (
                                        <img
                                          src={item.product_image_url}
                                          alt={item.product_name}
                                          className="w-full h-full object-cover"
                                          referrerPolicy="no-referrer"
                                        />
                                      ) : (
                                        <Package className="w-4 h-4 text-slate-400" />
                                      )}
                                    </div>
                                    <div>
                                      <p className="font-semibold text-slate-800 text-xs">{item.product_name}</p>
                                      <span className="text-[10px] text-slate-500">
                                        Weight: {item.variant_weight} • Qty: {item.quantity} × ₹{item.unit_price}
                                      </span>
                                    </div>
                                  </div>
                                  <span className="font-semibold text-slate-800 text-xs">
                                    ₹{item.total_price.toLocaleString('en-IN')}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Order Price Breakdown */}
                          <div className="flex items-center justify-between text-[11px] pt-1 text-slate-600">
                            <div>
                              <span>Subtotal: ₹{order.subtotal}</span>
                              {order.discount_amount > 0 && (
                                <span className="ml-3 text-emerald-700 font-semibold">
                                  Discount: -₹{order.discount_amount}
                                </span>
                              )}
                              <span className="ml-3">Shipping: ₹{order.shipping_fee}</span>
                            </div>
                            <span className="font-bold text-slate-900 text-xs">
                              Net Total: ₹{order.total_amount.toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 bg-white border-t border-slate-200 flex items-center justify-between shrink-0">
          <span className="text-xs text-slate-500">
            Protected Admin Customer Profile • All historical transactions preserved
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
          >
            Close View
          </button>
        </div>
      </div>
    </div>
  );
};
