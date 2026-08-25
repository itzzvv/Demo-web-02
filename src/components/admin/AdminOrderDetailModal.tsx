import React, { useState, useEffect } from 'react';
import { 
  X, 
  ShoppingCart, 
  MapPin, 
  Phone, 
  Mail, 
  Calendar, 
  Clock, 
  Truck, 
  CheckCircle2, 
  AlertCircle, 
  Package, 
  IndianRupee, 
  CreditCard, 
  FileText, 
  Copy, 
  Check, 
  Printer, 
  MessageSquare, 
  Save, 
  Loader2, 
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { 
  AdminOrderDetailRecord, 
  AdminOrderStatus, 
  AdminPaymentStatus 
} from '../../types';
import { 
  fetchAdminOrderDetail, 
  updateAdminOrderStatus, 
  updateAdminOrderNotes, 
  formatDisplayOrderId,
  ALLOWED_STATUS_TRANSITIONS 
} from '../../lib/adminOrders';
import { useAdminReadOnly } from './AdminReadOnlyContext';

interface AdminOrderDetailModalProps {
  orderId: string;
  onClose: () => void;
  onOrderUpdated?: () => void;
}

const STATUS_CONFIG: Record<AdminOrderStatus, {
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
  step: number;
  description: string;
}> = {
  pending: {
    label: 'Pending',
    color: 'text-amber-700',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
    step: 0,
    description: 'Awaiting initial validation or payment verification',
  },
  confirmed: {
    label: 'Confirmed (Pending Dispatch)',
    color: 'text-amber-800',
    bgColor: 'bg-amber-100/80',
    borderColor: 'border-amber-300',
    step: 1,
    description: 'Order confirmed and waiting to be queued for packing in warehouse',
  },
  processing: {
    label: 'Processing (Packing)',
    color: 'text-blue-700',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    step: 2,
    description: 'Spice master packaging blends and boxing jars in fulfillment center',
  },
  shipped: {
    label: 'Shipped (In Transit)',
    color: 'text-purple-700',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200',
    step: 3,
    description: 'Handed over to courier partner with delivery pin tracking',
  },
  delivered: {
    label: 'Delivered',
    color: 'text-emerald-700',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
    step: 4,
    description: 'Order successfully delivered to customer doorstep',
  },
  cancelled: {
    label: 'Cancelled',
    color: 'text-rose-700',
    bgColor: 'bg-rose-50',
    borderColor: 'border-rose-200',
    step: -1,
    description: 'Order cancelled by customer or administrator',
  },
  refunded: {
    label: 'Refunded',
    color: 'text-slate-700',
    bgColor: 'bg-slate-100',
    borderColor: 'border-slate-300',
    step: -1,
    description: 'Payment returned and order closed',
  },
};

export const AdminOrderDetailModal: React.FC<AdminOrderDetailModalProps> = ({
  orderId,
  onClose,
  onOrderUpdated,
}) => {
  const { isReadOnlyPreview, notifyReadOnlyAction, maskPhone, maskEmail, maskAddress } = useAdminReadOnly();
  const [order, setOrder] = useState<AdminOrderDetailRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Action states
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [adminNotesText, setAdminNotesText] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  const loadDetails = async () => {
    setLoading(true);
    setError(null);
    const res = await fetchAdminOrderDetail(orderId);
    if (res.error || !res.data) {
      setError(res.error || 'Failed to load order information.');
    } else {
      setOrder(res.data);
      setAdminNotesText(res.data.admin_notes || '');
    }
    setLoading(false);
  };

  useEffect(() => {
    loadDetails();
  }, [orderId]);

  const handleCopyId = () => {
    if (!order) return;
    navigator.clipboard.writeText(order.id);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleStatusChange = async (targetStatus: AdminOrderStatus, autoMarkPaid: boolean = false) => {
    if (!order) return;
    if (isReadOnlyPreview) {
      notifyReadOnlyAction('Updating order status');
      setShowCancelConfirm(false);
      return;
    }
    setUpdatingStatus(true);
    setStatusFeedback(null);

    const res = await updateAdminOrderStatus(order.id, targetStatus, {
      adminNotes: adminNotesText,
      markPaymentPaid: autoMarkPaid || (targetStatus === 'delivered' && order.payment_method === 'cod'),
    });

    if (!res.success) {
      setStatusFeedback({ type: 'error', message: res.error || 'Failed to update order status.' });
    } else {
      setStatusFeedback({ 
        type: 'success', 
        message: `Order status successfully transitioned to "${STATUS_CONFIG[targetStatus]?.label || targetStatus}".` 
      });
      await loadDetails();
      if (onOrderUpdated) {
        onOrderUpdated();
      }
    }
    setUpdatingStatus(false);
    setShowCancelConfirm(false);
  };

  const handleSaveNotes = async () => {
    if (!order) return;
    if (isReadOnlyPreview) {
      notifyReadOnlyAction('Saving internal admin notes');
      return;
    }
    setSavingNotes(true);
    const res = await updateAdminOrderNotes(order.id, adminNotesText);
    if (res.success) {
      setStatusFeedback({ type: 'success', message: 'Internal admin notes saved.' });
    } else {
      setStatusFeedback({ type: 'error', message: res.error || 'Failed to save notes.' });
    }
    setSavingNotes(false);
  };

  const handlePrintSlip = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md w-full text-center space-y-4 text-slate-700 shadow-xl">
          <Loader2 className="w-8 h-8 text-amber-600 animate-spin mx-auto" />
          <p className="text-sm font-semibold">Loading real-time order record from Supabase...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
        <div className="bg-white border border-red-200 rounded-2xl p-6 max-w-md w-full space-y-4 text-red-900 shadow-xl">
          <div className="flex items-center gap-2 font-bold text-red-800">
            <AlertCircle className="w-5 h-5" />
            <span>Order Load Error</span>
          </div>
          <p className="text-xs text-red-700">{error || 'Order record could not be found.'}</p>
          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
            >
              Close
            </button>
            <button
              onClick={loadDetails}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold shadow-2xs"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const displayRef = formatDisplayOrderId(order.id);
  const statusCfg = STATUS_CONFIG[order.order_status] || STATUS_CONFIG.confirmed;
  const isCod = order.payment_method === 'cod';
  const isPaid = order.payment_status === 'paid';
  const allowedTransitions = ALLOWED_STATUS_TRANSITIONS[order.order_status] || [];

  // Determine next chronological stage
  const getNextStageAction = (): { nextStatus: AdminOrderStatus; label: string } | null => {
    if (order.order_status === 'confirmed') return { nextStatus: 'processing', label: 'Start Processing & Packing' };
    if (order.order_status === 'processing') return { nextStatus: 'shipped', label: 'Mark Shipped & In-Transit' };
    if (order.order_status === 'shipped') return { nextStatus: 'delivered', label: 'Confirm Doorstep Delivery' };
    return null;
  };

  const nextAction = getNextStageAction();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div className="bg-slate-50 border border-slate-200 rounded-2xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="p-4 sm:p-6 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Order Reference</span>
              <span className="text-lg sm:text-xl font-bold font-mono text-amber-600">{displayRef}</span>
              <button
                onClick={handleCopyId}
                title="Copy real PostgreSQL UUID"
                className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs transition-colors flex items-center gap-1 px-2 cursor-pointer border border-slate-200"
              >
                {copiedId ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                <span className="text-[10px] font-mono text-slate-500">UUID</span>
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                {new Date(order.created_at).toLocaleString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 font-mono text-[11px] text-slate-400">
                Internal ID: {order.id}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrintSlip}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 rounded-xl text-xs font-semibold transition-colors border border-slate-200 shadow-2xs cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-amber-600" />
              <span>Print Slip</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Feedback Alert */}
        {statusFeedback && (
          <div className={`p-3 text-xs flex items-center justify-between ${
            statusFeedback.type === 'success' 
              ? 'bg-emerald-50 border-b border-emerald-200 text-emerald-800' 
              : 'bg-rose-50 border-b border-rose-200 text-rose-800'
          }`}>
            <div className="flex items-center gap-2">
              {statusFeedback.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertTriangle className="w-4 h-4 text-rose-600" />}
              <span>{statusFeedback.message}</span>
            </div>
            <button onClick={() => setStatusFeedback(null)} className="text-[10px] underline cursor-pointer">Dismiss</button>
          </div>
        )}

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 text-xs text-slate-700">
          
          {/* 1. Fulfillment Status Pipeline Stepper */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Fulfillment Stage</span>
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${statusCfg.bgColor} ${statusCfg.color} border ${statusCfg.borderColor}`}>
                    <span className="w-2 h-2 rounded-full bg-current" />
                    {statusCfg.label}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 pt-1">{statusCfg.description}</p>
              </div>

              {/* Action Buttons for Status Progression */}
              <div className="flex flex-wrap items-center gap-2">
                {nextAction && allowedTransitions.includes(nextAction.nextStatus) && (
                  <button
                    disabled={updatingStatus}
                    onClick={() => handleStatusChange(nextAction.nextStatus)}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-xs transition-all shadow-xs disabled:opacity-50 cursor-pointer"
                  >
                    {updatingStatus ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ArrowRight className="w-3.5 h-3.5" />}
                    <span>{nextAction.label}</span>
                  </button>
                )}

                {/* Cancel Transition Button */}
                {allowedTransitions.includes('cancelled') && (
                  <>
                    {!showCancelConfirm ? (
                      <button
                        onClick={() => setShowCancelConfirm(true)}
                        className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Cancel Order
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5 bg-rose-50 p-1 rounded-xl border border-rose-200">
                        <span className="text-[10px] text-rose-800 px-1">Confirm cancel?</span>
                        <button
                          disabled={updatingStatus}
                          onClick={() => handleStatusChange('cancelled')}
                          className="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[10px] font-bold"
                        >
                          Yes, Cancel
                        </button>
                        <button
                          onClick={() => setShowCancelConfirm(false)}
                          className="px-2 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-[10px]"
                        >
                          No
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Visual Step Progress Bar */}
            {order.order_status !== 'cancelled' && order.order_status !== 'refunded' && (
              <div className="pt-3 border-t border-slate-100">
                <div className="grid grid-cols-4 gap-2 text-center text-[10px]">
                  {[
                    { key: 'confirmed', label: '1. Confirmed', desc: 'Pending Queue' },
                    { key: 'processing', label: '2. Processing', desc: 'Packing Jars' },
                    { key: 'shipped', label: '3. Shipped', desc: 'In Transit' },
                    { key: 'delivered', label: '4. Delivered', desc: 'Doorstep' },
                  ].map((st, i) => {
                    const stepNum = i + 1;
                    const currentStep = STATUS_CONFIG[order.order_status]?.step || 1;
                    const isCompleted = currentStep >= stepNum;
                    const isCurrent = currentStep === stepNum;

                    return (
                      <div key={st.key} className="space-y-1">
                        <div className={`h-1.5 rounded-full transition-all ${
                          isCompleted 
                            ? 'bg-amber-500' 
                            : 'bg-slate-200'
                        }`} />
                        <div className={`font-semibold ${isCurrent ? 'text-amber-600 font-bold' : isCompleted ? 'text-slate-900' : 'text-slate-400'}`}>
                          {st.label}
                        </div>
                        <div className="text-[9px] text-slate-400 hidden sm:block">{st.desc}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 2. Customer Information & Delivery Windows Card */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Customer Details */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-2xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                  <Package className="w-4 h-4 text-amber-600" />
                  <span>Customer Profile</span>
                </h3>
                {order.customer_id ? (
                  <span className="text-[10px] bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full border border-purple-200 font-medium">
                    Registered Connoisseur
                  </span>
                ) : (
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full border border-slate-200">
                    Guest Checkout
                  </span>
                )}
              </div>

              <div className="space-y-2">
                <div>
                  <span className="text-[10px] text-slate-400">Full Name</span>
                  <div className="font-bold text-slate-900 text-sm">{order.customer_name}</div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <div>
                    <span className="text-[10px] text-slate-400">Phone Number</span>
                    <div className="flex items-center gap-2 mt-0.5">
                      {isReadOnlyPreview ? (
                        <span className="text-slate-800 font-semibold flex items-center gap-1 font-mono">
                          <Phone className="w-3 h-3 text-amber-600" />
                          {maskPhone(order.customer_phone)}
                        </span>
                      ) : (
                        <a 
                          href={`tel:${order.customer_phone}`} 
                          className="text-slate-800 hover:text-amber-600 font-semibold flex items-center gap-1"
                        >
                          <Phone className="w-3 h-3 text-amber-600" />
                          {order.customer_phone || 'Not provided'}
                        </a>
                      )}
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400">Email</span>
                    <div className="flex items-center gap-2 mt-0.5">
                      {isReadOnlyPreview ? (
                        <span className="text-slate-800 truncate flex items-center gap-1 font-mono">
                          <Mail className="w-3 h-3 text-amber-600" />
                          {maskEmail(order.guest_email || order.shipping_address?.email)}
                        </span>
                      ) : (
                        <a 
                          href={`mailto:${order.guest_email || order.shipping_address?.email}`} 
                          className="text-slate-800 hover:text-amber-600 truncate flex items-center gap-1"
                        >
                          <Mail className="w-3 h-3 text-amber-600" />
                          {order.guest_email || order.shipping_address?.email || 'N/A'}
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Delivery Destination & Estimated Window */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-2xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                  <Truck className="w-4 h-4 text-amber-600" />
                  <span>Delivery Information</span>
                </h3>
                {order.delivery_pincode && (
                  <span className="font-mono text-[10px] font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                    PIN {order.delivery_pincode}
                  </span>
                )}
              </div>

              <div className="space-y-2">
                <div>
                  <span className="text-[10px] text-slate-400">Shipping Address</span>
                  <div className="text-slate-800 font-medium leading-relaxed mt-0.5">
                    {isReadOnlyPreview ? (
                      <span>{maskAddress(order.shipping_address ? `${order.shipping_address.street || ''}, ${order.shipping_address.city || ''}, ${order.shipping_address.state || ''}` : '')} (PIN {order.delivery_pincode || order.shipping_address?.pincode})</span>
                    ) : (
                      <>
                        {order.shipping_address?.apartment && <span>{order.shipping_address.apartment}, </span>}
                        {order.shipping_address?.street && <span>{order.shipping_address.street}, </span>}
                        {order.shipping_address?.city && <span>{order.shipping_address.city}, </span>}
                        {order.shipping_address?.state && <span>{order.shipping_address.state} - </span>}
                        <span className="font-bold text-slate-900">{order.shipping_address?.pincode || order.delivery_pincode}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <span className="text-[10px] text-slate-400">Estimated Delivery Window</span>
                  <div className="text-xs font-semibold text-slate-800 flex items-center gap-1.5 mt-0.5">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    {order.estimated_delivery_from && order.estimated_delivery_to ? (
                      <span>
                        {new Date(order.estimated_delivery_from).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                        {' – '}
                        {new Date(order.estimated_delivery_to).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    ) : (
                      <span className="text-slate-500">Standard 3–5 Business Days</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Ordered Spice Items Snapshot Table */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-2xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                <ShoppingCart className="w-4 h-4 text-amber-600" />
                <span>Ordered Items ({order.items.length})</span>
              </h3>
              <span className="text-[11px] text-slate-400">
                Prices & quantities locked at checkout
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 uppercase tracking-wider text-[10px]">
                    <th className="pb-2 font-semibold">Spice Item</th>
                    <th className="pb-2 font-semibold">Variant / SKU</th>
                    <th className="pb-2 font-semibold text-right">Unit Price</th>
                    <th className="pb-2 font-semibold text-center">Qty</th>
                    <th className="pb-2 font-semibold text-right">Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {order.items.map((item, idx) => (
                    <tr key={item.id || idx} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3">
                        <div className="flex items-center gap-3">
                          {item.product_image_url ? (
                            <img
                              src={item.product_image_url}
                              alt={item.product_name}
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 rounded-lg object-cover bg-slate-100 border border-slate-200"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-amber-600">
                              <Package className="w-5 h-5" />
                            </div>
                          )}
                          <div>
                            <div className="font-bold text-slate-900 text-xs">{item.product_name}</div>
                            <div className="text-[10px] text-slate-400 font-mono">
                              Variant ID: {item.variant_id?.slice(0, 8) || 'Standard'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 font-semibold text-slate-700">
                        <span className="bg-slate-100 px-2 py-0.5 rounded text-[11px] border border-slate-200">
                          {item.variant_weight}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <div className="font-semibold text-slate-900">₹{item.unit_price}</div>
                        {item.mrp_at_purchase > item.unit_price && (
                          <div className="text-[10px] text-slate-400 line-through">₹{item.mrp_at_purchase}</div>
                        )}
                      </td>
                      <td className="py-3 text-center font-bold text-amber-700">
                        {item.quantity}
                      </td>
                      <td className="py-3 text-right font-bold text-slate-900">
                        ₹{item.total_price.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 4. Financial Breakdown & Payment Ledger */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Payment Ledger Card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-2xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-amber-600" />
                  <span>Payment Ledger</span>
                </h3>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  isPaid
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : isCod
                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                    : 'bg-slate-100 text-slate-600 border border-slate-200'
                }`}>
                  {isPaid ? 'Paid & Captured' : isCod ? 'COD Pending Doorstep' : order.payment_status}
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Payment Mode</span>
                  <span className="font-bold text-slate-900 uppercase">{order.payment_method}</span>
                </div>

                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Transaction Reference</span>
                  <span className="font-mono text-xs text-slate-700">
                    {order.payments[0]?.transaction_id || (isCod ? 'COD-DOORSTEP' : 'Direct-Order')}
                  </span>
                </div>

                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Ledger Entries</span>
                  <span className="text-slate-900 font-medium">{order.payments.length} Recorded</span>
                </div>

                {/* Mark Paid Action for COD */}
                {isCod && !isPaid && order.order_status !== 'cancelled' && (
                  <div className="pt-2">
                    <button
                      disabled={updatingStatus}
                      onClick={() => handleStatusChange(order.order_status, true)}
                      className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Mark Cash Collected / Paid (₹{order.total_amount})</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Order Cost Breakdown */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2.5 shadow-2xs">
              <h3 className="font-semibold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2.5">
                <IndianRupee className="w-4 h-4 text-amber-600" />
                <span>Cost Breakdown</span>
              </h3>

              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Subtotal</span>
                  <span className="text-slate-900 font-medium">₹{order.subtotal.toLocaleString('en-IN')}</span>
                </div>

                {order.discount_amount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span className="flex items-center gap-1">
                      Discount {order.coupon_code && <span className="bg-emerald-50 px-1.5 py-0.5 rounded text-[10px] font-mono border border-emerald-200">({order.coupon_code})</span>}
                    </span>
                    <span className="font-bold">-₹{order.discount_amount.toLocaleString('en-IN')}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span className="text-slate-500">Shipping Fee</span>
                  <span className="text-slate-900 font-medium">
                    {order.shipping_fee > 0 ? `₹${order.shipping_fee}` : 'FREE'}
                  </span>
                </div>

                <div className="pt-2 border-t border-slate-100 flex justify-between items-center">
                  <span className="font-bold text-slate-900 text-sm">Final Total</span>
                  <span className="text-base font-bold font-display text-amber-600">
                    ₹{order.total_amount.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 5. Notes & Communications */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Customer Delivery Notes */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2 shadow-2xs">
              <h4 className="font-semibold text-slate-900 text-xs flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-amber-600" />
                <span>Customer Instructions</span>
              </h4>
              <p className="text-xs text-slate-700 italic bg-slate-50 p-3 rounded-xl border border-slate-200 min-h-[60px]">
                {order.customer_notes || 'No special delivery instructions entered by customer during checkout.'}
              </p>
            </div>

            {/* Admin Internal Notes */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2 shadow-2xs">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-slate-900 text-xs flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-amber-600" />
                  <span>Internal Warehouse / Admin Notes</span>
                </h4>
                <button
                  disabled={savingNotes}
                  onClick={handleSaveNotes}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-[11px] font-bold transition-colors cursor-pointer shadow-2xs"
                >
                  {savingNotes ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                  <span>Save Notes</span>
                </button>
              </div>
              <textarea
                value={adminNotesText}
                onChange={(e) => setAdminNotesText(e.target.value)}
                placeholder="Add tracking AWB number, courier partner notes, or packing verification notes..."
                rows={2}
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 rounded-xl p-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none transition-colors"
              />
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-600" />
            <span>PostgreSQL Zero-Trust Server Architecture</span>
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl transition-colors cursor-pointer shadow-2xs"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
