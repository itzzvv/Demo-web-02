import React, { useState, useEffect, useCallback } from 'react';
import { 
  ShoppingCart, 
  Search, 
  RefreshCw, 
  Filter, 
  Truck, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Loader2, 
  Eye, 
  MapPin, 
  IndianRupee, 
  CreditCard, 
  Calendar, 
  ChevronLeft, 
  ChevronRight, 
  Layers, 
  ShieldCheck, 
  Phone, 
  Mail,
  ArrowUpDown,
  Tag
} from 'lucide-react';
import { 
  AdminOrderRecord, 
  AdminOrderStatus, 
  AdminPaymentMethod, 
  AdminPaymentStatus 
} from '../../types';
import { 
  fetchAdminOrdersList, 
  updateAdminOrderStatus, 
  formatDisplayOrderId,
  ALLOWED_STATUS_TRANSITIONS 
} from '../../lib/adminOrders';
import { AdminOrderDetailModal } from './AdminOrderDetailModal';
import { useAdminReadOnly } from './AdminReadOnlyContext';

interface AdminOrdersProps {
  onRefreshMetrics?: () => void;
  initialSelectedOrderId?: string | null;
}

const STATUS_TABS: Array<{ id: string; label: string; status?: AdminOrderStatus }> = [
  { id: 'all', label: 'All Orders' },
  { id: 'confirmed', label: 'Pending Dispatch', status: 'confirmed' },
  { id: 'processing', label: 'Processing', status: 'processing' },
  { id: 'shipped', label: 'Shipped', status: 'shipped' },
  { id: 'delivered', label: 'Delivered', status: 'delivered' },
  { id: 'cancelled', label: 'Cancelled', status: 'cancelled' },
];

export const AdminOrders: React.FC<AdminOrdersProps> = ({
  onRefreshMetrics,
  initialSelectedOrderId = null,
}) => {
  const { isReadOnlyPreview, notifyReadOnlyAction, maskPhone, maskEmail } = useAdminReadOnly();
  const [orders, setOrders] = useState<AdminOrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);

  // Filters & Pagination
  const [activeStatusTab, setActiveStatusTab] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<string>('all');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 15;

  // Selected order for detail modal
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(initialSelectedOrderId);
  const [quickUpdatingId, setQuickUpdatingId] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);

    const res = await fetchAdminOrdersList({
      status: activeStatusTab === 'all' ? undefined : activeStatusTab,
      paymentMethod: paymentMethodFilter === 'all' ? undefined : paymentMethodFilter,
      paymentStatus: paymentStatusFilter === 'all' ? undefined : paymentStatusFilter,
      searchQuery,
      page: currentPage,
      pageSize,
    });

    if (res.error) {
      setError(res.error);
      setOrders([]);
      setTotalCount(0);
    } else {
      setOrders(res.data);
      setTotalCount(res.totalCount);
    }
    setLoading(false);
  }, [activeStatusTab, paymentMethodFilter, paymentStatusFilter, searchQuery, currentPage]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleRefresh = () => {
    loadOrders();
    if (onRefreshMetrics) {
      onRefreshMetrics();
    }
  };

  const handleQuickStatusUpdate = async (orderId: string, nextStatus: AdminOrderStatus, e: React.MouseEvent) => {
    e.stopPropagation();
    if (isReadOnlyPreview) {
      notifyReadOnlyAction('Updating order status');
      return;
    }
    setQuickUpdatingId(orderId);
    const res = await updateAdminOrderStatus(orderId, nextStatus);
    if (res.success) {
      await loadOrders();
      if (onRefreshMetrics) {
        onRefreshMetrics();
      }
    } else {
      alert(`Could not update status: ${res.error}`);
    }
    setQuickUpdatingId(null);
  };

  const totalPages = Math.ceil(totalCount / pageSize) || 1;

  return (
    <div className="space-y-6">
      
      {/* Top Header Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold font-display text-slate-900 flex items-center gap-2.5">
              <ShoppingCart className="w-6 h-6 text-amber-600" />
              <span>Order Fulfillment & Delivery</span>
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Live fulfillment stream connected to Supabase orders, inventory reservations, and delivery windows
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleRefresh}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 rounded-xl text-xs font-semibold border border-slate-200 shadow-2xs transition-all cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-amber-600 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Orders</span>
            </button>
          </div>
        </div>

        {/* Status Category Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
          {STATUS_TABS.map((tab) => {
            const isActive = activeStatusTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveStatusTab(tab.id);
                  setCurrentPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-slate-900 text-white font-bold shadow-xs'
                    : 'bg-slate-50 text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-2xs">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          
          {/* Search Input */}
          <div className="sm:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by ZH-ID, UUID, Customer Name, Phone, Email, PIN..."
              className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none transition-colors"
            />
          </div>

          {/* Payment Method Filter */}
          <div className="sm:col-span-3">
            <select
              value={paymentMethodFilter}
              onChange={(e) => {
                setPaymentMethodFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none transition-colors"
            >
              <option value="all">All Payment Methods</option>
              <option value="cod">Cash on Delivery (COD)</option>
              <option value="razorpay">Razorpay Online</option>
              <option value="upi_qr">UPI / QR</option>
              <option value="stripe">Card / Stripe</option>
              <option value="netbanking">Netbanking</option>
            </select>
          </div>

          {/* Payment Status Filter */}
          <div className="sm:col-span-3">
            <select
              value={paymentStatusFilter}
              onChange={(e) => {
                setPaymentStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none transition-colors"
            >
              <option value="all">All Payment Statuses</option>
              <option value="pending">Pending Payment</option>
              <option value="paid">Paid & Captured</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>

        </div>

        {/* Results Counter Summary */}
        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
          <span>
            Showing <strong className="text-slate-900">{orders.length}</strong> of{' '}
            <strong className="text-slate-900">{totalCount}</strong> matching order records
          </span>
          {searchQuery && (
            <button
              onClick={() => {
                setSearchQuery('');
                setCurrentPage(1);
              }}
              className="text-amber-600 hover:underline font-semibold"
            >
              Clear Search
            </button>
          )}
        </div>
      </div>

      {/* Main Order List Table / Cards */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
        
        {loading ? (
          <div className="p-16 text-center space-y-3">
            <Loader2 className="w-8 h-8 text-amber-600 animate-spin mx-auto" />
            <p className="text-xs text-slate-500">Querying verified customer orders from PostgreSQL...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center space-y-3 bg-red-50 text-red-900">
            <AlertCircle className="w-8 h-8 text-red-600 mx-auto" />
            <h3 className="font-bold text-sm text-red-800">Database Query Error</h3>
            <p className="text-xs text-red-700 max-w-md mx-auto">{error}</p>
            <button
              onClick={handleRefresh}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-2xs"
            >
              Retry Connection
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <ShoppingCart className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">No Orders Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {searchQuery || activeStatusTab !== 'all' || paymentMethodFilter !== 'all'
                ? 'No customer orders match the selected filters or search terms.'
                : 'When customers place orders on the storefront, they will appear here in real time.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px]">
                  <th className="py-3.5 px-4 font-semibold">Order Ref</th>
                  <th className="py-3.5 px-4 font-semibold">Customer</th>
                  <th className="py-3.5 px-4 font-semibold">Amount & Mode</th>
                  <th className="py-3.5 px-4 font-semibold">Fulfillment Status</th>
                  <th className="py-3.5 px-4 font-semibold">Delivery Window</th>
                  <th className="py-3.5 px-4 font-semibold">Date</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => {
                  const displayRef = formatDisplayOrderId(order.id);
                  const isCod = order.payment_method === 'cod';
                  const isPaid = order.payment_status === 'paid';
                  const isDelivered = order.order_status === 'delivered';
                  const isProcessing = order.order_status === 'processing';
                  const isShipped = order.order_status === 'shipped';
                  const isConfirmed = order.order_status === 'confirmed';
                  const isCancelled = order.order_status === 'cancelled';

                  const allowedNext = ALLOWED_STATUS_TRANSITIONS[order.order_status] || [];
                  const primaryNext = allowedNext.find(s => s !== 'cancelled');

                  return (
                    <tr
                      key={order.id}
                      onClick={() => setSelectedOrderId(order.id)}
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                    >
                      {/* Order Ref & UUID */}
                      <td className="py-3.5 px-4">
                        <div className="font-mono font-bold text-amber-600 text-xs flex items-center gap-1 group-hover:underline">
                          <span>{displayRef}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono truncate max-w-[120px]">
                          {order.id}
                        </div>
                      </td>

                      {/* Customer Details */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{order.customer_name}</div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                          <Phone className="w-3 h-3 text-slate-400" />
                          <span>{maskPhone(order.customer_phone)}</span>
                        </div>
                        {order.guest_email && (
                          <div className="text-[10px] text-slate-400 truncate max-w-[140px]">
                            {maskEmail(order.guest_email)}
                          </div>
                        )}
                      </td>

                      {/* Amount & Payment */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 text-sm">
                          ₹{order.total_amount.toLocaleString('en-IN')}
                        </div>
                        <div className="flex items-center gap-1 mt-0.5">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                            isCod 
                              ? 'bg-amber-50 text-amber-700 border border-amber-200' 
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}>
                            {order.payment_method}
                          </span>
                          <span className={`text-[10px] ${isPaid ? 'text-emerald-700 font-semibold' : 'text-slate-400'}`}>
                            • {isPaid ? 'Paid' : isCod ? 'COD Pending' : order.payment_status}
                          </span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          isDelivered
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : isShipped
                            ? 'bg-purple-50 text-purple-700 border border-purple-200'
                            : isProcessing
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : isCancelled
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            isDelivered ? 'bg-emerald-500' : isShipped ? 'bg-purple-500' : isProcessing ? 'bg-blue-500' : isCancelled ? 'bg-rose-500' : 'bg-amber-500'
                          }`} />
                          {order.order_status === 'confirmed' ? 'Pending Dispatch' : order.order_status}
                        </span>
                      </td>

                      {/* Delivery Window & PIN */}
                      <td className="py-3.5 px-4">
                        {order.delivery_pincode ? (
                          <div className="space-y-0.5">
                            <span className="font-semibold text-slate-700 flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-amber-600" />
                              PIN {order.delivery_pincode}
                            </span>
                            {order.estimated_delivery_from && (
                              <div className="text-[10px] text-slate-400">
                                {new Date(order.estimated_delivery_from).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                                {' → '}
                                {new Date(order.estimated_delivery_to || order.estimated_delivery_from).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400">—</span>
                        )}
                      </td>

                      {/* Date */}
                      <td className="py-3.5 px-4 text-[11px] text-slate-500">
                        <div>
                          {new Date(order.created_at).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {new Date(order.created_at).toLocaleTimeString('en-IN', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                          {primaryNext && (
                            <button
                              disabled={quickUpdatingId === order.id}
                              onClick={(e) => handleQuickStatusUpdate(order.id, primaryNext, e)}
                              className="px-2.5 py-1 bg-white hover:bg-slate-100 text-amber-700 border border-slate-200 rounded-lg text-[10px] font-bold transition-colors cursor-pointer disabled:opacity-50 shadow-2xs"
                              title={`Advance to ${primaryNext}`}
                            >
                              {quickUpdatingId === order.id ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <span>Advance</span>
                              )}
                            </button>
                          )}
                          <button
                            onClick={() => setSelectedOrderId(order.id)}
                            className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200 transition-colors cursor-pointer shadow-2xs"
                            title="View Full Order Details"
                          >
                            <Eye className="w-4 h-4 text-amber-600" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {!loading && !error && orders.length > 0 && (
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-600" />
              <span>Page {currentPage} of {totalPages}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 rounded-xl border border-slate-200 shadow-2xs disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>

              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 rounded-xl border border-slate-200 shadow-2xs disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Deep Order Details Modal */}
      {selectedOrderId && (
        <AdminOrderDetailModal
          orderId={selectedOrderId}
          onClose={() => setSelectedOrderId(null)}
          onOrderUpdated={handleRefresh}
        />
      )}

    </div>
  );
};
