import React, { useState } from 'react';
import { 
  X, 
  Star, 
  CheckCircle2, 
  XCircle, 
  ShieldCheck, 
  User, 
  MapPin, 
  Calendar, 
  Utensils, 
  ThumbsUp, 
  Trash2, 
  ExternalLink,
  Loader2,
  AlertTriangle,
  Package,
  MessageSquareQuote
} from 'lucide-react';
import { AdminReviewRecord } from '../../types';
import { toggleReviewApproval, deleteAdminReview } from '../../lib/adminReviews';
import { useAdminReadOnly } from './AdminReadOnlyContext';

interface AdminReviewDetailModalProps {
  review: AdminReviewRecord | null;
  onClose: () => void;
  onUpdated: (updatedReview?: AdminReviewRecord) => void;
  onDeleted: (reviewId: string) => void;
}

export const AdminReviewDetailModal: React.FC<AdminReviewDetailModalProps> = ({
  review,
  onClose,
  onUpdated,
  onDeleted,
}) => {
  const { isReadOnlyPreview, notifyReadOnlyAction } = useAdminReadOnly();
  const [isToggling, setIsToggling] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  if (!review) return null;

  const handleToggle = async () => {
    if (isReadOnlyPreview) {
      notifyReadOnlyAction('Updating review moderation status');
      return;
    }
    setIsToggling(true);
    setActionError(null);
    const newStatus = !review.is_approved;
    const res = await toggleReviewApproval(review.id, newStatus);
    setIsToggling(false);

    if (res.error) {
      setActionError(res.error);
    } else if (res.data) {
      const updated = {
        ...review,
        is_approved: newStatus,
      };
      onUpdated(updated);
    }
  };

  const handleDelete = async () => {
    if (isReadOnlyPreview) {
      notifyReadOnlyAction('Deleting customer review');
      setShowDeleteConfirm(false);
      return;
    }
    setIsDeleting(true);
    setActionError(null);
    const res = await deleteAdminReview(review.id);
    setIsDeleting(false);

    if (res.error) {
      setActionError(res.error);
      setShowDeleteConfirm(false);
    } else {
      onDeleted(review.id);
      onClose();
    }
  };

  const formattedDate = new Date(review.created_at).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div 
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-detail-title"
    >
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/80">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 text-amber-800 rounded-xl">
              <Star className="w-5 h-5 fill-amber-500 text-amber-500" />
            </div>
            <div>
              <h2 id="review-detail-title" className="text-base font-semibold text-slate-900 font-display">
                Review Moderation & Details
              </h2>
              <p className="text-xs text-slate-500">
                Review ID: <span className="font-mono text-[11px] text-slate-600">{review.id}</span>
              </p>
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 rounded-lg transition-colors"
            title="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {actionError && (
          <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{actionError}</span>
          </div>
        )}

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          
          {/* Status & Quick Moderation Banner */}
          <div className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            review.is_approved 
              ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900' 
              : 'bg-amber-50/70 border-amber-200 text-amber-900'
          }`}>
            <div className="flex items-center gap-2.5">
              {review.is_approved ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <XCircle className="w-5 h-5 text-amber-600 shrink-0" />
              )}
              <div>
                <p className="text-xs font-semibold">
                  {review.is_approved ? 'Approved & Visible on Storefront' : 'Pending Moderation / Hidden from Storefront'}
                </p>
                <p className="text-[11px] opacity-80">
                  {review.is_approved 
                    ? 'Customers browsing this spice product can read this review.' 
                    : 'This review is hidden from public view until explicitly approved.'}
                </p>
              </div>
            </div>

            <button
              onClick={handleToggle}
              disabled={isToggling}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg shadow-xs transition-colors flex items-center justify-center gap-1.5 shrink-0 ${
                review.is_approved
                  ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              {isToggling ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : review.is_approved ? (
                <>
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Hide Review</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Approve Review</span>
                </>
              )}
            </button>
          </div>

          {/* Product Association Card */}
          <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              {review.product?.image_url ? (
                <img 
                  src={review.product.image_url} 
                  alt={review.product.name}
                  className="w-12 h-12 rounded-lg object-cover border border-stone-200 shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-lg bg-stone-200 flex items-center justify-center text-stone-500 shrink-0">
                  <Package className="w-6 h-6" />
                </div>
              )}
              <div>
                <span className="text-[10px] font-semibold tracking-wider uppercase text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-full">
                  Associated Product
                </span>
                <h3 className="text-sm font-bold text-slate-900 mt-1">
                  {review.product?.name || review.product_id}
                </h3>
                {review.product?.hindi_name && (
                  <p className="text-xs text-stone-500 font-serif">
                    {review.product.hindi_name}
                  </p>
                )}
              </div>
            </div>

            <div className="text-right">
              <span className="text-[11px] font-mono text-slate-500 block">
                {review.product_id}
              </span>
            </div>
          </div>

          {/* Review Content Box */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="flex items-center text-amber-500">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${star <= review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`}
                    />
                  ))}
                </div>
                <span className="text-sm font-bold text-slate-800">
                  {review.rating}.0 / 5.0
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Calendar className="w-3.5 h-3.5" />
                <span>{formattedDate}</span>
              </div>
            </div>

            {review.title && (
              <h4 className="text-base font-bold text-slate-900">
                "{review.title}"
              </h4>
            )}

            <div className="relative pl-6 text-slate-700 text-sm leading-relaxed italic bg-slate-50/70 p-4 rounded-xl border border-slate-100">
              <MessageSquareQuote className="w-5 h-5 text-amber-700/30 absolute left-2 top-2" />
              {review.comment}
            </div>

            {review.dish_cooked && (
              <div className="flex items-center gap-2 text-xs text-amber-900 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200/60 w-fit">
                <Utensils className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                <span>
                  Culinary Dish Prepared: <strong>{review.dish_cooked}</strong>
                </span>
              </div>
            )}
          </div>

          {/* Reviewer & Connoisseur Metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                Reviewer Profile
              </span>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-amber-200/70 text-amber-800 flex items-center justify-center font-bold text-xs">
                  {review.author_name ? review.author_name.charAt(0).toUpperCase() : 'A'}
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">{review.author_name}</p>
                  {review.location && (
                    <p className="text-[11px] text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      {review.location}
                    </p>
                  )}
                </div>
              </div>

              {review.customer && (
                <div className="pt-2 border-t border-slate-200/60 text-[11px] text-slate-600">
                  <p>Registered Patron: <strong>{review.customer.full_name}</strong></p>
                  <p className="text-slate-500">{review.customer.email}</p>
                </div>
              )}
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                Verification & Feedback
              </span>
              
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full font-medium ${
                  review.verified_purchase
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-200 text-slate-700'
                }`}>
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {review.verified_purchase ? 'Verified Order Purchase' : 'Unverified Submission'}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-xs text-slate-600 pt-2">
                <ThumbsUp className="w-3.5 h-3.5 text-slate-400" />
                <span>Found helpful by <strong>{review.helpful_count}</strong> patron{review.helpful_count === 1 ? '' : 's'}</span>
              </div>
            </div>
          </div>

          {/* Delete Confirmation Box (if toggled) */}
          {showDeleteConfirm && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl space-y-3">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-red-900">
                    Are you sure you want to permanently delete this review?
                  </h4>
                  <p className="text-[11px] text-red-700 mt-1">
                    Tip: To temporarily remove a review from the public storefront without losing patron history, click "Hide Review" instead.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200/60 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="px-3.5 py-1.5 text-xs font-semibold bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
                >
                  {isDeleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                  <span>Confirm Permanent Delete</span>
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
          {!showDeleteConfirm && (
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              className="px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 hover:text-red-700 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Review</span>
            </button>
          )}

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg shadow-xs transition-colors"
            >
              Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
