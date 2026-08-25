import React, { useState, useEffect, useCallback } from 'react';
import { 
  Layers, 
  Plus, 
  Search, 
  RefreshCw, 
  Edit3, 
  Trash2, 
  Eye, 
  EyeOff, 
  AlertCircle, 
  CheckCircle2, 
  Sparkles, 
  Loader2,
  Image as ImageIcon,
  LayoutGrid,
  List,
  Filter,
  ArrowUpDown,
  Hash,
  PackageCheck
} from 'lucide-react';
import { 
  AdminCategoryRow, 
  fetchAdminCategories, 
  updateAdminCategory, 
  deleteAdminCategory,
  seedDefaultHeritageCategories
} from '../../lib/adminCategories';
import { AdminCategoryModal } from './AdminCategoryModal';
import { useAdminReadOnly } from './AdminReadOnlyContext';

type ViewMode = 'grid' | 'table';
type StatusFilter = 'all' | 'active' | 'inactive';
type SortOption = 'display_order_asc' | 'display_order_desc' | 'name_asc' | 'name_desc' | 'items_desc';

export const AdminCategories: React.FC = () => {
  const { isReadOnlyPreview, notifyReadOnlyAction } = useAdminReadOnly();
  const [categories, setCategories] = useState<AdminCategoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & Sorting
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('display_order_asc');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<AdminCategoryRow | null>(null);

  // Delete Confirmation State
  const [deletingCategory, setDeletingCategory] = useState<AdminCategoryRow | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Seed State
  const [isSeeding, setIsSeeding] = useState(false);

  // Feedback Alert
  const [actionFeedback, setActionFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await fetchAdminCategories();
    if (res.error) {
      setError(res.error);
    } else {
      setCategories(res.data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleToggleActive = async (category: AdminCategoryRow) => {
    if (isReadOnlyPreview) {
      notifyReadOnlyAction('Updating category status');
      return;
    }

    try {
      const newStatus = !category.is_active;
      const res = await updateAdminCategory(category.id, { is_active: newStatus });
      if (res.error) throw new Error(res.error);

      setCategories((prev) =>
        prev.map((c) => (c.id === category.id ? { ...c, is_active: newStatus } : c))
      );

      setActionFeedback({
        type: 'success',
        message: `Category "${category.name}" is now ${newStatus ? 'Active' : 'Inactive'}.`,
      });
      setTimeout(() => setActionFeedback(null), 3500);
      window.dispatchEvent(new CustomEvent('catalog_updated'));
    } catch (err: any) {
      setActionFeedback({
        type: 'error',
        message: err.message || 'Failed to update category status.',
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingCategory) return;
    if (isReadOnlyPreview) {
      notifyReadOnlyAction('Deleting category');
      setDeletingCategory(null);
      return;
    }

    setIsDeleting(true);
    try {
      const res = await deleteAdminCategory(deletingCategory.id);
      if (res.error) throw new Error(res.error);

      setCategories((prev) => prev.filter((c) => c.id !== deletingCategory.id));
      setActionFeedback({
        type: 'success',
        message: `Category "${deletingCategory.name}" was successfully removed.`,
      });
      setDeletingCategory(null);
      setTimeout(() => setActionFeedback(null), 3500);
      window.dispatchEvent(new CustomEvent('catalog_updated'));
    } catch (err: any) {
      setActionFeedback({
        type: 'error',
        message: err.message || 'Could not delete category.',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSeedDefaults = async () => {
    if (isReadOnlyPreview) {
      notifyReadOnlyAction('Seeding categories into database');
      return;
    }

    setIsSeeding(true);
    try {
      const res = await seedDefaultHeritageCategories();
      if (res.error) throw new Error(res.error);

      setActionFeedback({
        type: 'success',
        message: `Successfully seeded ${res.count} Heritage spice taxonomies into Supabase.`,
      });
      setTimeout(() => setActionFeedback(null), 4000);
      await loadCategories();
      window.dispatchEvent(new CustomEvent('catalog_updated'));
    } catch (err: any) {
      setActionFeedback({
        type: 'error',
        message: err.message || 'Failed to seed categories.',
      });
    } finally {
      setIsSeeding(false);
    }
  };

  // Filter & Sort computation
  const filteredCategories = categories
    .filter((c) => {
      // Status filter
      if (statusFilter === 'active' && !c.is_active) return false;
      if (statusFilter === 'inactive' && c.is_active) return false;

      // Search filter
      const q = searchQuery.toLowerCase().trim();
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        (c.hindi_name && c.hindi_name.toLowerCase().includes(q)) ||
        c.id.toLowerCase().includes(q) ||
        (c.description && c.description.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => {
      if (sortBy === 'display_order_asc') {
        return (a.display_order ?? 0) - (b.display_order ?? 0);
      }
      if (sortBy === 'display_order_desc') {
        return (b.display_order ?? 0) - (a.display_order ?? 0);
      }
      if (sortBy === 'name_asc') {
        return a.name.localeCompare(b.name);
      }
      if (sortBy === 'name_desc') {
        return b.name.localeCompare(a.name);
      }
      if (sortBy === 'items_desc') {
        const countA = a.live_product_count ?? a.item_count ?? 0;
        const countB = b.live_product_count ?? b.item_count ?? 0;
        return countB - countA;
      }
      return 0;
    });

  const activeCount = categories.filter((c) => c.is_active).length;
  const inactiveCount = categories.length - activeCount;

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold text-slate-900 font-serif">Categories & Taxonomies</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
              {categories.length} Collections
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Manage spice collections, vernacular titles, display sequence, and storefront visibility.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {categories.length === 0 && !loading && (
            <button
              onClick={handleSeedDefaults}
              disabled={isSeeding}
              className="px-3.5 py-2.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-semibold rounded-xl text-xs flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
              title="Populate standard 6 Heritage spice categories"
            >
              {isSeeding ? <Loader2 className="w-4 h-4 animate-spin text-amber-600" /> : <Sparkles className="w-4 h-4 text-amber-600" />}
              <span>{isSeeding ? 'Seeding...' : 'Seed Heritage Taxonomies'}</span>
            </button>
          )}

          <button
            onClick={loadCategories}
            disabled={loading}
            className="p-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-medium border border-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            title="Refresh Categories"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-600' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            onClick={() => {
              setEditingCategory(null);
              setIsModalOpen(true);
            }}
            className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl text-xs flex items-center gap-2 transition-all shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Category</span>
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
          <span className="font-medium">{actionFeedback.message}</span>
        </div>
      )}

      {/* Search, Filter, Sort & View Controls */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-3.5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search categories by name, Hindi title, slug ID, or description..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            {/* Status Filter Buttons */}
            <div className="flex items-center p-0.5 bg-slate-100 rounded-xl border border-slate-200 text-xs">
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                  statusFilter === 'all'
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All ({categories.length})
              </button>
              <button
                onClick={() => setStatusFilter('active')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                  statusFilter === 'active'
                    ? 'bg-white text-emerald-800 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Active ({activeCount})
              </button>
              <button
                onClick={() => setStatusFilter('inactive')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                  statusFilter === 'inactive'
                    ? 'bg-white text-slate-800 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Inactive ({inactiveCount})
              </button>
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-transparent text-xs font-medium text-slate-700 focus:outline-hidden cursor-pointer"
              >
                <option value="display_order_asc">Display Order (0 → 9)</option>
                <option value="display_order_desc">Display Order (9 → 0)</option>
                <option value="name_asc">Name (A → Z)</option>
                <option value="name_desc">Name (Z → A)</option>
                <option value="items_desc">Products Count (High → Low)</option>
              </select>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center p-0.5 bg-slate-100 rounded-xl border border-slate-200">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'grid' ? 'bg-white text-amber-600 shadow-xs' : 'text-slate-400 hover:text-slate-700'
                }`}
                title="Grid View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'table' ? 'bg-white text-amber-600 shadow-xs' : 'text-slate-400 hover:text-slate-700'
                }`}
                title="Table View"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Categories Content */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-56 bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs" />
          ))}
        </div>
      ) : error ? (
        <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl space-y-3 text-rose-900">
          <div className="flex items-center gap-2 font-bold text-rose-800">
            <AlertCircle className="w-5 h-5" />
            <span>Error Loading Categories</span>
          </div>
          <p className="text-xs text-rose-700">{error}</p>
          <button
            onClick={loadCategories}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
          >
            Retry Query
          </button>
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="p-12 text-center bg-white border border-slate-200 rounded-2xl space-y-4 shadow-2xs">
          <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 mx-auto">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">No Categories Found</h3>
            <p className="text-xs text-slate-500 mt-1">
              {searchQuery
                ? `No categories match "${searchQuery}" with status "${statusFilter}".`
                : 'No categories currently exist in the database.'}
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2">
            {!searchQuery && (
              <button
                onClick={handleSeedDefaults}
                disabled={isSeeding}
                className="px-4 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-semibold rounded-xl text-xs inline-flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {isSeeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-amber-600" />}
                <span>Seed Heritage Taxonomies</span>
              </button>
            )}
            <button
              onClick={() => {
                setEditingCategory(null);
                setIsModalOpen(true);
              }}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl text-xs inline-flex items-center gap-2 transition-all cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Create Custom Category</span>
            </button>
          </div>
        </div>
      ) : viewMode === 'grid' ? (
        /* GRID VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCategories.map((category) => {
            const productCount = category.live_product_count ?? category.item_count ?? 0;
            return (
              <div
                key={category.id}
                className={`bg-white border rounded-2xl overflow-hidden transition-all duration-200 flex flex-col justify-between shadow-2xs ${
                  category.is_active
                    ? 'border-slate-200 hover:border-amber-400 hover:shadow-md'
                    : 'border-dashed border-slate-300 opacity-75 bg-slate-50'
                }`}
              >
                {/* Image & Top Badges */}
                <div>
                  <div className="relative h-36 w-full bg-slate-100 overflow-hidden">
                    {category.image_url ? (
                      <img
                        src={category.image_url}
                        alt={category.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400 bg-slate-100">
                        <ImageIcon className="w-8 h-8 opacity-40" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 via-transparent to-black/30" />
                    
                    {/* Order & Status Badges */}
                    <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded-md bg-white/90 backdrop-blur-xs border border-slate-200 text-[10px] font-mono text-slate-800 font-semibold shadow-2xs">
                        Order #{category.display_order ?? 0}
                      </span>

                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold flex items-center gap-1 shadow-2xs ${
                          category.is_active
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border border-slate-300'
                        }`}
                      >
                        {category.is_active ? <Eye className="w-3 h-3 text-emerald-600" /> : <EyeOff className="w-3 h-3 text-slate-500" />}
                        <span>{category.is_active ? 'Active' : 'Hidden'}</span>
                      </span>
                    </div>

                    {/* Slug & Product Count Badges on Image Bottom */}
                    <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded bg-black/60 backdrop-blur-xs text-[10px] text-white font-mono">
                        slug: {category.id}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-amber-500/90 text-[10px] text-white font-semibold flex items-center gap-1 shadow-2xs">
                        <PackageCheck className="w-3 h-3" />
                        <span>{productCount} {productCount === 1 ? 'Product' : 'Products'}</span>
                      </span>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-4 space-y-2">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 font-serif flex items-baseline gap-2">
                        <span>{category.name}</span>
                        {category.hindi_name && (
                          <span className="text-xs text-amber-700 font-normal font-serif">
                            ({category.hindi_name})
                          </span>
                        )}
                      </h3>
                    </div>

                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {category.description || 'No description provided for this collection.'}
                    </p>
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="px-4 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between mt-2">
                  <button
                    onClick={() => handleToggleActive(category)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer border ${
                      category.is_active
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                        : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                    }`}
                    title={category.is_active ? 'Click to deactivate' : 'Click to activate'}
                  >
                    {category.is_active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    <span>{category.is_active ? 'Visible' : 'Inactive'}</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        setEditingCategory(category);
                        setIsModalOpen(true);
                      }}
                      className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors cursor-pointer shadow-2xs"
                      title="Edit Category"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeletingCategory(category)}
                      className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors cursor-pointer"
                      title="Delete Category"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE VIEW */
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3 px-4">Image</th>
                  <th className="py-3 px-4">Category / Slug</th>
                  <th className="py-3 px-4">Hindi Name</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4 text-center">Products</th>
                  <th className="py-3 px-4 text-center">Order</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCategories.map((category) => {
                  const productCount = category.live_product_count ?? category.item_count ?? 0;
                  return (
                    <tr key={category.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Image Thumbnail */}
                      <td className="py-3 px-4">
                        <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                          {category.image_url ? (
                            <img
                              src={category.image_url}
                              alt={category.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src =
                                  'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=200&q=80';
                              }}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-400">
                              <ImageIcon className="w-4 h-4" />
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Name & Slug */}
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 font-serif text-sm">
                          {category.name}
                        </div>
                        <div className="text-[11px] font-mono text-slate-400">
                          id: {category.id}
                        </div>
                      </td>

                      {/* Hindi Name */}
                      <td className="py-3 px-4 font-serif text-slate-800 text-sm">
                        {category.hindi_name || <span className="text-slate-400 italic text-xs">—</span>}
                      </td>

                      {/* Description Snippet */}
                      <td className="py-3 px-4 max-w-xs truncate text-slate-500">
                        {category.description || <span className="text-slate-400 italic">—</span>}
                      </td>

                      {/* Product Count */}
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                          {productCount}
                        </span>
                      </td>

                      {/* Display Order */}
                      <td className="py-3 px-4 text-center font-mono font-semibold text-slate-700">
                        #{category.display_order ?? 0}
                      </td>

                      {/* Status Toggle Switch */}
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => handleToggleActive(category)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer border ${
                            category.is_active
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                              : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                          }`}
                        >
                          {category.is_active ? <Eye className="w-3 h-3 text-emerald-600" /> : <EyeOff className="w-3 h-3 text-slate-500" />}
                          <span>{category.is_active ? 'Active' : 'Inactive'}</span>
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => {
                              setEditingCategory(category);
                              setIsModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors cursor-pointer shadow-2xs"
                            title="Edit Category"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeletingCategory(category)}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors cursor-pointer"
                            title="Delete Category"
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
        </div>
      )}

      {/* Add / Edit Category Modal */}
      <AdminCategoryModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingCategory(null);
        }}
        onSaved={loadCategories}
        category={editingCategory}
      />

      {/* Safe Delete Confirmation Dialog */}
      {deletingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
              <Trash2 className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-base font-bold text-slate-900 font-serif">
                Delete Category "{deletingCategory.name}"?
              </h3>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                Are you sure you want to permanently delete this category taxonomy from Supabase? If any products in the catalog are currently assigned to this category, deletion will be blocked to protect catalog integrity.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeletingCategory(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-medium transition-colors cursor-pointer border border-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl text-xs flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 shadow-xs"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    <span>Confirm Delete</span>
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
