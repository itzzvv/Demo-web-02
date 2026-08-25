import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { getAdminProfile, logoutAdmin } from '../../lib/adminAuth';
import { getAdminDashboardMetrics } from '../../lib/adminData';
import { AdminUser, AdminTab, AdminDashboardMetrics } from '../../types';
import { AdminLogin } from './AdminLogin';
import { AdminLayout } from './AdminLayout';
import { AdminResetPassword } from './AdminResetPassword';
import { Loader2 } from 'lucide-react';

interface AdminAppProps {
  onBackToStorefront: () => void;
  isReadOnlyPreview?: boolean;
}

const PREVIEW_ADMIN_PROFILE: AdminUser = {
  id: 'preview_viewer',
  email: 'client-preview@zaikaheritage.com',
  full_name: 'Client Demo Reviewer',
  role: 'super_admin',
  is_active: true,
  created_at: '2026-01-15T10:00:00.000Z',
};

export const AdminApp: React.FC<AdminAppProps> = ({ 
  onBackToStorefront,
  isReadOnlyPreview = false 
}) => {
  const [adminProfile, setAdminProfile] = useState<AdminUser | null>(() => {
    return isReadOnlyPreview ? PREVIEW_ADMIN_PROFILE : null;
  });
  const [authLoading, setAuthLoading] = useState(() => !isReadOnlyPreview);
  const [currentTab, setCurrentTab] = useState<AdminTab>('dashboard');
  const [loginSuccessMessage, setLoginSuccessMessage] = useState<string | null>(null);
  
  // Detect password recovery token in URL hash or search params on load
  const [isPasswordRecovery, setIsPasswordRecovery] = useState<boolean>(() => {
    if (isReadOnlyPreview) return false;
    return (
      window.location.hash.includes('type=recovery') ||
      window.location.search.includes('type=recovery')
    );
  });

  const [metrics, setMetrics] = useState<AdminDashboardMetrics>({
    totalOrders: 0,
    pendingOrders: 0,
    processingOrders: 0,
    deliveredOrders: 0,
    totalRevenue: 0,
    totalCustomers: 0,
    activeProducts: 0,
    lowStockVariants: 0,
    recentOrders: [],
    loading: true,
  });

  const loadMetrics = useCallback(async () => {
    setMetrics((prev) => ({ ...prev, loading: true, error: null }));
    const liveMetrics = await getAdminDashboardMetrics();
    setMetrics(liveMetrics);
  }, []);

  // Check Supabase Auth and Admin RBAC status on mount (only for real admin mode)
  useEffect(() => {
    if (isReadOnlyPreview) {
      loadMetrics();
      return;
    }

    let mounted = true;

    async function checkAuth() {
      try {
        // If in password recovery state from URL, do not auto-authenticate to dashboard
        if (
          window.location.hash.includes('type=recovery') ||
          window.location.search.includes('type=recovery')
        ) {
          if (mounted) {
            setIsPasswordRecovery(true);
            setAuthLoading(false);
          }
          return;
        }

        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user) {
          const profile = await getAdminProfile(session.user.id, session.user.email);
          if (mounted) {
            if (profile) {
              setAdminProfile({
                ...profile,
                email: session.user.email,
              });
              loadMetrics();
            } else {
              setAdminProfile(null);
            }
          }
        } else {
          if (mounted) setAdminProfile(null);
        }
      } catch (err) {
        console.error('Error verifying admin session:', err);
        if (mounted) setAdminProfile(null);
      } finally {
        if (mounted) setAuthLoading(false);
      }
    }

    checkAuth();

    // Subscribe to auth state changes (e.g. PASSWORD_RECOVERY, SIGNED_IN, SIGNED_OUT)
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        if (mounted) {
          setIsPasswordRecovery(true);
          setAuthLoading(false);
        }
        return;
      }

      if (session?.user && !isPasswordRecovery) {
        const profile = await getAdminProfile(session.user.id, session.user.email);
        if (mounted) {
          if (profile) {
            setAdminProfile({
              ...profile,
              email: session.user.email,
            });
            loadMetrics();
          } else {
            setAdminProfile(null);
          }
        }
      } else if (!session) {
        if (mounted && !isPasswordRecovery) {
          setAdminProfile(null);
        }
      }
    });

    return () => {
      mounted = false;
      authListener?.subscription.unsubscribe();
    };
  }, [loadMetrics, isPasswordRecovery]);

  const handleLogout = async () => {
    await logoutAdmin();
    setAdminProfile(null);
  };

  const handlePasswordResetComplete = () => {
    if (window.location.hash || window.location.search) {
      window.history.replaceState({}, '', '/admin');
    }
    setIsPasswordRecovery(false);
    setAdminProfile(null);
    setLoginSuccessMessage('Your password has been successfully updated. Please sign in with your new credentials.');
  };

  const handlePasswordResetCancel = async () => {
    if (window.location.hash || window.location.search) {
      window.history.replaceState({}, '', '/admin');
    }
    await logoutAdmin();
    setIsPasswordRecovery(false);
    setAdminProfile(null);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-amber-500 border border-amber-600 flex items-center justify-center text-white shadow-md text-xl font-bold font-display">
          ज़
        </div>
        <div className="flex items-center gap-2.5 text-xs text-slate-500 font-medium">
          <Loader2 className="w-4 h-4 animate-spin text-amber-600" />
          <span>Verifying Administrative Session & Permissions...</span>
        </div>
      </div>
    );
  }

  // If currently in password recovery mode, render the Set New Password view
  if (isPasswordRecovery) {
    return (
      <AdminResetPassword
        onSuccess={handlePasswordResetComplete}
        onCancel={handlePasswordResetCancel}
      />
    );
  }

  // If not logged in or not verified as admin, show login interface
  if (!adminProfile) {
    return (
      <AdminLogin
        onSuccess={(admin) => {
          setLoginSuccessMessage(null);
          setAdminProfile(admin);
          loadMetrics();
        }}
        onBackToStorefront={onBackToStorefront}
        initialSuccessMessage={loginSuccessMessage}
      />
    );
  }

  // Render full Admin Layout
  return (
    <AdminLayout
      currentTab={currentTab}
      onSelectTab={setCurrentTab}
      adminProfile={adminProfile}
      onLogout={handleLogout}
      onViewStorefront={onBackToStorefront}
      metrics={metrics}
      onRefreshMetrics={loadMetrics}
      isReadOnlyPreview={isReadOnlyPreview}
    />
  );
};
