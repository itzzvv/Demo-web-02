import React, { useState, useEffect } from 'react';
import { X, Layers, Image as ImageIcon, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { AdminCategoryRow, createAdminCategory, updateAdminCategory } from '../../lib/adminCategories';
import { useAdminReadOnly } from './AdminReadOnlyContext';

interface AdminCategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
  category: AdminCategoryRow | null; // If null, mode is Create; otherwise Edit
}

export const AdminCategoryModal: React.FC<AdminCategoryModalProps> = ({
  isOpen,
  onClose,
  onSaved,
  category,
}) => {
  const { isReadOnlyPreview, notifyReadOnlyAction } = useAdminReadOnly();
  const isEditing = Boolean(category);

  const [id, setId] = useState('');
  const [name, setName] = useState('');
  const [hindiName, setHindiName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [displayOrder, setDisplayOrder] = useState<number>(0);
  const [isActive, setIsActive] = useState<boolean>(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (category) {
      setId(category.id);
      setName(category.name);
      setHindiName(category.hindi_name || '');
      setDescription(category.description || '');
      setImageUrl(category.image_url || '');
      setDisplayOrder(category.display_order ?? 0);
      setIsActive(category.is_active ?? true);
    } else {
      setId('');
      setName('');
      setHindiName('');
      setDescription('');
      setImageUrl('');
      setDisplayOrder(0);
      setIsActive(true);
    }
    setErrorMessage(null);
  }, [category, isOpen]);

  if (!isOpen) return null;

  const handleAutoSlug = (inputName: string) => {
    setName(inputName);
    if (!isEditing && !id) {
      const slug = inputName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      setId(slug);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (isReadOnlyPreview) {
      notifyReadOnlyAction('Saving or creating categories');
      return;
    }

    if (!name.trim()) {
      setErrorMessage('Please provide a valid Category Name.');
      return;
    }

    if (!isEditing && !id.trim()) {
      setErrorMessage('Please specify a unique Category Slug ID (e.g., masalas, whole-spices).');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEditing && category) {
        const res = await updateAdminCategory(category.id, {
          name: name.trim(),
          hindi_name: hindiName.trim() || null,
          description: description.trim() || null,
          image_url: imageUrl.trim() || null,
          display_order: Number(displayOrder) || 0,
          is_active: isActive,
        });

        if (res.error) throw new Error(res.error);
      } else {
        const res = await createAdminCategory({
          id: id.trim(),
          name: name.trim(),
          hindi_name: hindiName.trim() || null,
          description: description.trim() || null,
          image_url: imageUrl.trim() || null,
          display_order: Number(displayOrder) || 0,
          is_active: isActive,
        });

        if (res.error) throw new Error(res.error);
      }

      onSaved();
      window.dispatchEvent(new CustomEvent('catalog_updated'));
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to save category. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div 
        className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 font-serif">
                {isEditing ? 'Edit Category' : 'Add New Category'}
              </h2>
              <p className="text-xs text-slate-500">
                {isEditing ? `Modifying taxonomy for "${category?.name}"` : 'Create a new spice taxonomy classification'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMessage && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Category Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Category Name (English) <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => handleAutoSlug(e.target.value)}
                placeholder="e.g. Artisanal Masalas"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden"
              />
            </div>

            {/* Hindi Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Hindi / Vernacular Name
              </label>
              <input
                type="text"
                value={hindiName}
                onChange={(e) => setHindiName(e.target.value)}
                placeholder="e.g. कारीगरी मसाले"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden font-serif"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Slug ID */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Category Slug ID <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                disabled={isEditing}
                value={id}
                onChange={(e) => setId(e.target.value)}
                placeholder="e.g. masalas"
                className={`w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden ${
                  isEditing ? 'opacity-60 cursor-not-allowed bg-slate-100' : ''
                }`}
              />
              <p className="text-[10px] text-slate-400 mt-1">Unique database identifier (lowercase, hyphens allowed)</p>
            </div>

            {/* Display Order */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Display Sort Order
              </label>
              <input
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(parseInt(e.target.value, 10) || 0)}
                placeholder="0"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden"
              />
              <p className="text-[10px] text-slate-400 mt-1">Controls sequence in storefront navigation (lower = first)</p>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed description of the spices in this category..."
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden resize-none"
            />
          </div>

          {/* Image URL & Preview */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Category Image URL
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden"
              />
            </div>
            {imageUrl ? (
              <div className="mt-2 relative w-full h-24 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                <img 
                  src={imageUrl} 
                  alt="Category preview"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80';
                  }}
                />
              </div>
            ) : (
              <div className="mt-2 flex items-center justify-center h-16 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-slate-400 text-xs gap-2">
                <ImageIcon className="w-4 h-4" />
                <span>Enter an image URL above to preview thumbnail</span>
              </div>
            )}
          </div>

          {/* Active Status Toggle */}
          <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-slate-900">Active Status</span>
              <span className="text-[11px] text-slate-500">
                When active, this category is visible in the public storefront.
              </span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
            </label>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl text-xs font-medium transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl text-xs flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 shadow-xs"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isEditing ? 'Update Category' : 'Create Category'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
