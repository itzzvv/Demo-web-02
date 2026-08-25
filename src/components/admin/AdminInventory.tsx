import React, { useState, useEffect, useCallback } from 'react';
import { 
  Boxes, 
  Search, 
  RefreshCw, 
  AlertTriangle, 
  CheckCircle2, 
  Loader2, 
  AlertCircle, 
  Package, 
  Plus, 
  Save, 
  Layers,
  ArrowUpRight,
  ShieldCheck,
  HelpCircle
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { 
  AdminInventoryRow, 
  fetchAdminInventoryList, 
  initializeVariantInventory, 
  updateInventoryStock 
} from '../../lib/adminCatalog';
import { useAdminReadOnly } from './AdminReadOnlyContext';

export const AdminInventory: React.FC = () => {
  const { isReadOnlyPreview, notifyReadOnlyAction } = useAdminReadOnly();
  const [items, setItems] = useState<AdminInventoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'uninitialized' | 'low_stock' | 'in_stock'>('all');

  // Inline editing / modal state
  const [editingItem, setEditingItem] = useState<{
    variant_id: string;
    variant_name: string;
    product_name: string;
    is_missing: boolean;
    stock_quantity: number | '';
    low_stock_threshold: number | '';
  } | null>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [isRestrictedMode, setIsRestrictedMode] = useState(false);

  const loadInventory = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await fetchAdminInventoryList();
    if (res.error) {
      setError(res.error);
    } else {
      setItems(res.data);
      setIsRestrictedMode(Boolean(res.isRestricted));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  // Filter items
  const filteredItems = items.filter((item) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = 
      !q || 
      item.product_name.toLowerCase().includes(q) ||
      item.product_id.toLowerCase().includes(q) ||
      item.weight.toLowerCase().includes(q) ||
      item.variant_id.toLowerCase().includes(q) ||
      (item.sku && item.sku.toLowerCase().includes(q));

    if (!matchesSearch) return false;

    if (statusFilter === 'uninitialized') {
      return item.inventory_record_exists === false;
    }
    if (statusFilter === 'low_stock') {
      return item.inventory_record_exists && (item.stock_quantity - item.reserved_quantity) <= item.low_stock_threshold;
    }
    if (statusFilter === 'in_stock') {
      return item.inventory_record_exists && (item.stock_quantity - item.reserved_quantity) > item.low_stock_threshold;
    }

    return true;
  });

  const uninitializedCount = items.filter((i) => !i.inventory_record_exists).length;
  const lowStockCount = items.filter((i) => i.inventory_record_exists && (i.stock_quantity - i.reserved_quantity) <= i.low_stock_threshold).length;

  const handleOpenInitModal = (item: AdminInventoryRow) => {
    setEditingItem({
      variant_id: item.variant_id,
      variant_name: item.weight,
      product_name: item.product_name,
      is_missing: !item.inventory_record_exists,
      stock_quantity: item.inventory_record_exists ? item.stock_quantity : '',
      low_stock_threshold: item.low_stock_threshold || 10,
    });
  };

  const handleSaveStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    if (isReadOnlyPreview) {
      notifyReadOnlyAction('Updating inventory stock counts');
      setEditingItem(null);
      return;
    }

    if (editingItem.stock_quantity === '') {
      setFeedback({ type: 'error', message: 'Please enter the actual physical shelf count before saving.' });
      return;
    }

    const numStock = Number(editingItem.stock_quantity);
    const numLowStock = Number(editingItem.low_stock_threshold);

    if (isNaN(numStock) || numStock < 0) {
      setFeedback({ type: 'error', message: 'Stock quantity must be a non-negative integer (0 or greater).' });
      return;
    }

    setIsSaving(true);
    setFeedback(null);

    try {
      if (editingItem.is_missing) {
        // Initialize the missing inventory record
        const res = await initializeVariantInventory(
          editingItem.variant_id,
          numStock,
          isNaN(numLowStock) ? 10 : numLowStock
        );
        if (res.error) throw new Error(res.error);
        setFeedback({
          type: 'success',
          message: `Inventory initialized for ${editingItem.product_name} (${editingItem.variant_name}) with ${numStock} units.`,
        });
      } else {
        // Update existing inventory row
        const res = await updateInventoryStock(
          editingItem.variant_id,
          numStock,
          isNaN(numLowStock) ? 10 : numLowStock
        );
        if (res.error) throw new Error(res.error);
        setFeedback({
          type: 'success',
          message: `Stock quantity updated for ${editingItem.product_name} (${editingItem.variant_name}).`,
        });
      }

      setEditingItem(null);
      await loadInventory();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to save inventory.' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200 p-5 rounded-2xl shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
            <Boxes className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 font-serif">Inventory & Warehouse Stock</h1>
            <p className="text-xs text-slate-500">
              Track real-time stock levels, available vs reserved quantities, and safety stock thresholds.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadInventory}
            disabled={loading}
            className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-amber-600' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="p-3.5 rounded-xl border bg-rose-50 border-rose-200 text-rose-800 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={() => setError(null)}
            className="text-[10px] uppercase font-bold hover:underline opacity-80 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Restricted Mode Info Notice */}
      {isRestrictedMode && (
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-start gap-3 text-xs text-slate-700">
          <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold text-slate-900">Live Catalog Availability View Active</div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Variant availability is currently synced with the PostgreSQL <code className="font-mono text-amber-700 bg-amber-50 px-1 py-0.5 rounded">product_variant_availability</code> view. Direct warehouse shelf adjustments on <code className="font-mono text-amber-700 bg-amber-50 px-1 py-0.5 rounded">public.inventory</code> table require database role privileges (<code className="font-mono text-amber-700 bg-amber-50 px-1 py-0.5 rounded">GRANT SELECT, INSERT, UPDATE ON public.inventory TO authenticated;</code>).
            </p>
          </div>
        </div>
      )}

      {/* Uninitialized Warning Banner if any variants have no inventory */}
      {uninitializedCount > 0 && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-amber-900 text-xs">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-amber-900">
                {uninitializedCount} Product Variant{uninitializedCount === 1 ? '' : 's'} Require Initial Stock
              </div>
              <p className="text-amber-800/80 text-[11px] mt-0.5">
                These variants exist in the catalog but have not yet been assigned a warehouse inventory record. Click "Initialize Stock" to enter actual stock quantities.
              </p>
            </div>
          </div>
          <button
            onClick={() => setStatusFilter('uninitialized')}
            className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-semibold shrink-0 cursor-pointer shadow-2xs"
          >
            View Uninitialized ({uninitializedCount})
          </button>
        </div>
      )}

      {/* Action Feedback Alert */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center justify-between gap-3 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            onClick={() => setFeedback(null)}
            className="text-[10px] uppercase font-bold hover:underline opacity-80 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search variant, product, or SKU..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden shadow-2xs"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 border border-slate-200 rounded-xl self-stretch sm:self-auto overflow-x-auto">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
              statusFilter === 'all'
                ? 'bg-white text-slate-900 shadow-2xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Variants ({items.length})
          </button>
          <button
            onClick={() => setStatusFilter('uninitialized')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer shrink-0 flex items-center gap-1 ${
              statusFilter === 'uninitialized'
                ? 'bg-amber-50 text-amber-800 border border-amber-200 shadow-2xs'
                : 'text-slate-600 hover:text-amber-700'
            }`}
          >
            <span>Needs Init</span>
            {uninitializedCount > 0 && (
              <span className="px-1.5 py-0.2 bg-amber-200 text-amber-900 rounded-full text-[10px]">
                {uninitializedCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setStatusFilter('low_stock')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
              statusFilter === 'low_stock'
                ? 'bg-rose-50 text-rose-800 border border-rose-200 shadow-2xs'
                : 'text-slate-600 hover:text-rose-700'
            }`}
          >
            Low Stock ({lowStockCount})
          </button>
          <button
            onClick={() => setStatusFilter('in_stock')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
              statusFilter === 'in_stock'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 shadow-2xs'
                : 'text-slate-600 hover:text-emerald-700'
            }`}
          >
            In Stock
          </button>
        </div>
      </div>

      {/* Inventory Table */}
      {loading ? (
        <div className="p-12 text-center bg-white border border-slate-200 rounded-2xl space-y-3 shadow-2xs">
          <Loader2 className="w-6 h-6 text-amber-600 animate-spin mx-auto" />
          <p className="text-xs text-slate-500">Loading live inventory records from Supabase...</p>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="p-12 text-center bg-white border border-slate-200 rounded-2xl space-y-3 shadow-2xs">
          <Boxes className="w-10 h-10 text-slate-300 mx-auto" />
          <div className="text-sm font-bold text-slate-900">No Inventory Items Found</div>
          <p className="text-xs text-slate-500">No variants matched the current search or filter criteria.</p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-mono text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">Product & Variant</th>
                  <th className="py-3.5 px-4 font-semibold">Price / MRP</th>
                  <th className="py-3.5 px-4 font-semibold">Total Stock</th>
                  <th className="py-3.5 px-4 font-semibold">Reserved</th>
                  <th className="py-3.5 px-4 font-semibold">Available</th>
                  <th className="py-3.5 px-4 font-semibold">Threshold</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.map((item) => {
                  const hasRecord = item.inventory_record_exists;
                  const available = hasRecord ? item.stock_quantity - item.reserved_quantity : 0;
                  const isLow = hasRecord && available <= item.low_stock_threshold;
                  const isOut = hasRecord && available <= 0;

                  return (
                    <tr 
                      key={item.variant_id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        !hasRecord ? 'bg-amber-50/40' : ''
                      }`}
                    >
                      {/* Product & Variant */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 font-serif">{item.product_name}</div>
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
                          <span className="px-1.5 py-0.2 bg-slate-100 rounded text-slate-700 font-medium">
                            {item.weight}
                          </span>
                          {item.sku && (
                            <span className="font-mono text-[10px] text-slate-400">
                              SKU: {item.sku}
                            </span>
                          )}
                        </div>
                        <div className="font-mono text-[9px] text-slate-400 mt-0.5 truncate max-w-xs">
                          {item.variant_id}
                        </div>
                      </td>

                      {/* Price / MRP */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900">₹{item.price}</div>
                        <div className="text-[10px] text-slate-400 line-through">₹{item.mrp}</div>
                      </td>

                      {/* Total Stock */}
                      <td className="py-3.5 px-4 font-mono font-bold">
                        {hasRecord ? (
                          <span className="text-slate-900 text-sm">{item.stock_quantity}</span>
                        ) : (
                          <span className="text-amber-600 italic text-[11px]">Unset</span>
                        )}
                      </td>

                      {/* Reserved */}
                      <td className="py-3.5 px-4 font-mono text-slate-500">
                        {hasRecord ? item.reserved_quantity : '-'}
                      </td>

                      {/* Available */}
                      <td className="py-3.5 px-4 font-mono font-bold">
                        {hasRecord ? (
                          <span className={isOut ? 'text-rose-600' : isLow ? 'text-amber-600' : 'text-emerald-600'}>
                            {available}
                          </span>
                        ) : (
                          <span className="text-amber-600 text-[11px]">-</span>
                        )}
                      </td>

                      {/* Threshold */}
                      <td className="py-3.5 px-4 font-mono text-slate-500">
                        {hasRecord ? item.low_stock_threshold : 10}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        {!hasRecord ? (
                          <span className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold inline-flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3 text-amber-600" />
                            <span>Missing Record</span>
                          </span>
                        ) : isOut ? (
                          <span className="px-2 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-800 text-[10px] font-bold inline-flex items-center gap-1">
                            <span>Out of Stock</span>
                          </span>
                        ) : isLow ? (
                          <span className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-medium inline-flex items-center gap-1">
                            <span>Low Stock</span>
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-medium inline-flex items-center gap-1">
                            <span>In Stock</span>
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        {!hasRecord ? (
                          <button
                            onClick={() => handleOpenInitModal(item)}
                            className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Initialize Stock</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => handleOpenInitModal(item)}
                            className="px-3 py-1 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                          >
                            Adjust Stock
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Initialize or Update Stock */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
                  <Boxes className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 font-serif">
                    {editingItem.is_missing ? 'Initialize Variant Stock' : 'Adjust Inventory Stock'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {editingItem.product_name} • {editingItem.variant_name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEditingItem(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveStock} className="space-y-4 pt-2">
              <div className="space-y-1">
                <label className="block text-[11px] uppercase font-semibold text-slate-700">
                  Actual Warehouse Stock Quantity <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={editingItem.stock_quantity}
                  onChange={(e) =>
                    setEditingItem((prev) =>
                      prev ? { ...prev, stock_quantity: e.target.value === '' ? '' : parseInt(e.target.value, 10) } : null
                    )
                  }
                  placeholder="Enter actual physical units (e.g. 20, 100)"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl text-sm text-slate-900 focus:outline-hidden font-mono"
                  autoFocus
                />
                <p className="text-[10px] text-slate-400">
                  Enter the actual count of packaged units available on warehouse shelves.
                </p>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] uppercase font-semibold text-slate-700">
                  Low Stock Safety Threshold
                </label>
                <input
                  type="number"
                  min="0"
                  value={editingItem.low_stock_threshold}
                  onChange={(e) =>
                    setEditingItem((prev) =>
                      prev ? { ...prev, low_stock_threshold: e.target.value === '' ? '' : parseInt(e.target.value, 10) } : null
                    )
                  }
                  placeholder="10"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl text-sm text-slate-900 focus:outline-hidden font-mono"
                />
                <p className="text-[10px] text-slate-400">
                  Alert triggers on the admin dashboard when available stock drops below this number.
                </p>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-600 space-y-1">
                <div className="font-mono text-[10px] text-slate-400 truncate">
                  Variant UUID: {editingItem.variant_id}
                </div>
                <div>Default reserved quantity: <span className="font-mono text-slate-900">0</span></div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving || editingItem.stock_quantity === ''}
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs disabled:opacity-50"
                >
                  {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>{editingItem.is_missing ? 'Initialize Inventory' : 'Update Stock'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
