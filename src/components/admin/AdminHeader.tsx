import React from 'react';
import { 
  Menu, 
  LogOut, 
  ShieldCheck, 
  RefreshCw, 
  ExternalLink,
  Store,
  Clock
} from 'lucide-react';
import { AdminTab, AdminUser } from '../../types';

interface AdminHeaderProps {
  currentTab: AdminTab;
  adminProfile: AdminUser;
  onToggleSidebar: () => void;
  onLogout: () => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  onViewStorefront: () => void;
  lastUpdated?: string;
}

const TAB_TITLES: Record<AdminTab, { title: string; subtitle: string }> = {
  dashboard: { title: 'Executive Dashboard', subtitle: 'Real-time store metrics, inventory alerts & order velocity' },
  products: { title: 'Product Catalog', subtitle: 'Manage spice listings, descriptions, categories & imagery' },
  categories: { title: 'Categories & Taxonomy', subtitle: 'Manage product groupings, display order & banners' },
  inventory: { title: 'Inventory & Stock Management', subtitle: 'Real-time warehouse variant quantities & safety stock' },
  orders: { title: 'Order Fulfillment', subtitle: 'Live customer orders, shipping status, and PIN delivery windows' },
  customers: { title: 'Customer Profiles', subtitle: 'Registered customer accounts, saved addresses, and order history' },
  coupons: { title: 'Promotions & Coupons', subtitle: 'Discount codes, minimum carts, and usage limits' },
  reviews: { title: 'Customer Reviews', subtitle: 'Moderation, ratings, and verified buyer reviews' },
  'delivery-zones': { title: 'Delivery Zones & PIN Rules', subtitle: 'PIN code serviceability, transit days, and fee overrides' },
  'homepage-content': { title: 'Homepage Editor', subtitle: 'Manage hero announcements, featured deals, and banners' },
  'store-settings': { title: 'Store Settings', subtitle: 'Store operational parameters, dispatch buffers & free delivery thresholds' },
  'admin-users': { title: 'Admin Team & RBAC', subtitle: 'Manage administrative roles, permissions, and staff accounts' },
};

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  currentTab,
  adminProfile,
  onToggleSidebar,
  onLogout,
  onRefresh,
  isRefreshing,
  onViewStorefront,
  lastUpdated,
}) => {
  const currentInfo = TAB_TITLES[currentTab] || { title: 'Admin', subtitle: 'Zaika Heritage Operations' };

  return (
    <header className="h-16 bg-white border-b border-slate-200 sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6 lg:px-8">
      {/* Left: Mobile Toggle & Page Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          aria-label="Open navigation sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <h1 className="text-base sm:text-lg font-display font-bold text-slate-900 tracking-tight">
              {currentInfo.title}
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-700 text-[10px] font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3 h-3 text-amber-600" />
              {adminProfile.role.replace('_', ' ')}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 hidden md:block truncate max-w-md">
            {currentInfo.subtitle}
          </p>
        </div>
      </div>

      {/* Right: Quick Actions, Refresh & Logout */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Last Sync Indicator & Refresh Button */}
        {onRefresh && (
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-xs text-slate-700 hover:text-slate-900 border border-slate-200 shadow-2xs transition-all disabled:opacity-50 cursor-pointer"
            title="Refresh database metrics"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-amber-600 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline font-medium">Refresh</span>
            {lastUpdated && (
              <span className="hidden xl:inline text-[10px] text-slate-400 ml-1">
                ({lastUpdated})
              </span>
            )}
          </button>
        )}

        {/* View Storefront Quick Button */}
        <button
          onClick={onViewStorefront}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-xs text-slate-700 hover:text-slate-900 border border-slate-200 shadow-2xs transition-colors cursor-pointer font-medium"
          title="Open customer storefront in preview"
        >
          <Store className="w-3.5 h-3.5 text-amber-600" />
          <span>Storefront</span>
        </button>

        {/* Logout Button */}
        <button
          onClick={onLogout}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold transition-all cursor-pointer shadow-2xs"
          title="Sign out of Admin Session"
        >
          <LogOut className="w-3.5 h-3.5 text-rose-600" />
          <span className="hidden sm:inline">Sign Out</span>
        </button>
      </div>
    </header>
  );
};
