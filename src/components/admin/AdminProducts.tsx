import React, { useState, useEffect, useCallback } from 'react';
import { 
  Package, 
  Plus, 
  Search, 
  RefreshCw, 
  Edit3, 
  Eye, 
  EyeOff, 
  AlertCircle, 
  CheckCircle2, 
  Sparkles, 
  Flame, 
  Layers, 
  Filter, 
  Loader2,
  Image as ImageIcon,
  Tag,
  MapPin,
  Calendar,
  IndianRupee,
  Star,
  Check
} from 'lucide-react';
import { 
  AdminProductRow, 
  AdminCategoryRow, 
  fetchAdminProducts, 
  fetchAdminCategories, 
  updateAdminProduct 
} from '../../lib/adminCatalog';
import { AdminProductModal } from './AdminProductModal';
import { useAdminReadOnly } from './AdminReadOnlyContext';

export const AdminProducts: React.FC = () => {
  const { isReadOnlyPreview, notifyReadOnlyAction } = useAdminReadOnly();
  const [products, setProducts] = useState<AdminProductRow[]>([]);
  const [categories, setCategories] = useState<AdminCategoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProductRow | null>(null);

  // Safe Deactivation Confirmation State
  const [deactivatingProduct, setDeactivatingProduct] = useState<AdminProductRow | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Action Feedback Alert
  const [actionFeedback, setActionFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);

    const [catRes, prodRes] = await Promise.all([
      fetchAdminCategories(),
      fetchAdminProducts({
        categoryId: selectedCategory,
        status: statusFilter,
        search: searchQuery,
      }),
    ]);

    if (catRes.error) {
      console.warn('Error loading categories:', catRes.error);
    } else {
      setCategories(catRes.data);
    }

    if (prodRes.error) {
      setError(prodRes.error);
    } else {
      setProducts(prodRes.data);
    }

    setLoading(false);
  }, [selectedCategory, statusFilter, searchQuery]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleToggleActiveClick = (product: AdminProductRow) => {
    if (product.is_active) {
      // Prompt safe confirmation before deactivating
      setDeactivatingProduct(product);
    } else {
      // Activating can be done immediately
      performStatusUpdate(product, true);
    }
  };

  const performStatusUpdate = async (product: AdminProductRow, newStatus: boolean) => {
    if (isReadOnlyPreview) {
      notifyReadOnlyAction('Updating product status');
      setDeactivatingProduct(null);
      return;
    }

    setIsUpdatingStatus(true);
    try {
      const res = await updateAdminProduct(product.id, { is_active: newStatus });
      if (res.error) throw new Error(res.error);

      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, is_active: newStatus } : p))
      );

      setActionFeedback({
        type: 'success',
        message: `Product "${product.name}" is now ${newStatus ? 'Active on Storefront' : 'Deactivated & Hidden'}.`,
      });
      setDeactivatingProduct(null);
      setTimeout(() => setActionFeedback(null), 3500);

      // Notify storefront to refresh product catalog immediately
      window.dispatchEvent(new CustomEvent('catalog_updated'));
    } catch (err: any) {
      setActionFeedback({
        type: 'error',
        message: err.message || 'Failed to update product status.',
      });
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const getCategoryName = (catId: string | null) => {
    if (!catId) return 'Uncategorized';
    const found = categories.find((c) => c.id === catId);
    return found ? found.name : catId;
  };

  const formatDate = (isoString?: string) => {
    if (!isoString) return '';
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 font-serif">Products & Spice Catalog</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold">
              {products.length} Products
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Manage single-origin whole spices, cold stone-ground blends, pricing tiers, and culinary profiles.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={loadData}
            disabled={loading}
            className="p-2.5 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-medium border border-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-2xs"
            title="Refresh Products"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-600' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            onClick={() => {
              setEditingProduct(null);
              setIsModalOpen(true);
            }}
            className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-xs flex items-center gap-2 transition-all shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Action Feedback Alert */}
      {actionFeedback && (
        <div
          className={`p-3.5 rounded-xl text-xs flex items-center gap-2.5 border transition-all ${
            actionFeedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {actionFeedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{actionFeedback.message}</span>
        </div>
      )}

      {/* Search & Filter Controls */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs grid grid-cols-1 sm:grid-cols-12 gap-3">
        {/* Search */}
        <div className="sm:col-span-6 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, Hindi name, terroir, or ID..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden transition-colors"
          />
        </div>

        {/* Category Filter */}
        <div className="sm:col-span-3">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 rounded-xl text-xs text-slate-900 focus:outline-hidden transition-colors"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div className="sm:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 rounded-xl text-xs text-slate-900 focus:outline-hidden transition-colors"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Products Only</option>
            <option value="inactive">Deactivated Only</option>
          </select>
        </div>
      </div>

      {/* Products Content */}
      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-24 bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs" />
          ))}
        </div>
      ) : error ? (
        <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl space-y-3 text-rose-900">
          <div className="flex items-center gap-2 font-bold text-rose-800">
            <AlertCircle className="w-5 h-5" />
            <span>Error Loading Products</span>
          </div>
          <p className="text-xs text-rose-700">{error}</p>
          <button
            onClick={loadData}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer shadow-2xs"
          >
            Retry Query
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="p-12 text-center bg-white border border-slate-200 rounded-2xl space-y-4 shadow-2xs">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 mx-auto">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">No Products Found</h3>
            <p className="text-xs text-slate-500 mt-1">
              {searchQuery || selectedCategory !== 'all' || statusFilter !== 'all'
                ? 'No spice products match your active search and filter criteria.'
                : 'Your spice inventory catalog is currently empty.'}
            </p>
          </div>
          {(searchQuery || selectedCategory !== 'all' || statusFilter !== 'all') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setStatusFilter('all');
              }}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-amber-700 border border-slate-200 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-all cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {products.map((product) => {
            const variants = product.product_variants || [];
            const prices = variants.map((v) => Number(v.price)).filter((p) => !isNaN(p) && p >= 0);
            const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
            const maxPrice = prices.length > 0 ? Math.max(...prices) : 0;

            return (
              <div
                key={product.id}
                className={`bg-white border rounded-2xl p-4 transition-all duration-200 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  product.is_active
                    ? 'border-slate-200 hover:border-amber-400/80 shadow-2xs'
                    : 'border-dashed border-slate-200 opacity-60 bg-slate-50'
                }`}
              >
                {/* Product Snapshot Info */}
                <div className="flex items-center gap-4 min-w-0">
                  {/* Thumbnail Image */}
                  <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                    {product.images?.main ? (
                      <img
                        src={product.images.main}
                        alt={product.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=300&q=80';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400">
                        <ImageIcon className="w-6 h-6 opacity-40" />
                      </div>
                    )}
                    {product.spice_level && product.spice_level > 0 && (
                      <div className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-slate-900/80 backdrop-blur-xs flex items-center gap-0.5 text-[9px] font-bold text-amber-300">
                        <Flame className="w-2.5 h-2.5 text-amber-400 fill-current" />
                        <span>{product.spice_level}</span>
                      </div>
                    )}
                  </div>

                  {/* Text Details */}
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 font-serif truncate">
                        {product.name}
                      </h3>
                      {product.hindi_name && (
                        <span className="text-xs text-amber-700 font-serif shrink-0 font-medium">
                          ({product.hindi_name})
                        </span>
                      )}
                      {product.badge && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-[10px] text-amber-800 font-semibold">
                          {product.badge}
                        </span>
                      )}
                      {product.is_bestseller && (
                        <span className="px-1.5 py-0.5 rounded-md bg-amber-50 border border-amber-300 text-[10px] font-bold text-amber-800 flex items-center gap-0.5">
                          <Sparkles className="w-2.5 h-2.5 text-amber-600" />
                          <span>Bestseller</span>
                        </span>
                      )}
                      {product.is_featured && (
                        <span className="px-1.5 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-[10px] font-medium text-slate-700 flex items-center gap-0.5">
                          <Star className="w-2.5 h-2.5 text-amber-600" />
                          <span>Featured</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
                      <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-[10px] font-medium text-slate-700">
                        {getCategoryName(product.category_id)}
                      </span>
                      <span className="flex items-center gap-1 text-[11px] text-slate-600">
                        <MapPin className="w-3 h-3 text-amber-600" />
                        <span>{product.origin_region}</span>
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="font-mono text-[10px] text-slate-400">slug: {product.id}</span>
                      {product.updated_at && (
                        <>
                          <span className="text-slate-300 hidden sm:inline">•</span>
                          <span className="text-[10px] text-slate-400 hidden sm:inline">
                            Updated: {formatDate(product.updated_at)}
                          </span>
                        </>
                      )}
                    </div>

                    <p className="text-xs text-slate-500 line-clamp-1">
                      {product.tagline || product.description}
                    </p>
                  </div>
                </div>

                {/* Right Side: Pricing & Variants & Actions */}
                <div className="flex items-center justify-between md:justify-end gap-4 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
                  {/* Pricing / Variants summary */}
                  <div className="text-left md:text-right">
                    <div className="text-xs sm:text-sm font-bold text-slate-900 flex items-center md:justify-end">
                      <span>
                        {prices.length > 0 ? (
                          minPrice === maxPrice ? `₹${minPrice}` : `₹${minPrice} - ₹${maxPrice}`
                        ) : (
                          'No variants'
                        )}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {variants.length} packaging variant{variants.length === 1 ? '' : 's'}
                    </div>
                  </div>

                  {/* Active / Inactive Status Action */}
                  <button
                    onClick={() => handleToggleActiveClick(product)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                      product.is_active
                        ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200 border border-slate-200'
                    }`}
                    title={product.is_active ? 'Click to deactivate product' : 'Click to activate product'}
                  >
                    {product.is_active ? (
                      <>
                        <Eye className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Active</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                        <span>Hidden</span>
                      </>
                    )}
                  </button>

                  {/* Edit Action Button */}
                  <button
                    onClick={() => {
                      setEditingProduct(product);
                      setIsModalOpen(true);
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-200 transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-medium shadow-2xs"
                    title="Edit Product"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-amber-600" />
                    <span>Edit</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Product Modal */}
      <AdminProductModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingProduct(null);
        }}
        onSaved={loadData}
        product={editingProduct}
        categories={categories}
      />

      {/* Safe Deactivation Confirmation Modal */}
      {deactivatingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
              <EyeOff className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-base font-bold text-slate-900 font-serif">
                Deactivate "{deactivatingProduct.name}"?
              </h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                Deactivating this spice product will immediately hide it from the public customer storefront.
              </p>
              <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 space-y-1">
                <div className="flex items-center gap-1.5 text-slate-800">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Packaging variants and pricing data remain preserved.</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-800">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Historical customer orders will not be affected.</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-800">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>You can re-activate this product anytime with one click.</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={() => setDeactivatingProduct(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-medium transition-colors cursor-pointer"
              >
                Keep Active
              </button>
              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={() => performStatusUpdate(deactivatingProduct, false)}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-xs flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 shadow-2xs"
              >
                {isUpdatingStatus ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Updating...</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="w-4 h-4" />
                    <span>Confirm Deactivation</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
