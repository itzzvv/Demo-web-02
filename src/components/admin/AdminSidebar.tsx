import React from 'react';
import { 
  LayoutDashboard, 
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
  X, 
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { AdminTab, AdminUser } from '../../types';

interface AdminSidebarProps {
  currentTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  adminProfile: AdminUser;
  isOpen: boolean;
  onCloseMobile: () => void;
  onViewStorefront: () => void;
}

interface NavItem {
  id: AdminTab;
  label: string;
  icon: React.ElementType;
  badge?: string;
  isPhase1?: boolean;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  currentTab,
  onSelectTab,
  adminProfile,
  isOpen,
  onCloseMobile,
  onViewStorefront,
}) => {
  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, isPhase1: true },
    { id: 'products', label: 'Products', icon: Package, isPhase1: true },
    { id: 'categories', label: 'Categories', icon: Layers, isPhase1: true },
    { id: 'inventory', label: 'Inventory', icon: Boxes, isPhase1: true },
    { id: 'orders', label: 'Orders', icon: ShoppingCart, isPhase1: true },
    { id: 'coupons', label: 'Coupons', icon: Tag, isPhase1: true },
    { id: 'delivery-zones', label: 'Delivery Zones', icon: MapPin, isPhase1: true },
    { id: 'customers', label: 'Customers', icon: Users, isPhase1: true },
    { id: 'reviews', label: 'Reviews', icon: Star, isPhase1: true },
    { id: 'store-settings', label: 'Store Settings', icon: Settings, isPhase1: true },
    { id: 'homepage-content', label: 'Homepage Content', icon: Home },
    { id: 'admin-users', label: 'Admin Users', icon: ShieldAlert },
  ];

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div 
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 lg:hidden transition-opacity"
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside 
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between shrink-0 bg-white">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500 border border-amber-600 flex items-center justify-center font-display font-bold text-lg text-white shadow-xs">
              ज़
            </div>
            <div className="flex flex-col">
              <span className="font-display font-bold text-base tracking-tight text-slate-900 leading-tight">
                ZAIKA <span className="font-normal italic text-amber-600">Admin</span>
              </span>
              <span className="text-[9px] uppercase tracking-widest text-slate-400 font-medium">
                Management Suite
              </span>
            </div>
          </div>

          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Sections */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5 scrollbar-thin scrollbar-thumb-slate-200">
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Core Operations
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all group cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-400' : 'text-slate-400 group-hover:text-slate-600 group-hover:scale-110 transition-transform'}`} />
                  <span className="truncate">{item.label}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  {item.isPhase1 ? (
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${
                      isActive ? 'bg-slate-800 text-amber-300' : 'bg-slate-100 text-slate-600 border border-slate-200'
                    }`}>
                      Live
                    </span>
                  ) : (
                    <ChevronRight className={`w-3.5 h-3.5 opacity-40 group-hover:opacity-100 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom Storefront Link & Admin Profile Badge */}
        <div className="p-3 border-t border-slate-200 bg-slate-50 shrink-0 space-y-2">
          <button
            onClick={onViewStorefront}
            className="w-full py-2 px-3 rounded-xl bg-white hover:bg-slate-100 text-slate-700 hover:text-slate-900 text-xs font-semibold flex items-center justify-center gap-2 border border-slate-200 shadow-2xs transition-colors cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5 text-amber-600" />
            <span>View Public Storefront</span>
          </button>

          <div className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-center gap-2.5 shadow-2xs">
            <div className="w-8 h-8 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center font-bold text-xs text-amber-400 shrink-0">
              {adminProfile.full_name?.charAt(0) || 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-900 truncate">
                {adminProfile.full_name || 'Administrator'}
              </p>
              <p className="text-[10px] text-slate-500 capitalize truncate font-medium">
                {adminProfile.role.replace('_', ' ')}
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
