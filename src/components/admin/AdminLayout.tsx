import React, { useState } from 'react';
import { ShieldAlert, ArrowLeft, X, AlertCircle } from 'lucide-react';
import { AdminTab, AdminUser, AdminDashboardMetrics } from '../../types';
import { AdminSidebar } from './AdminSidebar';
import { AdminHeader } from './AdminHeader';
import { AdminDashboard } from './AdminDashboard';
import { AdminProducts } from './AdminProducts';
import { AdminCategories } from './AdminCategories';
import { AdminInventory } from './AdminInventory';
import { AdminOrders } from './AdminOrders';
import { AdminCoupons } from './AdminCoupons';
import { AdminDeliveryZones } from './AdminDeliveryZones';
import { AdminCustomers } from './AdminCustomers';
import { AdminStoreSettings } from './AdminStoreSettings';
import { AdminReviews } from './AdminReviews';
import { AdminPlaceholderModule } from './AdminPlaceholderModule';
import { AdminReadOnlyProvider, useAdminReadOnly } from './AdminReadOnlyContext';

interface AdminLayoutProps {
  currentTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  adminProfile: AdminUser;
  onLogout: () => void;
  onViewStorefront: () => void;
  metrics: AdminDashboardMetrics;
  onRefreshMetrics: () => void;
  isReadOnlyPreview?: boolean;
}

const AdminLayoutInner: React.FC<AdminLayoutProps> = ({
  currentTab,
  onSelectTab,
  adminProfile,
  onLogout,
  onViewStorefront,
  metrics,
  onRefreshMetrics,
  isReadOnlyPreview = false,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { readOnlyNoticeToast, dismissNoticeToast } = useAdminReadOnly();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Read-Only Client Preview Notice Banner */}
      {isReadOnlyPreview && (
        <div className="bg-gradient-to-r from-amber-600 to-amber-700 text-white text-xs py-2 px-4 flex items-center justify-between shadow-xs sticky top-0 z-50">
          <div className="flex items-center gap-2 font-medium">
            <ShieldAlert className="w-4 h-4 shrink-0 text-amber-200" />
            <span>
              <strong>Client Demo Preview:</strong> Viewing live catalog, taxonomies, inventory & operational settings in read-only mode. Database mutations are disabled.
            </span>
          </div>
          <button
            onClick={onViewStorefront}
            className="flex items-center gap-1.5 px-3 py-1 bg-white/15 hover:bg-white/25 rounded-lg font-semibold transition-colors shrink-0 text-[11px] text-white border border-white/20"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Exit Preview</span>
          </button>
        </div>
      )}

      {/* Floating Read-Only Mutation Intercept Toast */}
      {readOnlyNoticeToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-slate-900/95 text-white px-4 py-3 rounded-xl shadow-2xl border border-slate-700 text-xs font-medium backdrop-blur-md animate-in slide-in-from-bottom-5">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{readOnlyNoticeToast}</span>
          <button
            onClick={dismissNoticeToast}
            className="ml-2 text-slate-400 hover:text-white p-0.5"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Sidebar Component */}
      <AdminSidebar
        currentTab={currentTab}
        onSelectTab={onSelectTab}
        adminProfile={adminProfile}
        isOpen={sidebarOpen}
        onCloseMobile={() => setSidebarOpen(false)}
        onViewStorefront={onViewStorefront}
      />

      {/* Main Content Area (offset by sidebar width on large screens) */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        {/* Top Header */}
        <AdminHeader
          currentTab={currentTab}
          adminProfile={adminProfile}
          onToggleSidebar={() => setSidebarOpen(true)}
          onLogout={isReadOnlyPreview ? onViewStorefront : onLogout}
          onRefresh={onRefreshMetrics}
          isRefreshing={metrics.loading}
          onViewStorefront={onViewStorefront}
          lastUpdated={metrics.lastUpdated}
        />

        {/* Dynamic Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {currentTab === 'dashboard' ? (
            <AdminDashboard
              metrics={metrics}
              onRefresh={onRefreshMetrics}
              onNavigateTab={onSelectTab}
            />
          ) : currentTab === 'products' ? (
            <AdminProducts />
          ) : currentTab === 'categories' ? (
            <AdminCategories />
          ) : currentTab === 'inventory' ? (
            <AdminInventory />
          ) : currentTab === 'orders' ? (
            <AdminOrders onRefreshMetrics={onRefreshMetrics} />
          ) : currentTab === 'coupons' ? (
            <AdminCoupons onRefreshMetrics={onRefreshMetrics} />
          ) : currentTab === 'delivery-zones' ? (
            <AdminDeliveryZones />
          ) : currentTab === 'customers' ? (
            <AdminCustomers onViewOrder={(orderId) => onSelectTab('orders')} />
          ) : currentTab === 'store-settings' ? (
            <AdminStoreSettings />
          ) : currentTab === 'reviews' ? (
            <AdminReviews />
          ) : (
            <AdminPlaceholderModule
              tab={currentTab}
              onGoToDashboard={() => onSelectTab('dashboard')}
            />
          )}
        </main>
      </div>
    </div>
  );
};

export const AdminLayout: React.FC<AdminLayoutProps> = (props) => {
  return (
    <AdminReadOnlyProvider isReadOnlyPreview={props.isReadOnlyPreview}>
      <AdminLayoutInner {...props} />
    </AdminReadOnlyProvider>
  );
};
