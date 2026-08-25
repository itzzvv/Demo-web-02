import React from 'react';
import { 
  ShieldAlert, 
  Eye, 
  ArrowRight, 
  X, 
  CheckCircle2, 
  Lock, 
  Layers, 
  ShoppingCart, 
  Package, 
  Settings,
  Sparkles
} from 'lucide-react';

interface AdminPreviewGateProps {
  isOpen: boolean;
  onEnterPreview: () => void;
  onClose: () => void;
}

/**
 * Preview Gate Modal explaining the temporary read-only Admin Panel demo.
 * Does NOT require or simulate any passwords or real admin authentication.
 */
export const AdminPreviewGate: React.FC<AdminPreviewGateProps> = ({
  isOpen,
  onEnterPreview,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-900 animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
      >
        {/* Header Ribbon */}
        <div className="bg-gradient-to-r from-amber-600 to-amber-700 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center font-display font-bold text-xl shadow-xs">
              ज़
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-lg font-bold tracking-tight">
                  Admin Panel Preview
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-amber-800/80 border border-amber-400/40 text-[10px] uppercase tracking-widest font-bold">
                  Client Demo
                </span>
              </div>
              <p className="text-xs text-amber-100 font-medium">
                Explore the management dashboard interface
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close preview gate"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5">
          {/* Prominent Notice Badge */}
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-amber-900">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <p className="font-bold text-amber-950">
                Demo Preview — Administrative actions are disabled.
              </p>
              <p className="text-amber-800 leading-relaxed">
                This temporary mode provides a safe, interactive visual walkthrough of the Zaika Heritage operational suite. All mutation actions (saving, updating, deleting) are strictly deactivated, and all displayed patron records are synthetic.
              </p>
            </div>
          </div>

          {/* Module Capabilities Showcase */}
          <div className="space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Interactive Modules Included in Preview:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-700">
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Executive Metrics & Velocity</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Product Catalog & Variants</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Inventory & Stock Thresholds</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Order Fulfillment & Tracking</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Customer CRM Profiles</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Store & Shipping Settings</span>
              </div>
            </div>
          </div>

          {/* Security & Isolation Callout */}
          <div className="p-3 rounded-lg bg-slate-100 text-[11px] text-slate-600 flex items-center gap-2">
            <Lock className="w-4 h-4 text-slate-400 shrink-0" />
            <span>
              Real Supabase tables and administrative credentials remain fully isolated and protected.
            </span>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-end gap-3">
            <button
              onClick={onClose}
              type="button"
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer text-center"
            >
              Return to Storefront
            </button>
            <button
              onClick={onEnterPreview}
              type="button"
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Enter Demo Preview</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
