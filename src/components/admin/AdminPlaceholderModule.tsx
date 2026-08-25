import React from 'react';
import { 
  Package, 
  Layers, 
  Boxes, 
  ShoppingCart, 
  Users, 
  Tag, 
  Star, 
  MapPin, 
  Home, 
  Settings, 
  ShieldAlert, 
  ArrowLeft,
  Sparkles,
  Lock
} from 'lucide-react';
import { AdminTab } from '../../types';

interface AdminPlaceholderModuleProps {
  tab: AdminTab;
  onGoToDashboard: () => void;
}

const MODULE_DETAILS: Record<Exclude<AdminTab, 'dashboard'>, {
  name: string;
  icon: React.ElementType;
  description: string;
  features: string[];
}> = {
  products: {
    name: 'Products & Spice Catalog',
    icon: Package,
    description: 'Manage rich culinary profiles, harvest stories, weight variants, pricing, and packaging photos directly in Supabase.',
    features: [
      'Create and update spice blends, GI-tagged harvests, and single-origin powders',
      'Manage multiple SKU weight variants (100g, 250g, 500g, 1kg, Tin Chests)',
      'Update sensory attributes: Aroma profiles, spice heat meter, culinary pairings, and recipes',
    ],
  },
  categories: {
    name: 'Categories & Harvest Taxonomies',
    icon: Layers,
    description: 'Structure the storefront navigation into artisanal masalas, whole spices, regional blends, and gift collections.',
    features: [
      'Organize collection hierarchies and display sort orders',
      'Update Hindi dialect nomenclature and subtitle descriptions',
      'Manage custom category banners and featured badges',
    ],
  },
  inventory: {
    name: 'Inventory & Stock History',
    icon: Boxes,
    description: 'Track real-time warehouse stock quantities, reservation locks, safety stock alerts, and audit logs.',
    features: [
      'Live variant stock quantities and low-stock threshold triggers',
      'Audit log trail via stock_history for every customer order or manual adjustment',
      'Atomic batch adjustments and warehouse restocking entries',
    ],
  },
  orders: {
    name: 'Order Fulfillment & Delivery Windows',
    icon: ShoppingCart,
    description: 'Process verified customer orders, monitor payment statuses, and track PIN-based dispatch deadlines.',
    features: [
      'View immutable customer order snapshots with delivery PIN calculations',
      'Update dispatch statuses: confirmed → processing → shipped → delivered',
      'Track COD and online payment ledger transactions',
    ],
  },
  customers: {
    name: 'Customer Sanctuary & Profiles',
    icon: Users,
    description: 'View registered spice connoisseurs, saved delivery addresses, and lifetime order histories.',
    features: [
      'Inspect customer profiles, phone contacts, and default shipping addresses',
      'Order frequency, average order value, and lifetime engagement',
      'Customer support communication tools and delivery notes',
    ],
  },
  coupons: {
    name: 'Coupons & Promotional Offers',
    icon: Tag,
    description: 'Create and monitor percentage and fixed-value discount codes with minimum order amount rules.',
    features: [
      'Create time-limited festive discount codes (e.g. ZAIKA100, DIWALI20)',
      'Set minimum order thresholds and maximum discount caps',
      'Track total redemption counts against usage limits',
    ],
  },
  reviews: {
    name: 'Customer Reviews & Ratings',
    icon: Star,
    description: 'Moderate customer ratings, verified purchase tags, and culinary dish feedback.',
    features: [
      'Review approval workflow for public storefront display',
      'Inspect verified customer badges and dishes cooked',
      'Aggregate product star rating calculations',
    ],
  },
  'delivery-zones': {
    name: 'Delivery Zones & PIN Rules',
    icon: MapPin,
    description: 'Configure serviceable 6-digit Indian PIN codes, regional transit durations, and express shipping fee overrides.',
    features: [
      'Add or deactivate serviceable PIN codes with one click',
      'Configure minimum and maximum transit day buffers per postal zone',
      'Set custom shipping fee overrides for remote or local express zones',
    ],
  },
  'homepage-content': {
    name: 'Homepage CMS & Banners',
    icon: Home,
    description: 'Edit seasonal hero slogans, promotional banners, featured harvest sections, and brand stories.',
    features: [
      'Update top announcement bar text and promotional links',
      'Feature seasonal spice harvest collections on the hero banner',
      'Manage customer trust guarantee badges and testimonials',
    ],
  },
  'store-settings': {
    name: 'Store Operations & Settings',
    icon: Settings,
    description: 'Configure store-wide order processing buffers, free shipping thresholds, and notification settings.',
    features: [
      'Set order processing min and max handling days (buffers for delivery estimates)',
      'Configure free delivery threshold (e.g. ₹499+)',
      'Set default fallback shipping fees and tax preferences',
    ],
  },
  'admin-users': {
    name: 'Admin Team & RBAC Permissions',
    icon: ShieldAlert,
    description: 'Manage administrative users, assign role-based access levels, and audit staff logins.',
    features: [
      'Assign roles: super_admin, order_manager, inventory_manager, content_editor',
      'Activate or suspend staff administrative credentials',
      'Inspect login activity and security policy compliance',
    ],
  },
};

export const AdminPlaceholderModule: React.FC<AdminPlaceholderModuleProps> = ({
  tab,
  onGoToDashboard,
}) => {
  if (tab === 'dashboard') return null;

  const details = MODULE_DETAILS[tab as Exclude<AdminTab, 'dashboard'>] || {
    name: 'Management Module',
    icon: Package,
    description: 'This operational module is scheduled for the next implementation phase.',
    features: [],
  };

  const Icon = details.icon;

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 space-y-6">
      {/* Top Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4 relative overflow-hidden shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shadow-2xs">
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
                  {details.name}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-[10px] font-bold text-amber-800 uppercase tracking-wider">
                  Phase 2 Ready
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Database Schema & RLS Policies are already connected and live in Supabase.
              </p>
            </div>
          </div>

          <button
            onClick={onGoToDashboard}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 hover:text-slate-900 border border-slate-200 transition-colors self-start sm:self-auto cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-amber-600" />
            <span>Back to Dashboard</span>
          </button>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed pt-2">
          {details.description}
        </p>
      </div>

      {/* Feature Capabilities Grid */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-2xs">
        <h3 className="text-xs font-bold uppercase tracking-wider text-amber-700 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Scheduled Interface Capabilities</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {details.features.map((feat, idx) => (
            <div 
              key={idx}
              className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 flex flex-col justify-between"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold flex items-center justify-center">
                  {idx + 1}
                </span>
                <span>Capability #{idx + 1}</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {feat}
              </p>
            </div>
          ))}
        </div>

        <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <span className="flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-amber-600" />
            <span>This section will be activated in the next phase as requested.</span>
          </span>
          <button
            onClick={onGoToDashboard}
            className="text-xs text-amber-700 hover:text-amber-800 hover:underline font-semibold cursor-pointer"
          >
            View Live Dashboard →
          </button>
        </div>
      </div>
    </div>
  );
};
