import React, { useState, useEffect, useCallback } from 'react';
import { 
  Tag, 
  Plus, 
  Search, 
  RefreshCw, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  AlertCircle, 
  Loader2, 
  Edit3, 
  Trash2, 
  IndianRupee, 
  Percent, 
  TrendingUp, 
  Zap, 
  Flame, 
  ShieldCheck,
  Power
} from 'lucide-react';
import { 
  AdminCouponRecord, 
  AdminCouponMetrics 
} from '../../types';
import { 
  fetchAdminCouponsList, 
  toggleAdminCouponActive, 
  deleteAdminCoupon 
} from '../../lib/adminCoupons';
import { AdminCouponModal } from './AdminCouponModal';
import { useAdminReadOnly } from './AdminReadOnlyContext';

interface AdminCouponsProps {
  onRefreshMetrics?: () => void;
}

type CouponFilterTab = 'all' | 'active' | 'expired' | 'exhausted';

export const AdminCoupons: React.FC<AdminCouponsProps> = ({
  onRefreshMetrics,
}) => {
  const { isReadOnlyPreview, notifyReadOnlyAction } = useAdminReadOnly();
  const [coupons, setCoupons] = useState<AdminCouponRecord[]>([]);
  const [metrics, setMetrics] = useState<AdminCouponMetrics>({
    totalCoupons: 0,
    activeCoupons: 0,
    totalRedemptions: 0,
    expiredOrExhausted: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<CouponFilterTab>('all');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<AdminCouponRecord | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadCoupons = useCallback(async () => {
    setLoading(true);
    setError(null);

    const res = await fetchAdminCouponsList();
    if (res.error) {
      setError(res.error);
      setCoupons([]);
    } else {
      setCoupons(res.data);
      setMetrics(res.metrics);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadCoupons();
  }, [loadCoupons]);

  const handleRefresh = () => {
    loadCoupons();
    if (onRefreshMetrics) {
      onRefreshMetrics();
    }
  };

  const handleToggleActive = async (coupon: AdminCouponRecord, e: React.MouseEvent) => {
    e.stopPropagation();
    if (isReadOnlyPreview) {
      notifyReadOnlyAction('Updating coupon status');
      return;
    }
    setTogglingId(coupon.id);
    const res = await toggleAdminCouponActive(coupon.id, coupon.is_active);
    if (res.success) {
      await loadCoupons();
      if (onRefreshMetrics) onRefreshMetrics();
    } else {
      alert(`Could not toggle status: ${res.error}`);
    }
    setTogglingId(null);
  };

  const handleDelete = async (coupon: AdminCouponRecord, e: React.MouseEvent) => {
    e.stopPropagation();
    if (isReadOnlyPreview) {
      notifyReadOnlyAction('Deleting coupon code');
      return;
    }
    if (!window.confirm(`Are you sure you want to delete coupon code "${coupon.code}"?`)) {
      return;
    }
    setDeletingId(coupon.id);
    const res = await deleteAdminCoupon(coupon.id);
    if (res.success) {
      await loadCoupons();
      if (onRefreshMetrics) onRefreshMetrics();
    } else {
      alert(`Could not delete coupon: ${res.error}`);
    }
    setDeletingId(null);
  };

  const handleOpenCreate = () => {
    setEditingCoupon(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (coupon: AdminCouponRecord) => {
    setEditingCoupon(coupon);
    setIsModalOpen(true);
  };

  const now = new Date();

  // Filter and search logic
  const filteredCoupons = coupons.filter((c) => {
    const isExpired = c.expires_at && new Date(c.expires_at) <= now;
    const isExhausted = c.usage_limit !== null && c.times_used >= c.usage_limit;
    const isActive = c.is_active && !isExpired && !isExhausted;

    // Filter Tab
    if (activeTab === 'active' && !isActive) return false;
    if (activeTab === 'expired' && !isExpired) return false;
    if (activeTab === 'exhausted' && !isExhausted) return false;

    // Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const codeMatch = c.code.toLowerCase().includes(q);
      const descMatch = c.description ? c.description.toLowerCase().includes(q) : false;
      if (!codeMatch && !descMatch) return false;
    }

    return true;
  });

  return (
    <div className="space-y-6">
      
      {/* Top Header Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold font-serif text-slate-900 flex items-center gap-2.5">
              <Tag className="w-6 h-6 text-amber-600" />
              <span>Promotional Offers & Coupons</span>
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Create and manage server-validated promotional codes, discount caps, and customer redemption thresholds
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleRefresh}
              disabled={loading}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-slate-900 rounded-xl text-xs font-semibold border border-slate-200 transition-all cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-amber-600 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            <button
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>Create Coupon</span>
            </button>
          </div>
        </div>

        {/* 4 Summary Metric KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
            <div className="text-[11px] text-slate-500 font-semibold">Total Campaigns</div>
            <div className="text-lg font-bold text-slate-900 mt-0.5">{metrics.totalCoupons}</div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
            <div className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
              <Zap className="w-3 h-3 text-emerald-600" />
              Active Live
            </div>
            <div className="text-lg font-bold text-emerald-700 mt-0.5">{metrics.activeCoupons}</div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
            <div className="text-[11px] text-amber-700 font-semibold flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-amber-600" />
              Total Redemptions
            </div>
            <div className="text-lg font-bold text-slate-900 mt-0.5">{metrics.totalRedemptions}</div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
            <div className="text-[11px] text-slate-500 font-semibold flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-400" />
              Expired / Exhausted
            </div>
            <div className="text-lg font-bold text-slate-700 mt-0.5">{metrics.expiredOrExhausted}</div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          
          {/* Status Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: 'All Coupons' },
              { id: 'active', label: 'Active (Live)' },
              { id: 'expired', label: 'Expired' },
              { id: 'exhausted', label: 'Limit Reached' },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as CouponFilterTab)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-amber-500 text-white font-bold shadow-xs'
                      : 'bg-slate-50 text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search code or description..."
              className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden"
            />
          </div>

        </div>

        {/* Results Counter Summary */}
        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
          <span>
            Showing <strong className="text-slate-900">{filteredCoupons.length}</strong> of{' '}
            <strong className="text-slate-900">{coupons.length}</strong> promotional records
          </span>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-amber-700 hover:underline cursor-pointer"
            >
              Clear Search
            </button>
          )}
        </div>
      </div>

      {/* Main Coupons Table Card */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
        
        {loading ? (
          <div className="p-16 text-center space-y-3">
            <Loader2 className="w-8 h-8 text-amber-600 animate-spin mx-auto" />
            <p className="text-xs text-slate-500">Querying coupons from PostgreSQL...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center space-y-3 bg-rose-50 text-rose-800">
            <AlertCircle className="w-8 h-8 text-rose-600 mx-auto" />
            <h3 className="font-bold text-sm text-rose-900">Database Query Error</h3>
            <p className="text-xs text-rose-700 max-w-md mx-auto">{error}</p>
            <button
              onClick={handleRefresh}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : filteredCoupons.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-200">
              <Tag className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">No Coupons Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {searchQuery || activeTab !== 'all'
                ? 'No promotional codes match your active filters or search terms.'
                : 'Create your first campaign to reward customers with percentage or flat discounts.'}
            </p>
            {!searchQuery && activeTab === 'all' && (
              <button
                onClick={handleOpenCreate}
                className="mt-2 inline-flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create First Coupon</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px]">
                  <th className="py-3.5 px-4 font-semibold">Promo Code</th>
                  <th className="py-3.5 px-4 font-semibold">Discount Benefit</th>
                  <th className="py-3.5 px-4 font-semibold">Order Thresholds</th>
                  <th className="py-3.5 px-4 font-semibold">Redemption Progress</th>
                  <th className="py-3.5 px-4 font-semibold">Validity / Expiry</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCoupons.map((coupon) => {
                  const isExpired = coupon.expires_at && new Date(coupon.expires_at) <= now;
                  const isExhausted = coupon.usage_limit !== null && coupon.times_used >= coupon.usage_limit;
                  const isLive = coupon.is_active && !isExpired && !isExhausted;

                  const usagePercent = coupon.usage_limit 
                    ? Math.min(100, Math.round((coupon.times_used / coupon.usage_limit) * 100))
                    : null;

                  return (
                    <tr
                      key={coupon.id}
                      className="hover:bg-slate-50/80 transition-colors group"
                    >
                      {/* Code & Description */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-amber-800 text-xs px-2.5 py-1 bg-amber-50 rounded-lg border border-amber-200">
                            {coupon.code}
                          </span>
                        </div>
                        {coupon.description && (
                          <div className="text-[11px] text-slate-500 mt-1 line-clamp-1 max-w-[220px]">
                            {coupon.description}
                          </div>
                        )}
                      </td>

                      {/* Benefit */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 flex items-center gap-1.5 text-sm">
                          {coupon.discount_type === 'percentage' ? (
                            <>
                              <Percent className="w-4 h-4 text-emerald-600 shrink-0" />
                              <span>{coupon.discount_value}% OFF</span>
                            </>
                          ) : (
                            <>
                              <IndianRupee className="w-4 h-4 text-emerald-600 shrink-0" />
                              <span>₹{coupon.discount_value} FLAT OFF</span>
                            </>
                          )}
                        </div>
                        {coupon.discount_type === 'percentage' && coupon.max_discount_amount && (
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            Capped at ₹{coupon.max_discount_amount}
                          </div>
                        )}
                      </td>

                      {/* Order Thresholds */}
                      <td className="py-3.5 px-4">
                        <div className="text-slate-900 font-medium">
                          {coupon.min_order_amount > 0 ? (
                            <span>Min Order ₹{coupon.min_order_amount.toLocaleString('en-IN')}</span>
                          ) : (
                            <span className="text-slate-400">No minimum required</span>
                          )}
                        </div>
                      </td>

                      {/* Usage */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-bold text-slate-900">{coupon.times_used}</span>
                            <span className="text-slate-400">
                              {coupon.usage_limit ? `/ ${coupon.usage_limit} limit` : 'unlimited'}
                            </span>
                          </div>
                          {coupon.usage_limit && (
                            <div className="w-28 h-1.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                              <div
                                className={`h-full rounded-full ${
                                  isExhausted ? 'bg-rose-500' : 'bg-amber-500'
                                }`}
                                style={{ width: `${usagePercent}%` }}
                              />
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Validity */}
                      <td className="py-3.5 px-4 text-[11px] text-slate-500">
                        {coupon.expires_at ? (
                          <div className="space-y-0.5">
                            <span className={isExpired ? 'text-rose-600 font-semibold' : 'text-slate-700'}>
                              {new Date(coupon.expires_at).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </span>
                            <div className="text-[10px] text-slate-400">
                              {new Date(coupon.expires_at).toLocaleTimeString('en-IN', {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400">No expiration</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          isLive
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : isExpired
                            ? 'bg-rose-50 text-rose-800 border border-rose-200'
                            : isExhausted
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            isLive ? 'bg-emerald-500' : isExpired ? 'bg-rose-500' : isExhausted ? 'bg-amber-500' : 'bg-slate-400'
                          }`} />
                          {isLive ? 'Active' : isExpired ? 'Expired' : isExhausted ? 'Exhausted' : 'Disabled'}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Toggle Active Button */}
                          <button
                            disabled={togglingId === coupon.id}
                            onClick={(e) => handleToggleActive(coupon, e)}
                            className={`p-1.5 rounded-lg border transition-colors cursor-pointer disabled:opacity-50 ${
                              coupon.is_active
                                ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-700 border-slate-200'
                            }`}
                            title={coupon.is_active ? 'Disable Coupon' : 'Enable Coupon'}
                          >
                            {togglingId === coupon.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-600" />
                            ) : (
                              <Power className="w-3.5 h-3.5" />
                            )}
                          </button>

                          {/* Edit Button */}
                          <button
                            onClick={() => handleOpenEdit(coupon)}
                            className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200 transition-colors cursor-pointer"
                            title="Edit Campaign Rules"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-amber-600" />
                          </button>

                          {/* Delete Button */}
                          <button
                            disabled={deletingId === coupon.id}
                            onClick={(e) => handleDelete(coupon, e)}
                            className="p-1.5 rounded-lg bg-slate-50 hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-slate-200 hover:border-rose-200 transition-colors cursor-pointer disabled:opacity-50"
                            title="Delete Coupon"
                          >
                            {deletingId === coupon.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-500" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5" />
                            )}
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

      </div>

      {/* Modal Dialog */}
      {isModalOpen && (
        <AdminCouponModal
          coupon={editingCoupon}
          onClose={() => {
            setIsModalOpen(false);
            setEditingCoupon(null);
          }}
          onSaved={handleRefresh}
        />
      )}

    </div>
  );
};
