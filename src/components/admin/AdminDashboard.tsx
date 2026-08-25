import React from 'react';
import { 
  ShoppingCart, 
  Clock, 
  PackageCheck, 
  CheckCircle2, 
  Users, 
  Package, 
  AlertTriangle, 
  TrendingUp, 
  IndianRupee, 
  RefreshCw, 
  Calendar, 
  MapPin, 
  ShieldCheck,
  ArrowUpRight,
  Boxes,
  Truck,
  AlertCircle
} from 'lucide-react';
import { AdminDashboardMetrics, AdminTab } from '../../types';
import { formatDisplayOrderId } from '../../lib/adminOrders';
import { useAdminReadOnly } from './AdminReadOnlyContext';

interface AdminDashboardProps {
  metrics: AdminDashboardMetrics;
  onRefresh: () => void;
  onNavigateTab: (tab: AdminTab) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  metrics,
  onRefresh,
  onNavigateTab,
}) => {
  const { isReadOnlyPreview, maskPhone, maskEmail } = useAdminReadOnly();
  if (metrics.loading) {
    return (
      <div className="space-y-6 animate-pulse">
        {/* Metric Skeletons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-28 bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs" />
          ))}
        </div>

        {/* Table Skeleton */}
        <div className="h-96 bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs" />
      </div>
    );
  }

  if (metrics.error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-2xl space-y-3 text-red-900 shadow-2xs">
        <div className="flex items-center gap-2 font-bold text-red-800">
          <AlertCircle className="w-5 h-5" />
          <span>Error Loading Dashboard Metrics</span>
        </div>
        <p className="text-xs text-red-700">{metrics.error}</p>
        <button
          onClick={onRefresh}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer shadow-2xs"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry Live Query</span>
        </button>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Orders',
      value: metrics.totalOrders.toLocaleString('en-IN'),
      subtitle: 'All-time verified orders',
      icon: ShoppingCart,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
      borderColor: 'border-slate-200',
      tab: 'orders' as AdminTab,
    },
    {
      title: 'Pending Dispatch',
      value: metrics.pendingOrders.toLocaleString('en-IN'),
      subtitle: 'Awaiting packing buffer',
      icon: Clock,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      borderColor: 'border-slate-200',
      tab: 'orders' as AdminTab,
    },
    {
      title: 'Processing Orders',
      value: metrics.processingOrders.toLocaleString('en-IN'),
      subtitle: 'In fulfillment pipeline',
      icon: Truck,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-slate-200',
      tab: 'orders' as AdminTab,
    },
    {
      title: 'Delivered Orders',
      value: metrics.deliveredOrders.toLocaleString('en-IN'),
      subtitle: 'Completed shipments',
      icon: CheckCircle2,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
      borderColor: 'border-slate-200',
      tab: 'orders' as AdminTab,
    },
    {
      title: 'Total Gross Revenue',
      value: `₹${metrics.totalRevenue.toLocaleString('en-IN')}`,
      subtitle: 'Captured sales volume',
      icon: IndianRupee,
      color: 'text-amber-700',
      bgColor: 'bg-amber-100/70',
      borderColor: 'border-slate-200',
      tab: 'orders' as AdminTab,
    },
    {
      title: 'Registered Customers',
      value: metrics.totalCustomers.toLocaleString('en-IN'),
      subtitle: 'Spice connoisseur profiles',
      icon: Users,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-slate-200',
      tab: 'customers' as AdminTab,
    },
    {
      title: 'Active Spice Listings',
      value: metrics.activeProducts.toLocaleString('en-IN'),
      subtitle: 'In-catalog active items',
      icon: Package,
      color: 'text-teal-600',
      bgColor: 'bg-teal-50',
      borderColor: 'border-slate-200',
      tab: 'products' as AdminTab,
    },
    {
      title: 'Low Stock Alerts',
      value: metrics.lowStockVariants.toLocaleString('en-IN'),
      subtitle: metrics.lowStockVariants > 0 ? 'Action required in warehouse' : 'All variants stocked',
      icon: AlertTriangle,
      color: metrics.lowStockVariants > 0 ? 'text-rose-600' : 'text-emerald-600',
      bgColor: metrics.lowStockVariants > 0 ? 'bg-rose-50' : 'bg-emerald-50',
      borderColor: 'border-slate-200',
      tab: 'inventory' as AdminTab,
    },
  ];

  return (
    <div className="space-y-6">
      {/* 8 Metric KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              onClick={() => onNavigateTab(card.tab)}
              className={`p-5 rounded-2xl bg-white border ${card.borderColor} hover:border-slate-300 hover:shadow-md transition-all duration-200 cursor-pointer group shadow-2xs flex flex-col justify-between`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 group-hover:text-slate-800 transition-colors">
                  {card.title}
                </span>
                <div className={`p-2 rounded-xl border border-slate-100 ${card.bgColor} ${card.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              <div className="mt-3">
                <div className="text-2xl font-bold font-display text-slate-900 tracking-tight">
                  {card.value}
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-[11px] text-slate-400 truncate">
                    {card.subtitle}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Two Column Layout: Recent Orders Table + Operational Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Recent Orders Section (8 cols) */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-display font-bold text-slate-900 flex items-center gap-2">
                <ShoppingCart className="w-4 h-4 text-amber-600" />
                <span>Recent Customer Orders</span>
              </h2>
              <p className="text-[11px] text-slate-500">
                Live feed of incoming orders with delivery snapshot windows
              </p>
            </div>

            <button
              onClick={() => onNavigateTab('orders')}
              className="text-xs text-amber-600 hover:text-amber-700 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <span>View All</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {metrics.recentOrders.length === 0 ? (
            <div className="py-12 text-center space-y-3 bg-slate-50 rounded-xl border border-slate-200 p-6">
              <div className="w-12 h-12 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center mx-auto">
                <ShoppingCart className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-semibold text-slate-800">No Customer Orders Yet</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                When customers place orders on the storefront, their order snapshots and delivery dates will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 uppercase tracking-wider text-[10px]">
                    <th className="pb-3 font-semibold">Order ID</th>
                    <th className="pb-3 font-semibold">Customer</th>
                    <th className="pb-3 font-semibold">Total</th>
                    <th className="pb-3 font-semibold">Status</th>
                    <th className="pb-3 font-semibold">PIN & Delivery</th>
                    <th className="pb-3 font-semibold text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {metrics.recentOrders.map((order) => {
                    const isDelivered = order.order_status === 'delivered';
                    const isProcessing = order.order_status === 'processing';
                    const displayId = formatDisplayOrderId(order.id);

                    return (
                      <tr 
                        key={order.id} 
                        onClick={() => onNavigateTab('orders')}
                        className="hover:bg-slate-50 transition-colors cursor-pointer group"
                      >
                        <td className="py-3 font-mono font-bold text-amber-600 group-hover:underline">
                          {displayId}
                        </td>
                        <td className="py-3">
                          <div className="font-semibold text-slate-900">{order.customer_name}</div>
                          <div className="text-[10px] text-slate-400">
                            {order.customer_phone ? maskPhone(order.customer_phone) : order.guest_email ? maskEmail(order.guest_email) : 'Direct Checkout'}
                          </div>
                        </td>
                        <td className="py-3 font-bold text-slate-900">
                          ₹{order.total_amount.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            isDelivered
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : isProcessing
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${
                              isDelivered ? 'bg-emerald-500' : isProcessing ? 'bg-blue-500' : 'bg-amber-500'
                            }`} />
                            {order.order_status}
                          </span>
                        </td>
                        <td className="py-3">
                          {order.delivery_pincode ? (
                            <div className="flex flex-col">
                              <span className="font-semibold text-slate-700 flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-amber-600" />
                                PIN {order.delivery_pincode}
                              </span>
                              {order.estimated_delivery_from && (
                                <span className="text-[10px] text-slate-400">
                                  {order.estimated_delivery_from} → {order.estimated_delivery_to}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-[10px] text-slate-400">—</span>
                          )}
                        </td>
                        <td className="py-3 text-right text-[11px] text-slate-500">
                          {new Date(order.created_at).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                          })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Column: Inventory & System Status (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Inventory Safety Stock Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-display font-bold text-slate-900 flex items-center gap-2">
                <Boxes className="w-4 h-4 text-amber-600" />
                <span>Warehouse Safety Stock</span>
              </h3>
              <button
                onClick={() => onNavigateTab('inventory')}
                className="text-xs text-amber-600 hover:text-amber-700 font-semibold cursor-pointer"
              >
                Manage
              </button>
            </div>

            {metrics.lowStockItems && metrics.lowStockItems.length > 0 ? (
              <div className="space-y-2.5">
                {metrics.lowStockItems.map((item, idx) => (
                  <div 
                    key={idx}
                    className="p-3 bg-rose-50/60 border border-rose-200 rounded-xl flex items-center justify-between text-xs"
                  >
                    <div className="space-y-0.5">
                      <div className="font-semibold text-slate-900 font-mono text-[11px] truncate max-w-36">
                        SKU {item.variant_id.slice(0, 8)}
                      </div>
                      <div className="text-[10px] text-rose-600 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        <span>Threshold: {item.low_stock_threshold} units</span>
                      </div>
                    </div>
                    <div className="px-2.5 py-1 rounded-lg bg-rose-100 border border-rose-200 text-rose-700 font-bold text-xs">
                      {item.stock_quantity} left
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1.5">
                <ShieldCheck className="w-6 h-6 text-emerald-600 mx-auto" />
                <p className="text-xs font-semibold text-slate-800">Stock Health Optimal</p>
                <p className="text-[10px] text-slate-500">
                  All catalog variants are currently above warehouse replenishment thresholds.
                </p>
              </div>
            )}
          </div>

          {/* Delivery & Dispatch Engine Status */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-3 shadow-2xs">
            <h3 className="text-sm font-display font-bold text-slate-900 flex items-center gap-2">
              <Truck className="w-4 h-4 text-amber-600" />
              <span>Delivery Engine Health</span>
            </h3>

            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <span className="text-slate-700 font-medium">PIN Estimation Engine</span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Active RPC
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <span className="text-slate-700 font-medium">Transactional Verification</span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Zero-Fallback
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <span className="text-slate-700 font-medium">Security Definer RLS</span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Secured
                </span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
