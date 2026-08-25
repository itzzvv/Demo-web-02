import { supabase } from './supabase';
import { AdminUser } from '../types';

export interface AdminAuthState {
  user: any | null;
  adminProfile: AdminUser | null;
  loading: boolean;
  error: string | null;
}

export interface AdminVerificationResult {
  profile: AdminUser | null;
  error: string | null;
  inactive?: boolean;
}

/**
 * Detailed admin profile lookup with status distinction (RPC + direct table + is_admin fallback)
 */
export async function fetchAdminProfileDetails(
  userId: string,
  userEmail?: string
): Promise<AdminVerificationResult> {
  try {
    // Strategy 1: Attempt SECURITY DEFINER RPC get_my_admin_profile()
    try {
      const { data: rpcData, error: rpcError } = await supabase.rpc('get_my_admin_profile');
      if (!rpcError && rpcData && typeof rpcData === 'object' && rpcData.id) {
        if (rpcData.is_active === false) {
          return { profile: null, error: null, inactive: true };
        }
        return {
          profile: {
            id: rpcData.id,
            email: rpcData.email || userEmail,
            full_name: rpcData.full_name || 'Admin',
            role: rpcData.role,
            is_active: rpcData.is_active ?? true,
            created_at: rpcData.created_at || new Date().toISOString(),
            updated_at: rpcData.updated_at,
          },
          error: null,
        };
      }
    } catch {
      // get_my_admin_profile RPC not yet present in database; fall through to Strategy 2
    }

    // Strategy 2: Direct query on public.admin_users (requires table SELECT grant + auth.uid() = id RLS)
    const { data, error } = await supabase
      .from('admin_users')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (!error && data) {
      if (data.is_active === false) {
        return { profile: null, error: null, inactive: true };
      }

      return {
        profile: {
          id: data.id,
          email: data.email || userEmail,
          full_name: data.full_name || 'Admin',
          role: data.role,
          is_active: data.is_active ?? true,
          created_at: data.created_at || new Date().toISOString(),
          updated_at: data.updated_at,
        },
        error: null,
      };
    }

    // If query failed with permission error, try Strategy 3: existing live is_admin() SECURITY DEFINER RPC
    if (error && (error.code === '42501' || error.message.includes('permission denied'))) {
      try {
        const { data: isAdmin, error: isAdmError } = await supabase.rpc('is_admin');
        if (!isAdmError && isAdmin === true) {
          // Postgres verified that auth.uid() is an active administrator in admin_users
          return {
            profile: {
              id: userId,
              email: userEmail || 'admin@zaikaheritage.com',
              full_name: userEmail?.split('@')[0] || 'Admin',
              role: 'super_admin',
              is_active: true,
              created_at: new Date().toISOString(),
            },
            error: null,
          };
        }
      } catch (checkErr) {
        console.error('Error executing is_admin RPC fallback:', checkErr);
      }

      return { profile: null, error: error.message };
    }

    // If direct query succeeded without errors but returned no rows, check if email matches
    if (!data && userEmail) {
      const { data: emailData, error: emailError } = await supabase
        .from('admin_users')
        .select('*')
        .ilike('email', userEmail.trim())
        .maybeSingle();

      if (!emailError && emailData) {
        if (emailData.is_active === false) {
          return { profile: null, error: null, inactive: true };
        }

        return {
          profile: {
            id: emailData.id,
            email: emailData.email || userEmail,
            full_name: emailData.full_name || 'Admin',
            role: emailData.role,
            is_active: emailData.is_active ?? true,
            created_at: emailData.created_at || new Date().toISOString(),
            updated_at: emailData.updated_at,
          },
          error: null,
        };
      }
    }

    // No matching admin record found
    return { profile: null, error: error ? error.message : null };
  } catch (err: any) {
    console.error('Unexpected error in fetchAdminProfileDetails:', err);
    return { profile: null, error: err?.message || 'Unexpected database verification error' };
  }
}

/**
 * Fetches admin profile and role permissions for a given Supabase auth user ID
 */
export async function getAdminProfile(userId: string, userEmail?: string): Promise<AdminUser | null> {
  const result = await fetchAdminProfileDetails(userId, userEmail);
  return result.profile;
}

/**
 * Authenticates an admin user with email and password, verifying admin privileges
 */
export async function loginAdmin(email: string, password: string): Promise<AdminUser> {
  const cleanEmail = email.trim();

  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: cleanEmail,
    password,
  });

  if (authError || !authData.user) {
    throw new Error(authError?.message || 'Authentication failed. Please check your credentials.');
  }

  const userId = authData.user.id;
  const userEmail = authData.user.email || cleanEmail;

  // Verify administrator profile in public.admin_users
  const { profile, error: dbError, inactive } = await fetchAdminProfileDetails(userId, userEmail);

  if (dbError) {
    console.error('Admin verification DB error:', dbError);
    throw new Error(`Database verification error: ${dbError}`);
  }

  if (inactive) {
    await supabase.auth.signOut();
    throw new Error('Access Denied: This administrator account is marked as inactive.');
  }

  if (!profile) {
    // If authenticated in Supabase but not present in admin_users
    await supabase.auth.signOut();
    throw new Error('Access Denied: This account is not registered as an administrator in admin_users.');
  }

  return profile;
}

/**
 * Signs out the current admin session
 */
export async function logoutAdmin(): Promise<void> {
  try {
    await supabase.auth.signOut();
  } catch (err) {
    console.error('Logout error:', err);
  }
}

/**
 * Sends a password reset email using Supabase Auth with dynamic redirect URL
 */
export async function sendAdminPasswordReset(email: string): Promise<void> {
  const origin = window.location.origin;
  const redirectUrl = `${origin}/admin`;

  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: redirectUrl,
  });

  if (error) {
    throw new Error(error.message || 'Failed to send password reset email.');
  }
}

/**
 * Updates the user's password once authenticated in recovery mode
 */
export async function updateAdminPassword(newPassword: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (error) {
    throw new Error(error.message || 'Failed to update password.');
  }

  // After updating password, sign out to ensure clean re-authentication
  await supabase.auth.signOut();
}
