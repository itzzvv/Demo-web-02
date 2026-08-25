import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  RefreshCw, 
  Eye, 
  Award, 
  Sparkles, 
  AlertCircle, 
  Clock, 
  User, 
  ChevronRight, 
  IndianRupee, 
  ShoppingBag, 
  Calendar, 
  Mail, 
  Phone, 
  MapPin, 
  Tag, 
  ChevronLeft,
  XCircle,
  CheckCircle2,
  TrendingUp,
  UserCheck,
  UserPlus
} from 'lucide-react';
import { 
  AdminCustomerSummary, 
  AdminCustomerMetrics, 
  CustomerSegment, 
  CustomerAccountType 
} from '../../types';
import { getAdminCustomersList } from '../../lib/adminCustomers';
import { AdminCustomerDetailModal } from './AdminCustomerDetailModal';
import { useAdminReadOnly } from './AdminReadOnlyContext';

interface AdminCustomersProps {
  onViewOrder?: (orderId: string) => void;
}

export const AdminCustomers: React.FC<AdminCustomersProps> = ({ onViewOrder }) => {
  const { isReadOnlyPreview, maskEmail, maskPhone } = useAdminReadOnly();
  const [customers, setCustomers] = useState<AdminCustomerSummary[]>([]);
  const [metrics, setMetrics] = useState<AdminCustomerMetrics>({
    totalCustomers: 0,
    registeredCount: 0,
    guestCount: 0,
    vipCount: 0,
    returningCount: 0,
    newCount: 0,
    averageLifetimeSpend: 0,
    overallRepeatRate: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSegment, setSelectedSegment] = useState<string>('all');
  const [selectedAccountType, setSelectedAccountType] = useState<'all' | 'registered' | 'guest'>('all');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 12;

  // Detail Modal
  const [selectedCustomer, setSelectedCustomer] = useState<AdminCustomerSummary | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const fetchCustomers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAdminCustomersList({
        search: searchQuery,
        segment: selectedSegment,
        accountType: selectedAccountType,
      });
      setCustomers(data.customers);
      setMetrics(data.metrics);
      setCurrentPage(1);
    } catch (err: any) {
      console.error('Error fetching customers for CRM:', err);
      setError(err?.message || 'Failed to load customer directory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [selectedSegment, selectedAccountType]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCustomers();
  };

  const handleOpenDetail = (customer: AdminCustomerSummary) => {
    setSelectedCustomer(customer);
    setIsDetailOpen(true);
  };

  const renderSegmentBadge = (segment: CustomerSegment) => {
    switch (segment) {
      case 'vip':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300 font-semibold text-[11px]">
            <Award className="w-3 h-3 text-amber-600" />
            VIP Connoisseur
          </span>
        );
      case 'returning':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-300 font-semibold text-[11px]">
            <Sparkles className="w-3 h-3 text-emerald-600" />
            Returning Patron
          </span>
        );
      case 'high_return':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-50 text-red-800 border border-red-300 font-semibold text-[11px]">
            <AlertCircle className="w-3 h-3 text-red-600" />
            High Cancel Rate
          </span>
        );
      case 'inactive':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700 border border-stone-300 font-semibold text-[11px]">
            <Clock className="w-3 h-3 text-stone-500" />
            Inactive (&gt;90d)
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-300 font-semibold text-[11px]">
            <User className="w-3 h-3 text-blue-600" />
            First-Time Buyer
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

  // Client-side pagination calculations
  const totalPages = Math.ceil(customers.length / pageSize) || 1;
  const paginatedCustomers = customers.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 flex items-center gap-2.5">
            <Users className="w-6 h-6 text-amber-600" />
            <span>Customer Directory & Lifetime CRM</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Unified patron intelligence spanning registered members and guest shoppers with lifetime purchase analytics
          </p>
        </div>

        <button
          onClick={fetchCustomers}
          className="inline-flex items-center gap-2 px-3.5 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-slate-900 text-xs font-semibold rounded-xl border border-slate-200 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-amber-600 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Directory</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">Total Patrons</span>
            <Users className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900">
            {metrics.totalCustomers.toLocaleString('en-IN')}
          </p>
          <span className="text-[10px] text-slate-400">
            {metrics.registeredCount} registered • {metrics.guestCount} guest shoppers
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">Repeat Rate</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-emerald-700">
            {metrics.overallRepeatRate}%
          </p>
          <span className="text-[10px] text-slate-400">
            {metrics.returningCount} multi-order patrons
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">Avg Lifetime Spend</span>
            <IndianRupee className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold text-amber-700">
            ₹{metrics.averageLifetimeSpend.toLocaleString('en-IN')}
          </p>
          <span className="text-[10px] text-slate-400">Per unique customer identity</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">VIP Connoisseurs</span>
            <Award className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-2xl font-bold text-purple-700">
            {metrics.vipCount}
          </p>
          <span className="text-[10px] text-slate-400">High-value (≥₹3k spend or ≥3 orders)</span>
        </div>
      </div>

      {/* Error alert */}
      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-rose-600 hover:text-rose-800 cursor-pointer">
            <XCircle className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        {/* Search input */}
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
          <input
            type="text"
            placeholder="Search by Name, Email, Phone, City, or PIN code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-amber-500 focus:border-amber-500 text-slate-900 placeholder-slate-400"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </form>

        {/* Filter Badges & Segments */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Account Type Filter */}
          <div className="flex items-center bg-slate-100 p-1 rounded-lg">
            <button
              onClick={() => setSelectedAccountType('all')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                selectedAccountType === 'all'
                  ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Types
            </button>
            <button
              onClick={() => setSelectedAccountType('registered')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                selectedAccountType === 'registered'
                  ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Registered
            </button>
            <button
              onClick={() => setSelectedAccountType('guest')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                selectedAccountType === 'guest'
                  ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Guest
            </button>
          </div>

          {/* Segment Selector */}
          <select
            value={selectedSegment}
            onChange={(e) => setSelectedSegment(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-hidden focus:border-amber-500 font-medium cursor-pointer"
          >
            <option value="all">All Customer Segments</option>
            <option value="vip">VIP Connoisseurs ({metrics.vipCount})</option>
            <option value="returning">Returning Patrons ({metrics.returningCount})</option>
            <option value="new">First-Time Buyers ({metrics.newCount})</option>
            <option value="inactive">Inactive / At-Risk</option>
            <option value="high_return">High Cancel Rate</option>
          </select>
        </div>
      </div>

      {/* Customer Directory Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-amber-600" />
            <p className="text-xs">Aggregating customer identities & purchase history...</p>
          </div>
        ) : customers.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700">No patrons found</p>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              {searchQuery
                ? `No customers match query "${searchQuery}". Try clearing filters.`
                : 'No customer profiles or guest orders found in the database.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                  <th className="py-3 px-4">Patron</th>
                  <th className="py-3 px-4">Account Type</th>
                  <th className="py-3 px-4">Segment</th>
                  <th className="py-3 px-4 text-center">Orders</th>
                  <th className="py-3 px-4 text-right">Lifetime Spend</th>
                  <th className="py-3 px-4">Last Order</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {paginatedCustomers.map((cust) => (
                  <tr
                    key={cust.id}
                    onClick={() => handleOpenDetail(cust)}
                    className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                  >
                    {/* Patron Name & Contacts */}
                    <td className="py-3.5 px-4">
                      <div>
                        <p className="font-semibold text-slate-900 text-xs">{cust.name}</p>
                        <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                          <span className="font-mono">{maskEmail(cust.email)}</span>
                          {cust.phone && (
                            <>
                              <span>•</span>
                              <span className="font-mono">{maskPhone(cust.phone)}</span>
                            </>
                          )}
                        </div>
                        {cust.cities.length > 0 && (
                          <span className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-2.5 h-2.5 text-slate-400" />
                            {cust.cities.join(', ')}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Account Type */}
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        cust.accountType === 'registered'
                          ? 'bg-purple-50 text-purple-700 border border-purple-200'
                          : 'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}>
                        {cust.accountType === 'registered' ? 'Registered' : 'Guest Shopper'}
                      </span>
                    </td>

                    {/* Segment Badge */}
                    <td className="py-3.5 px-4">
                      {renderSegmentBadge(cust.segment)}
                    </td>

                    {/* Total Orders */}
                    <td className="py-3.5 px-4 text-center">
                      <span className="font-bold text-slate-900 text-xs">
                        {cust.totalOrders}
                      </span>
                      {cust.deliveredOrders > 0 && (
                        <span className="block text-[10px] text-emerald-600 font-medium">
                          {cust.deliveredOrders} delivered
                        </span>
                      )}
                    </td>

                    {/* Lifetime Spend */}
                    <td className="py-3.5 px-4 text-right">
                      <span className="font-bold text-amber-700 text-xs">
                        ₹{cust.lifetimeSpend.toLocaleString('en-IN')}
                      </span>
                      {cust.averageOrderValue > 0 && (
                        <span className="block text-[10px] text-slate-400">
                          AOV: ₹{cust.averageOrderValue.toLocaleString('en-IN')}
                        </span>
                      )}
                    </td>

                    {/* Last Order Date */}
                    <td className="py-3.5 px-4 text-slate-600">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>{formatDate(cust.lastOrderDate)}</span>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => handleOpenDetail(cust)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-amber-600" />
                        <span>View Details</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar */}
        {customers.length > pageSize && (
          <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
            <span>
              Showing {(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, customers.length)} of {customers.length} patrons
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-1 rounded-sm hover:bg-slate-200 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 font-medium">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-1 rounded-sm hover:bg-slate-200 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Customer Detail Sanctuary Drawer/Modal */}
      <AdminCustomerDetailModal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        customerSummary={selectedCustomer}
        onViewOrder={onViewOrder}
      />
    </div>
  );
};
