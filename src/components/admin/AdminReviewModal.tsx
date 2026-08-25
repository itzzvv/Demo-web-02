import React, { useState, useEffect } from 'react';
import { 
  X, 
  Star, 
  ShieldCheck, 
  Loader2, 
  AlertCircle,
  Package,
  Check
} from 'lucide-react';
import { createAdminReview } from '../../lib/adminReviews';
import { PRODUCTS } from '../../data/products';
import { supabase } from '../../lib/supabase';
import { useAdminReadOnly } from './AdminReadOnlyContext';

interface AdminReviewModalProps {
  onClose: () => void;
  onSaved: () => void;
}

export const AdminReviewModal: React.FC<AdminReviewModalProps> = ({
  onClose,
  onSaved,
}) => {
  const { isReadOnlyPreview, notifyReadOnlyAction } = useAdminReadOnly();
  const [productsList, setProductsList] = useState<{ id: string; name: string }[]>(() => 
    PRODUCTS.map((p) => ({ id: p.id, name: p.name }))
  );
  const [productId, setProductId] = useState<string>(PRODUCTS[0]?.id || 'royal-shahi-garam-masala');
  const [authorName, setAuthorName] = useState('');
  const [location, setLocation] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [dishCooked, setDishCooked] = useState('');
  const [verifiedPurchase, setVerifiedPurchase] = useState<boolean>(true);
  const [isApproved, setIsApproved] = useState<boolean>(true);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    // Fetch live products list if possible
    async function loadProducts() {
      try {
        const { data } = await supabase.from('products').select('id, name').eq('is_active', true).order('name');
        if (data && data.length > 0) {
          setProductsList(data);
          if (!productId) {
            setProductId(data[0].id);
          }
        }
      } catch {
        // Fallback to local PRODUCTS array
      }
    }
    loadProducts();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (isReadOnlyPreview) {
      notifyReadOnlyAction('Adding customer review');
      return;
    }

    if (!productId) {
      setFormError('Please select an estate product.');
      return;
    }
    if (!authorName.trim()) {
      setFormError('Please enter reviewer name.');
      return;
    }
    if (!comment.trim()) {
      setFormError('Please write review comment text.');
      return;
    }

    setSubmitting(true);
    const res = await createAdminReview({
      product_id: productId,
      author_name: authorName.trim(),
      location: location.trim() || null,
      rating,
      title: title.trim() || null,
      comment: comment.trim(),
      dish_cooked: dishCooked.trim() || null,
      verified_purchase: verifiedPurchase,
      is_approved: isApproved,
    });
    setSubmitting(false);

    if (res.error) {
      setFormError(res.error);
    } else {
      onSaved();
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/80">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 text-amber-800 rounded-xl">
              <Star className="w-5 h-5 fill-amber-500 text-amber-500" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900 font-display">
                Add Customer Review
              </h2>
              <p className="text-xs text-slate-500">
                Record verified culinary feedback for public or moderation display
              </p>
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {formError && (
          <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
            
            {/* Product selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Select Spice Product *
              </label>
              <select
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                required
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
              >
                {productsList.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.id})
                  </option>
                ))}
              </select>
            </div>

            {/* Author & Location */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Reviewer Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Priya Sharma"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Location (City, State)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Pune, Maharashtra"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
                />
              </div>
            </div>

            {/* Star Rating */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Star Rating: <strong className="text-amber-700">{rating} / 5 Stars</strong>
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1 text-amber-400 hover:text-amber-500 transition-transform active:scale-95"
                  >
                    <Star
                      className={`w-6 h-6 ${star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Review Title */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Review Headline / Summary
              </label>
              <input
                type="text"
                placeholder="e.g. Unbelievable aroma and restaurant richness!"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
              />
            </div>

            {/* Review Comment */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Review Feedback & Experience *
              </label>
              <textarea
                rows={4}
                required
                placeholder="Describe aroma, taste, potency, and culinary experience..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
              />
            </div>

            {/* Dish Cooked */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Culinary Dish Prepared (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Paneer Butter Masala, Dum Biryani, Chai"
                value={dishCooked}
                onChange={(e) => setDishCooked(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
              />
            </div>

            {/* Checkboxes */}
            <div className="pt-2 border-t border-slate-200/60 space-y-2.5">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-800">
                <input
                  type="checkbox"
                  checked={verifiedPurchase}
                  onChange={(e) => setVerifiedPurchase(e.target.checked)}
                  className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 h-4 w-4"
                />
                <span className="font-medium flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Mark as Verified Purchase Order
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-800">
                <input
                  type="checkbox"
                  checked={isApproved}
                  onChange={(e) => setIsApproved(e.target.checked)}
                  className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 h-4 w-4"
                />
                <span className="font-medium">
                  Approve immediately for public storefront display
                </span>
              </label>
            </div>

          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg shadow-xs transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white rounded-lg shadow-xs transition-colors flex items-center gap-1.5"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Save Review</span>
                </>
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
