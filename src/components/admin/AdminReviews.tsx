import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Star, 
  Search, 
  RefreshCw, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  AlertCircle, 
  Loader2, 
  Trash2, 
  ShieldCheck, 
  Eye, 
  Filter, 
  Plus, 
  Sparkles,
  Utensils,
  Package,
  ThumbsUp,
  ChevronDown,
  CheckSquare,
  Square,
  MessageSquareQuote
} from 'lucide-react';
import { AdminReviewRecord, AdminReviewMetrics } from '../../types';
import { 
  fetchAdminReviewsList, 
  toggleReviewApproval, 
  bulkUpdateReviewApproval, 
  deleteAdminReview, 
  seedDefaultHeritageReviews 
} from '../../lib/adminReviews';
import { AdminReviewDetailModal } from './AdminReviewDetailModal';
import { AdminReviewModal } from './AdminReviewModal';
import { useAdminReadOnly } from './AdminReadOnlyContext';

type ReviewStatusFilter = 'all' | 'pending' | 'approved' | 'hidden';

export const AdminReviews: React.FC = () => {
  const { isReadOnlyPreview, notifyReadOnlyAction } = useAdminReadOnly();
  const [reviews, setReviews] = useState<AdminReviewRecord[]>([]);
  const [metrics, setMetrics] = useState<AdminReviewMetrics>({
    totalReviews: 0,
    approvedReviews: 0,
    pendingReviews: 0,
    averageRating: 0,
    verifiedPurchases: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ReviewStatusFilter>('all');
  const [starFilter, setStarFilter] = useState<number | 'all'>('all');
  const [verifiedFilter, setVerifiedFilter] = useState<'all' | 'verified' | 'unverified'>('all');
  const [selectedProductId, setSelectedProductId] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'rating_desc' | 'rating_asc' | 'helpful'>('newest');

  // Selection for bulk moderation
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkActing, setIsBulkActing] = useState(false);

  // Modals & Single Action States
  const [activeDetailReview, setActiveDetailReview] = useState<AdminReviewRecord | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isSeeding, setIsSeeding] = useState(false);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await fetchAdminReviewsList();
    if (res.error) {
      setError(res.error);
      setReviews([]);
    } else {
      setReviews(res.data);
      setMetrics(res.metrics);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  // Unique products for the dropdown filter
  const productOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of reviews) {
      if (r.product_id) {
        map.set(r.product_id, r.product?.name || r.product_id);
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [reviews]);

  // Filter & Sort reviews
  const filteredReviews = useMemo(() => {
    return reviews.filter((r) => {
      // 1. Status filter
      if (statusFilter === 'pending' && r.is_approved) return false;
      if (statusFilter === 'approved' && !r.is_approved) return false;
      if (statusFilter === 'hidden' && r.is_approved) return false;

      // 2. Star rating filter
      if (starFilter !== 'all' && r.rating !== starFilter) return false;

      // 3. Verified filter
      if (verifiedFilter === 'verified' && !r.verified_purchase) return false;
      if (verifiedFilter === 'unverified' && r.verified_purchase) return false;

      // 4. Product filter
      if (selectedProductId !== 'all' && r.product_id !== selectedProductId) return false;

      // 5. Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const authorMatch = r.author_name?.toLowerCase().includes(q);
        const titleMatch = r.title?.toLowerCase().includes(q);
        const commentMatch = r.comment?.toLowerCase().includes(q);
        const prodNameMatch = r.product?.name?.toLowerCase().includes(q);
        const dishMatch = r.dish_cooked?.toLowerCase().includes(q);
        const locMatch = r.location?.toLowerCase().includes(q);

        if (!authorMatch && !titleMatch && !commentMatch && !prodNameMatch && !dishMatch && !locMatch) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
      if (sortBy === 'oldest') {
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      }
      if (sortBy === 'rating_desc') {
        return b.rating - a.rating;
      }
      if (sortBy === 'rating_asc') {
        return a.rating - b.rating;
      }
      if (sortBy === 'helpful') {
        return (b.helpful_count || 0) - (a.helpful_count || 0);
      }
      return 0;
    });
  }, [reviews, statusFilter, starFilter, verifiedFilter, selectedProductId, searchQuery, sortBy]);

  // Single Item Toggle
  const handleToggleApproval = async (review: AdminReviewRecord) => {
    if (isReadOnlyPreview) {
      notifyReadOnlyAction('Updating review moderation status');
      return;
    }
    setTogglingId(review.id);
    const newStatus = !review.is_approved;
    const res = await toggleReviewApproval(review.id, newStatus);
    setTogglingId(null);

    if (res.error) {
      alert(`Error updating approval: ${res.error}`);
    } else {
      setReviews((prev) =>
        prev.map((r) => (r.id === review.id ? { ...r, is_approved: newStatus } : r))
      );
      setMetrics((prev) => ({
        ...prev,
        approvedReviews: newStatus ? prev.approvedReviews + 1 : prev.approvedReviews - 1,
        pendingReviews: newStatus ? prev.pendingReviews - 1 : prev.pendingReviews + 1,
      }));
    }
  };

  // Bulk Actions
  const handleSelectAll = () => {
    if (selectedIds.length === filteredReviews.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredReviews.map((r) => r.id));
    }
  };

  const handleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBulkApprove = async (isApproved: boolean) => {
    if (selectedIds.length === 0) return;
    if (isReadOnlyPreview) {
      notifyReadOnlyAction('Bulk moderating customer reviews');
      return;
    }
    setIsBulkActing(true);
    const res = await bulkUpdateReviewApproval(selectedIds, isApproved);
    setIsBulkActing(false);

    if (res.error) {
      alert(`Bulk update error: ${res.error}`);
    } else {
      setReviews((prev) =>
        prev.map((r) => (selectedIds.includes(r.id) ? { ...r, is_approved: isApproved } : r))
      );
      setSelectedIds([]);
      loadReviews();
    }
  };

  // Safe Single Item Delete
  const handleDeleteReview = async (id: string) => {
    if (isReadOnlyPreview) {
      notifyReadOnlyAction('Deleting customer review');
      return;
    }
    if (!window.confirm('Are you sure you want to permanently delete this customer review? Tip: Hiding it via moderation is usually preferred.')) {
      return;
    }

    setDeletingId(id);
    const res = await deleteAdminReview(id);
    setDeletingId(null);

    if (res.error) {
      alert(`Error deleting review: ${res.error}`);
    } else {
      setReviews((prev) => prev.filter((r) => r.id !== id));
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      loadReviews();
    }
  };

  // Seed default heritage reviews if database is empty
  const handleSeedReviews = async () => {
    if (isReadOnlyPreview) {
      notifyReadOnlyAction('Seeding demo reviews');
      return;
    }
    if (!window.confirm('Seed authentic estate customer reviews from curated heritage products into Supabase?')) {
      return;
    }

    setIsSeeding(true);
    const res = await seedDefaultHeritageReviews();
    setIsSeeding(false);

    if (res.error) {
      alert(`Error seeding reviews: ${res.error}`);
    } else {
      alert(`Successfully seeded ${res.count} authentic customer reviews!`);
      loadReviews();
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner / Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 font-display flex items-center gap-2">
            <Star className="w-6 h-6 text-amber-600 fill-amber-500" />
            Customer Reviews & Moderation
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Approve, moderate, and inspect customer ratings, verified purchase badges, and culinary feedback.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {reviews.length === 0 && !loading && (
            <button
              onClick={handleSeedReviews}
              disabled={isSeeding}
              className="px-3 py-2 text-xs font-semibold bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-300 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
            >
              {isSeeding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-amber-600" />}
              <span>Seed Estate Reviews</span>
            </button>
          )}

          <button
            onClick={loadReviews}
            disabled={loading}
            className="p-2 text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl shadow-xs transition-colors"
            title="Refresh reviews"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-600' : ''}`} />
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-3.5 py-2 text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Review</span>
          </button>
        </div>
      </div>

      {/* Error alert if any */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        
        {/* Total Reviews */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
            Total Reviews
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-xl sm:text-2xl font-extrabold text-slate-900 font-display">
              {metrics.totalReviews}
            </span>
          </div>
          <span className="text-[11px] text-slate-400 mt-0.5 block">
            Across all estate spices
          </span>
        </div>

        {/* Pending Moderation */}
        <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/80 shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-800 block">
            Pending Moderation
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-xl sm:text-2xl font-extrabold text-amber-900 font-display">
              {metrics.pendingReviews}
            </span>
            {metrics.pendingReviews > 0 && (
              <span className="text-[10px] font-bold px-1.5 py-0.5 bg-amber-200/80 text-amber-900 rounded-full">
                Action Required
              </span>
            )}
          </div>
          <span className="text-[11px] text-amber-700/80 mt-0.5 block">
            Awaiting store approval
          </span>
        </div>

        {/* Approved & Live */}
        <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800 block">
            Approved & Live
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-xl sm:text-2xl font-extrabold text-emerald-900 font-display">
              {metrics.approvedReviews}
            </span>
          </div>
          <span className="text-[11px] text-emerald-700/80 mt-0.5 block">
            Visible to patrons
          </span>
        </div>

        {/* Average Rating */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
            Average Rating
          </span>
          <div className="flex items-center gap-1.5 mt-1">
            <Star className="w-5 h-5 fill-amber-400 text-amber-400 shrink-0" />
            <span className="text-xl sm:text-2xl font-extrabold text-slate-900 font-display">
              {metrics.averageRating > 0 ? metrics.averageRating : '—'}
            </span>
            <span className="text-xs text-slate-400">/ 5.0</span>
          </div>
          <span className="text-[11px] text-slate-400 mt-0.5 block">
            Storewide customer score
          </span>
        </div>

        {/* Verified Purchases */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs col-span-2 sm:col-span-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
            Verified Buyers
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-xl sm:text-2xl font-extrabold text-slate-900 font-display">
              {metrics.verifiedPurchases}
            </span>
            <span className="text-xs text-emerald-600 font-bold">
              {metrics.totalReviews > 0 ? `${Math.round((metrics.verifiedPurchases / metrics.totalReviews) * 100)}%` : '0%'}
            </span>
          </div>
          <span className="text-[11px] text-slate-400 mt-0.5 block">
            Confirmed order patrons
          </span>
        </div>

      </div>

      {/* Filters, Search & Bulk Actions */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
        
        {/* Top Status Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                statusFilter === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              All Reviews ({reviews.length})
            </button>

            <button
              onClick={() => setStatusFilter('pending')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                statusFilter === 'pending'
                  ? 'bg-amber-600 text-white'
                  : 'text-amber-700 bg-amber-50 hover:bg-amber-100'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Pending ({metrics.pendingReviews})</span>
            </button>

            <button
              onClick={() => setStatusFilter('approved')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                statusFilter === 'approved'
                  ? 'bg-emerald-600 text-white'
                  : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Approved & Live ({metrics.approvedReviews})</span>
            </button>

            <button
              onClick={() => setStatusFilter('hidden')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                statusFilter === 'hidden'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Hidden / Unapproved</span>
            </button>
          </div>

          <div className="text-xs text-slate-500 font-medium">
            Showing <strong>{filteredReviews.length}</strong> of {reviews.length} reviews
          </div>
        </div>

        {/* Detailed Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search reviewer, spice, comment..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
            />
          </div>

          {/* Product Filter */}
          <div>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
            >
              <option value="all">All Spice Products</option>
              {productOptions.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Star Rating Filter */}
          <div>
            <select
              value={starFilter === 'all' ? 'all' : String(starFilter)}
              onChange={(e) => setStarFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
            >
              <option value="all">All Star Ratings</option>
              <option value="5">⭐⭐⭐⭐⭐ (5 Stars)</option>
              <option value="4">⭐⭐⭐⭐ (4 Stars)</option>
              <option value="3">⭐⭐⭐ (3 Stars)</option>
              <option value="2">⭐⭐ (2 Stars)</option>
              <option value="1">⭐ (1 Star)</option>
            </select>
          </div>

          {/* Sort By */}
          <div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
              <option value="rating_desc">Sort: Highest Rating</option>
              <option value="rating_asc">Sort: Lowest Rating</option>
              <option value="helpful">Sort: Most Helpful</option>
            </select>
          </div>

        </div>

        {/* Bulk Action Bar (when selected) */}
        {selectedIds.length > 0 && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex flex-wrap items-center justify-between gap-3 animate-in fade-in duration-150">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-900">
              <CheckSquare className="w-4 h-4 text-amber-700" />
              <span>{selectedIds.length} review{selectedIds.length === 1 ? '' : 's'} selected</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleBulkApprove(true)}
                disabled={isBulkActing}
                className="px-3 py-1 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors flex items-center gap-1 shadow-xs"
              >
                {isBulkActing ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle2 className="w-3 h-3" />}
                <span>Approve Selected</span>
              </button>

              <button
                onClick={() => handleBulkApprove(false)}
                disabled={isBulkActing}
                className="px-3 py-1 text-xs font-semibold bg-amber-200 hover:bg-amber-300 text-amber-900 rounded-lg transition-colors flex items-center gap-1"
              >
                <XCircle className="w-3 h-3 text-amber-800" />
                <span>Hide Selected</span>
              </button>

              <button
                onClick={() => setSelectedIds([])}
                className="px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-amber-100/60 rounded-lg"
              >
                Clear Selection
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Reviews Table / List View */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        
        {loading ? (
          <div className="p-12 flex flex-col items-center justify-center space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
            <p className="text-xs text-slate-500 font-medium">
              Loading customer reviews and verification metrics...
            </p>
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <Star className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">
              No customer reviews found
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {searchQuery || statusFilter !== 'all' || starFilter !== 'all' || selectedProductId !== 'all'
                ? 'Try adjusting your search terms or filters.'
                : 'No reviews have been submitted yet. You can seed authentic heritage reviews or add one manually.'}
            </p>
            {reviews.length === 0 && (
              <div className="pt-2">
                <button
                  onClick={handleSeedReviews}
                  disabled={isSeeding}
                  className="px-4 py-2 text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white rounded-xl shadow-xs transition-colors"
                >
                  {isSeeding ? 'Seeding Reviews...' : 'Seed Authentic Reviews'}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/75 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 pl-4 pr-2 w-10">
                    <button
                      onClick={handleSelectAll}
                      className="text-slate-400 hover:text-slate-600 transition-colors"
                      title="Select all"
                    >
                      {selectedIds.length === filteredReviews.length && filteredReviews.length > 0 ? (
                        <CheckSquare className="w-4 h-4 text-amber-600" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                    </button>
                  </th>
                  <th className="py-3.5 px-3">Spice Product</th>
                  <th className="py-3.5 px-3">Reviewer & Rating</th>
                  <th className="py-3.5 px-3 max-w-md">Review Feedback</th>
                  <th className="py-3.5 px-3">Moderation Status</th>
                  <th className="py-3.5 px-3">Date</th>
                  <th className="py-3.5 pl-3 pr-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {filteredReviews.map((rev) => {
                  const isSelected = selectedIds.includes(rev.id);
                  const isToggling = togglingId === rev.id;
                  const isDeleting = deletingId === rev.id;

                  return (
                    <tr 
                      key={rev.id}
                      className={`hover:bg-slate-50/70 transition-colors ${isSelected ? 'bg-amber-50/30' : ''}`}
                    >
                      {/* Checkbox */}
                      <td className="py-4 pl-4 pr-2 align-top">
                        <button
                          onClick={() => handleSelectOne(rev.id)}
                          className="text-slate-400 hover:text-slate-600 mt-1"
                        >
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-amber-600" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>
                      </td>

                      {/* Product */}
                      <td className="py-4 px-3 align-top min-w-[160px]">
                        <div className="flex items-center gap-2.5">
                          {rev.product?.image_url ? (
                            <img
                              src={rev.product.image_url}
                              alt={rev.product.name}
                              className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-stone-100 flex items-center justify-center text-stone-400 shrink-0">
                              <Package className="w-5 h-5" />
                            </div>
                          )}
                          <div>
                            <p className="font-bold text-slate-900 leading-tight">
                              {rev.product?.name || rev.product_id}
                            </p>
                            {rev.product?.hindi_name && (
                              <p className="text-[11px] text-stone-500 font-serif">
                                {rev.product.hindi_name}
                              </p>
                            )}
                            <span className="text-[10px] text-slate-400 font-mono">
                              {rev.product_id}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Reviewer & Rating */}
                      <td className="py-4 px-3 align-top min-w-[170px]">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-slate-900">
                              {rev.author_name}
                            </span>
                            {rev.verified_purchase && (
                              <span 
                                className="inline-flex items-center text-emerald-600" 
                                title="Verified Purchase Order"
                              >
                                <ShieldCheck className="w-3.5 h-3.5" />
                              </span>
                            )}
                          </div>

                          {rev.location && (
                            <p className="text-[11px] text-slate-500">
                              {rev.location}
                            </p>
                          )}

                          {/* Star Rating Display */}
                          <div className="flex items-center gap-1 pt-0.5 text-amber-500">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-3 h-3 ${star <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`}
                              />
                            ))}
                            <span className="text-[11px] font-bold text-slate-700 ml-1">
                              {rev.rating}.0
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Review Content */}
                      <td className="py-4 px-3 align-top max-w-sm">
                        <div className="space-y-1.5">
                          {rev.title && (
                            <p className="font-bold text-slate-900 text-xs">
                              "{rev.title}"
                            </p>
                          )}
                          <p className="text-slate-600 text-xs line-clamp-2 leading-relaxed">
                            {rev.comment}
                          </p>

                          {rev.dish_cooked && (
                            <div className="flex items-center gap-1 text-[11px] text-amber-800 bg-amber-50/80 px-2 py-0.5 rounded-md w-fit border border-amber-200/50">
                              <Utensils className="w-3 h-3 text-amber-700" />
                              <span>Cooked: <strong>{rev.dish_cooked}</strong></span>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-3 align-top">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                          rev.is_approved
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : 'bg-amber-100 text-amber-800 border border-amber-200'
                        }`}>
                          {rev.is_approved ? (
                            <>
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>Approved</span>
                            </>
                          ) : (
                            <>
                              <Clock className="w-3 h-3 text-amber-600" />
                              <span>Pending / Hidden</span>
                            </>
                          )}
                        </span>
                      </td>

                      {/* Date */}
                      <td className="py-4 px-3 align-top text-[11px] text-slate-500 whitespace-nowrap">
                        {new Date(rev.created_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>

                      {/* Actions */}
                      <td className="py-4 pl-3 pr-4 align-top text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          
                          {/* Approve / Hide Toggle */}
                          <button
                            onClick={() => handleToggleApproval(rev)}
                            disabled={isToggling}
                            className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition-colors flex items-center gap-1 shadow-2xs ${
                              rev.is_approved
                                ? 'bg-white hover:bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600'
                            }`}
                            title={rev.is_approved ? 'Hide from public storefront' : 'Approve for public storefront'}
                          >
                            {isToggling ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : rev.is_approved ? (
                              <>
                                <XCircle className="w-3 h-3" />
                                <span>Hide</span>
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Approve</span>
                              </>
                            )}
                          </button>

                          {/* View Detail Modal */}
                          <button
                            onClick={() => setActiveDetailReview(rev)}
                            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
                            title="View full review and patron details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => handleDeleteReview(rev.id)}
                            disabled={isDeleting}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete review"
                          >
                            <Trash2 className="w-4 h-4" />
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

      {/* Detail Modal */}
      {activeDetailReview && (
        <AdminReviewDetailModal
          review={activeDetailReview}
          onClose={() => setActiveDetailReview(null)}
          onUpdated={(updated) => {
            if (updated) {
              setReviews((prev) =>
                prev.map((r) => (r.id === updated.id ? updated : r))
              );
              setActiveDetailReview(updated);
              setMetrics((prev) => ({
                ...prev,
                approvedReviews: updated.is_approved ? prev.approvedReviews + 1 : prev.approvedReviews - 1,
                pendingReviews: updated.is_approved ? prev.pendingReviews - 1 : prev.pendingReviews + 1,
              }));
            }
          }}
          onDeleted={(id) => {
            setReviews((prev) => prev.filter((r) => r.id !== id));
            setActiveDetailReview(null);
            loadReviews();
          }}
        />
      )}

      {/* Add Review Modal */}
      {isAddModalOpen && (
        <AdminReviewModal
          onClose={() => setIsAddModalOpen(false)}
          onSaved={() => {
            loadReviews();
          }}
        />
      )}

    </div>
  );
};
