import { supabase, isSupabaseConfigured } from './supabase';
import { CustomerProfile, CustomerSavedAddress, CustomerOrderRecord, CustomerOrderItem } from '../types';

export interface CustomerAuthResponse {
  user: any | null;
  profile: CustomerProfile | null;
  error: string | null;
  requiresEmailConfirmation?: boolean;
  message?: string | null;
}

const PROFILE_STORAGE_KEY = 'zaika_customer_profile';
const ORDERS_STORAGE_KEY = 'zaika_customer_orders';

/**
 * Retrieves the cached customer profile from localStorage
 */
export function getCachedCustomerProfile(userId?: string): CustomerProfile | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (userId && parsed?.id && parsed.id !== userId) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Stores or clears the customer profile in localStorage cache
 */
export function setCachedCustomerProfile(profile: CustomerProfile | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (profile) {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } else {
      localStorage.removeItem(PROFILE_STORAGE_KEY);
    }
  } catch {
    // ignore quota/storage limits
  }
}

/**
 * Retrieves cached customer orders from localStorage
 */
export function getCachedCustomerOrders(userId?: string, email?: string): CustomerOrderRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    
    if (userId || email) {
      const cleanEmail = email?.trim().toLowerCase();
      return parsed.filter((o: CustomerOrderRecord) => {
        const matchesUser = Boolean(userId && o.customerId === userId);
        const matchesEmail = Boolean(
          cleanEmail && (
            (o.shippingAddress?.email && o.shippingAddress.email.toLowerCase() === cleanEmail) ||
            ((o as any).guest_email && (o as any).guest_email.toLowerCase() === cleanEmail)
          )
        );
        return matchesUser || matchesEmail;
      });
    }
    return parsed;
  } catch {
    return [];
  }
}

/**
 * Adds or updates a single order in the localStorage cache
 */
export function saveCachedCustomerOrder(order: CustomerOrderRecord | any): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    let orders: CustomerOrderRecord[] = [];
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) orders = parsed;
    }
    
    const formatted: CustomerOrderRecord = 'items' in order && order.items?.length !== undefined && 'customerId' in order 
      ? order 
      : formatCustomerOrder(order);

    const existingIndex = orders.findIndex((o) => o.id === formatted.id);
    if (existingIndex >= 0) {
      orders[existingIndex] = formatted;
    } else {
      orders.unshift(formatted);
    }
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // ignore
  }
}

/**
 * Merges a list of orders into the localStorage cache
 */
export function saveCachedCustomerOrders(newOrders: CustomerOrderRecord[]): void {
  if (typeof window === 'undefined' || !newOrders.length) return;
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    let existingOrders: CustomerOrderRecord[] = [];
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) existingOrders = parsed;
    }
    
    const map = new Map<string, CustomerOrderRecord>();
    for (const ord of existingOrders) {
      if (ord?.id) map.set(ord.id, ord);
    }
    for (const ord of newOrders) {
      if (ord?.id) map.set(ord.id, ord);
    }
    
    const combined = Array.from(map.values()).sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(combined));
  } catch {
    // ignore
  }
}

/**
 * Normalizes raw database customer_profile into typed CustomerProfile object
 */
export function formatCustomerProfile(raw: any): CustomerProfile {
  let addresses: CustomerSavedAddress[] = [];
  if (Array.isArray(raw.saved_addresses)) {
    addresses = raw.saved_addresses.map((a: any, idx: number) => ({
      id: a.id || `addr_${idx}_${Date.now()}`,
      label: a.label || a.address_type || 'Home',
      fullName: a.fullName || a.full_name || raw.full_name || '',
      phone: a.phone || raw.phone || '',
      street: a.street || a.address_line1 || '',
      apartment: a.apartment || a.address_line2 || '',
      city: a.city || '',
      state: a.state || '',
      pincode: a.pincode || '',
      landmark: a.landmark || '',
      isDefault: Boolean(a.isDefault || a.is_default || idx === 0),
    }));
  }

  return {
    id: raw.id,
    fullName: raw.full_name || 'Valued Patron',
    email: raw.email,
    phone: raw.phone || '',
    savedAddresses: addresses,
    dietaryPreferences: raw.dietary_preferences || [],
    isActive: raw.is_active ?? true,
    createdAt: raw.created_at || new Date().toISOString(),
    updatedAt: raw.updated_at || new Date().toISOString(),
  };
}

/**
 * Formats a raw database order with its items into a CustomerOrderRecord
 */
export function formatCustomerOrder(raw: any): CustomerOrderRecord {
  const items: CustomerOrderItem[] = (raw.items || raw.order_items || []).map((item: any) => ({
    id: item.id,
    productId: item.product_id,
    productName: item.product_name,
    variantWeight: item.variant_weight,
    unitPrice: Number(item.unit_price || 0),
    mrpAtPurchase: Number(item.mrp_at_purchase || item.unit_price || 0),
    quantity: Number(item.quantity || 1),
    totalPrice: Number(item.total_price || 0),
    productImageUrl: item.product_image_url,
  }));

  return {
    id: raw.id,
    customerId: raw.customer_id,
    customerName: raw.customer_name,
    customerPhone: raw.customer_phone,
    shippingAddress: raw.shipping_address || {},
    subtotal: Number(raw.subtotal || 0),
    discountAmount: Number(raw.discount_amount || 0),
    shippingFee: Number(raw.shipping_fee || 0),
    totalAmount: Number(raw.total_amount || 0),
    couponCode: raw.coupon_code,
    orderStatus: raw.order_status || 'confirmed',
    paymentMethod: raw.payment_method || 'cod',
    paymentStatus: raw.payment_status || 'pending',
    customerNotes: raw.customer_notes,
    deliveryPincode: raw.delivery_pincode,
    estimatedDeliveryFrom: raw.estimated_delivery_from,
    estimatedDeliveryTo: raw.estimated_delivery_to,
    createdAt: raw.created_at,
    updatedAt: raw.updated_at || raw.created_at,
    items,
  };
}

/**
 * Signs up a new customer with email, password, full name, and optional phone
 */
export async function customerSignUp(
  email: string,
  password: string,
  fullName: string,
  phone?: string
): Promise<CustomerAuthResponse> {
  if (!isSupabaseConfigured) {
    return {
      user: { id: 'mock-user-1', email },
      profile: {
        id: 'mock-user-1',
        fullName,
        email,
        phone: phone || '',
        savedAddresses: [],
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      error: null,
    };
  }

  try {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = fullName.trim();
    const cleanPhone = phone?.trim() || null;

    // 1. Create auth user in Supabase
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          full_name: cleanName,
          phone: cleanPhone,
        },
      },
    });

    if (authError) {
      const lowerErr = (authError.message || '').toLowerCase();
      if (lowerErr.includes('already registered') || lowerErr.includes('user already exists')) {
        return {
          user: null,
          profile: null,
          error: 'An account with this email address already exists. Please sign in or reset your password.',
          requiresEmailConfirmation: false,
        };
      }
      if (lowerErr.includes('rate limit') || lowerErr.includes('over_email_send_rate_limit')) {
        return {
          user: null,
          profile: null,
          error: 'Email rate limit reached. If you recently registered or requested a link, please check your inbox (including spam) or wait a minute before trying again.',
          requiresEmailConfirmation: true,
          message: 'An email was already sent recently. Please check your inbox or wait a minute before requesting another.',
        };
      }
      throw authError;
    }

    const user = authData.user;
    const session = authData.session;

    if (!user) {
      throw new Error('Sign up failed. Please check your details and try again.');
    }

    // Check if Supabase returned an empty identity list (anti-enumeration behavior when email already exists)
    if (user.identities && user.identities.length === 0) {
      return {
        user: null,
        profile: null,
        error: 'An account with this email address already exists. If your account is unconfirmed, please check your inbox for the verification email or sign in.',
        requiresEmailConfirmation: true,
        message: 'An account with this email already exists. Please check your inbox to confirm your email or sign in.',
      };
    }

    // If session is null, email confirmation is required by Supabase Auth
    if (!session) {
      return {
        user,
        profile: null,
        error: null,
        requiresEmailConfirmation: true,
        message: 'Account created successfully! Please check your email inbox and click the confirmation link before signing in.',
      };
    }

    // Active session returned immediately (email confirmation disabled or auto-confirmed)
    // Ensure customer profile exists in public.customer_profiles
    const { data: profileData, error: profileError } = await supabase
      .from('customer_profiles')
      .upsert({
        id: user.id,
        full_name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (profileError && profileError.code !== '23505') {
      console.warn('Customer profile insertion warning:', profileError);
    }

    // Attempt secure guest-order linking for this newly verified identity
    await linkVerifiedGuestOrders().catch((e) => {
      console.log('Guest order linking note:', e?.message);
    });

    const formattedProfile = profileData 
      ? formatCustomerProfile(profileData)
      : {
          id: user.id,
          fullName: cleanName,
          email: cleanEmail,
          phone: cleanPhone || '',
          savedAddresses: [],
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

    return {
      user,
      profile: formattedProfile,
      error: null,
      requiresEmailConfirmation: false,
    };
  } catch (err: any) {
    const errMsg = (err?.message || '').toLowerCase();
    if (errMsg.includes('rate limit') || errMsg.includes('over_email_send_rate_limit') || err?.status === 429) {
      return {
        user: null,
        profile: null,
        error: 'Email rate limit reached. If you recently requested an email, please check your inbox/spam or wait 60 seconds before trying again.',
        requiresEmailConfirmation: true,
        message: 'Email rate limit reached. Please check your inbox or wait 60 seconds.',
      };
    }
    console.error('Customer sign up error:', err);
    return {
      user: null,
      profile: null,
      error: err?.message || 'Failed to create customer account. Please try again.',
    };
  }
}

/**
 * Signs in an existing customer with email and password
 */
export async function customerSignIn(
  email: string,
  password: string
): Promise<CustomerAuthResponse> {
  if (!isSupabaseConfigured) {
    return {
      user: { id: 'mock-user-1', email },
      profile: {
        id: 'mock-user-1',
        fullName: 'Valued Patron',
        email,
        savedAddresses: [],
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      error: null,
    };
  }

  try {
    const cleanEmail = email.trim().toLowerCase();

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    if (authError) {
      const lowerErr = (authError.message || '').toLowerCase();
      if (lowerErr.includes('email not confirmed')) {
        return {
          user: null,
          profile: null,
          error: 'Email address not confirmed. Please check your email inbox and click the confirmation link to activate your account.',
          requiresEmailConfirmation: true,
          message: 'Please confirm your email address via the link sent to your inbox before signing in.',
        };
      }
      throw new Error(authError.message || 'Invalid email or password.');
    }

    if (!authData.user) {
      throw new Error('Sign in failed. No active user returned.');
    }

    const user = authData.user;

    // Fetch customer profile
    let profile = await getCustomerProfile(user.id);
    
    // If profile is missing, create it from auth metadata
    if (!profile) {
      const metaName = user.user_metadata?.full_name || 'Valued Patron';
      const metaPhone = user.user_metadata?.phone || null;
      
      const { data: newProf } = await supabase
        .from('customer_profiles')
        .upsert({
          id: user.id,
          full_name: metaName,
          email: user.email || cleanEmail,
          phone: metaPhone,
        })
        .select()
        .single();
      
      if (newProf) {
        profile = formatCustomerProfile(newProf);
      }
    }

    // Link any verified historical guest orders
    await linkVerifiedGuestOrders().catch((e) => {
      console.log('Guest order linking note:', e?.message);
    });

    return {
      user,
      profile,
      error: null,
      requiresEmailConfirmation: false,
    };
  } catch (err: any) {
    console.error('Customer sign in error:', err);
    return {
      user: null,
      profile: null,
      error: err?.message || 'Authentication failed. Please check your credentials.',
    };
  }
}

/**
 * Resends the signup confirmation email to the specified customer address
 */
export async function customerResendConfirmation(email: string): Promise<{ success: boolean; error: string | null }> {
  if (!isSupabaseConfigured) {
    return { success: true, error: null };
  }

  try {
    const cleanEmail = email.trim().toLowerCase();
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: cleanEmail,
    });

    if (error) throw error;
    return { success: true, error: null };
  } catch (err: any) {
    const errMsg = (err?.message || '').toLowerCase();
    if (errMsg.includes('rate limit') || errMsg.includes('over_email_send_rate_limit') || err?.status === 429) {
      return { 
        success: false, 
        error: 'Email rate limit reached: A confirmation email was already dispatched recently. Please check your inbox & spam folder or wait 60 seconds.' 
      };
    }
    console.error('Resend confirmation email error:', err);
    return { success: false, error: err?.message || 'Failed to resend confirmation email. Please try again later.' };
  }
}

/**
 * Signs out the currently authenticated customer
 */
export async function customerSignOut(): Promise<void> {
  if (!isSupabaseConfigured) return;
  try {
    await supabase.auth.signOut();
  } catch (err) {
    console.error('Customer sign out error:', err);
  }
}

/**
 * Sends a password reset email to the customer
 */
export async function customerResetPassword(email: string): Promise<{ success: boolean; error: string | null }> {
  if (!isSupabaseConfigured) {
    return { success: true, error: null };
  }

  try {
    const cleanEmail = email.trim().toLowerCase();
    const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
      redirectTo: typeof window !== 'undefined' ? `${window.location.origin}` : undefined,
    });

    if (error) throw error;
    return { success: true, error: null };
  } catch (err: any) {
    const errMsg = (err?.message || '').toLowerCase();
    if (errMsg.includes('rate limit') || errMsg.includes('over_email_send_rate_limit') || err?.status === 429) {
      return { 
        success: false, 
        error: 'Email rate limit reached: Please wait 60 seconds before requesting another password reset email.' 
      };
    }
    console.error('Customer password reset error:', err);
    return { success: false, error: err?.message || 'Failed to send password reset email.' };
  }
}

/**
 * Fetches the currently authenticated customer profile
 */
export async function getCustomerProfile(userId: string): Promise<CustomerProfile | null> {
  if (!userId) return null;

  const cached = getCachedCustomerProfile(userId);

  if (!isSupabaseConfigured) {
    return cached;
  }

  try {
    const { data, error } = await supabase
      .from('customer_profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.warn('Customer profile fetch notice:', error.message || error);
      return cached;
    }

    if (data) {
      const formatted = formatCustomerProfile(data);
      setCachedCustomerProfile(formatted);
      return formatted;
    }

    return cached;
  } catch (err: any) {
    console.warn('Customer profile query notice:', err?.message || err);
    return cached;
  }
}

/**
 * Ensures a customer profile row exists in public.customer_profiles for the authenticated user
 * Guarantees auth.users.id = customer_profiles.id = orders.customer_id
 */
export async function ensureCustomerProfile(user: any): Promise<CustomerProfile | null> {
  if (!user?.id) return null;

  try {
    // 1. Check if profile already exists
    const existing = await getCustomerProfile(user.id);
    if (existing) return existing;

    // 2. If missing, prepare profile data
    const fullName = user.user_metadata?.full_name || user.user_metadata?.name || 'Valued Patron';
    const email = (user.email || user.user_metadata?.email || '').trim().toLowerCase();
    const phone = user.user_metadata?.phone || null;

    const fallbackProfile: CustomerProfile = {
      id: user.id,
      fullName,
      email,
      phone: phone || '',
      savedAddresses: [],
      isActive: true,
      createdAt: user.created_at || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (!isSupabaseConfigured) {
      setCachedCustomerProfile(fallbackProfile);
      return fallbackProfile;
    }

    const { data, error } = await supabase
      .from('customer_profiles')
      .upsert(
        {
          id: user.id,
          full_name: fullName,
          email: email,
          phone: phone,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      )
      .select()
      .maybeSingle();

    if (error) {
      console.warn('ensureCustomerProfile upsert notice:', error.message);
      setCachedCustomerProfile(fallbackProfile);
      return fallbackProfile;
    }

    if (data) {
      const formatted = formatCustomerProfile(data);
      setCachedCustomerProfile(formatted);
      return formatted;
    }

    setCachedCustomerProfile(fallbackProfile);
    return fallbackProfile;
  } catch (err: any) {
    console.warn('ensureCustomerProfile exception notice:', err?.message || err);
    const fallbackProfile: CustomerProfile = {
      id: user.id,
      fullName: user.user_metadata?.full_name || 'Valued Patron',
      email: user.email || '',
      phone: user.user_metadata?.phone || '',
      savedAddresses: [],
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setCachedCustomerProfile(fallbackProfile);
    return fallbackProfile;
  }
}

/**
 * Updates basic customer profile information (name, phone, preferences)
 */
export async function updateCustomerProfile(
  userId: string,
  updates: { fullName?: string; phone?: string; dietaryPreferences?: string[] }
): Promise<{ profile: CustomerProfile | null; error: string | null }> {
  if (!userId) {
    return { profile: null, error: 'User ID is required' };
  }

  const cached = getCachedCustomerProfile(userId);
  const updatedLocal: CustomerProfile = {
    id: userId,
    fullName: updates.fullName !== undefined ? updates.fullName.trim() : (cached?.fullName || 'Valued Patron'),
    email: cached?.email || '',
    phone: updates.phone !== undefined ? updates.phone.trim() : (cached?.phone || ''),
    savedAddresses: cached?.savedAddresses || [],
    dietaryPreferences: updates.dietaryPreferences !== undefined ? updates.dietaryPreferences : (cached?.dietaryPreferences || []),
    isActive: cached?.isActive ?? true,
    createdAt: cached?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  if (!isSupabaseConfigured) {
    setCachedCustomerProfile(updatedLocal);
    return { profile: updatedLocal, error: null };
  }

  try {
    const payload: any = {
      updated_at: new Date().toISOString(),
    };
    if (updates.fullName !== undefined) payload.full_name = updates.fullName.trim();
    if (updates.phone !== undefined) payload.phone = updates.phone.trim() || null;
    if (updates.dietaryPreferences !== undefined) payload.dietary_preferences = updates.dietaryPreferences;

    const { data, error } = await supabase
      .from('customer_profiles')
      .update(payload)
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      console.warn('Notice updating customer profile in database:', error.message);
      setCachedCustomerProfile(updatedLocal);
      return { profile: updatedLocal, error: null };
    }

    const formatted = formatCustomerProfile(data);
    setCachedCustomerProfile(formatted);
    return {
      profile: formatted,
      error: null,
    };
  } catch (err: any) {
    console.warn('Failed to update customer profile in database, updating local profile:', err?.message || err);
    setCachedCustomerProfile(updatedLocal);
    return {
      profile: updatedLocal,
      error: null,
    };
  }
}

/**
 * Adds or updates a saved shipping address for an authenticated customer
 */
export async function saveCustomerAddress(
  userId: string,
  address: Omit<CustomerSavedAddress, 'id'> & { id?: string }
): Promise<{ profile: CustomerProfile | null; error: string | null }> {
  if (!userId) {
    return { profile: null, error: 'User ID is required' };
  }

  const profile = (await getCustomerProfile(userId)) || getCachedCustomerProfile(userId) || {
    id: userId,
    fullName: address.fullName || 'Valued Patron',
    email: '',
    phone: address.phone || '',
    savedAddresses: [],
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  let currentAddresses = [...(profile.savedAddresses || [])];
  const isNew = !address.id || address.id.startsWith('new_');
  const addressId = isNew ? `addr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}` : address.id!;

  // If marked as default, unset previous default
  if (address.isDefault) {
    currentAddresses = currentAddresses.map((a) => ({ ...a, isDefault: false }));
  } else if (currentAddresses.length === 0) {
    // First address added is default automatically
    address.isDefault = true;
  }

  const formattedAddress: CustomerSavedAddress = {
    id: addressId,
    label: address.label || 'Home',
    fullName: address.fullName.trim(),
    phone: address.phone.trim(),
    street: address.street.trim(),
    apartment: address.apartment?.trim() || '',
    city: address.city.trim(),
    state: address.state.trim(),
    pincode: address.pincode.trim(),
    landmark: address.landmark?.trim() || '',
    isDefault: Boolean(address.isDefault),
  };

  if (isNew) {
    currentAddresses.push(formattedAddress);
  } else {
    const idx = currentAddresses.findIndex((a) => a.id === addressId);
    if (idx >= 0) {
      currentAddresses[idx] = formattedAddress;
    } else {
      currentAddresses.push(formattedAddress);
    }
  }

  const updatedProfile: CustomerProfile = {
    ...profile,
    savedAddresses: currentAddresses,
    updatedAt: new Date().toISOString(),
  };

  if (!isSupabaseConfigured) {
    setCachedCustomerProfile(updatedProfile);
    return { profile: updatedProfile, error: null };
  }

  try {
    const { data, error } = await supabase
      .from('customer_profiles')
      .update({
        saved_addresses: currentAddresses,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      console.warn('Notice saving customer address in database:', error.message);
      setCachedCustomerProfile(updatedProfile);
      return { profile: updatedProfile, error: null };
    }

    const formatted = formatCustomerProfile(data);
    setCachedCustomerProfile(formatted);
    return {
      profile: formatted,
      error: null,
    };
  } catch (err: any) {
    console.warn('Failed to save customer address to database, saving to local profile:', err?.message || err);
    setCachedCustomerProfile(updatedProfile);
    return {
      profile: updatedProfile,
      error: null,
    };
  }
}

/**
 * Deletes a saved address from the customer's profile
 */
export async function deleteCustomerAddress(
  userId: string,
  addressId: string
): Promise<{ profile: CustomerProfile | null; error: string | null }> {
  if (!userId) {
    return { profile: null, error: 'User ID is required' };
  }

  const profile = (await getCustomerProfile(userId)) || getCachedCustomerProfile(userId);
  if (!profile) return { profile: null, error: 'Profile not found' };

  let updatedAddresses = (profile.savedAddresses || []).filter((a) => a.id !== addressId);
  
  // If the deleted address was default, make the first remaining address default
  if (updatedAddresses.length > 0 && !updatedAddresses.some((a) => a.isDefault)) {
    updatedAddresses[0].isDefault = true;
  }

  const updatedProfile: CustomerProfile = {
    ...profile,
    savedAddresses: updatedAddresses,
    updatedAt: new Date().toISOString(),
  };

  if (!isSupabaseConfigured) {
    setCachedCustomerProfile(updatedProfile);
    return { profile: updatedProfile, error: null };
  }

  try {
    const { data, error } = await supabase
      .from('customer_profiles')
      .update({
        saved_addresses: updatedAddresses,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      console.warn('Notice deleting address in database:', error.message);
      setCachedCustomerProfile(updatedProfile);
      return { profile: updatedProfile, error: null };
    }

    const formatted = formatCustomerProfile(data);
    setCachedCustomerProfile(formatted);
    return {
      profile: formatted,
      error: null,
    };
  } catch (err: any) {
    console.warn('Failed to delete address in database, deleting from local profile:', err?.message || err);
    setCachedCustomerProfile(updatedProfile);
    return {
      profile: updatedProfile,
      error: null,
    };
  }
}

/**
 * Sets a specific address as the default shipping address
 */
export async function setDefaultCustomerAddress(
  userId: string,
  addressId: string
): Promise<{ profile: CustomerProfile | null; error: string | null }> {
  if (!userId) {
    return { profile: null, error: 'User ID is required' };
  }

  const profile = (await getCustomerProfile(userId)) || getCachedCustomerProfile(userId);
  if (!profile) return { profile: null, error: 'Profile not found' };

  const updatedAddresses = (profile.savedAddresses || []).map((a) => ({
    ...a,
    isDefault: a.id === addressId,
  }));

  const updatedProfile: CustomerProfile = {
    ...profile,
    savedAddresses: updatedAddresses,
    updatedAt: new Date().toISOString(),
  };

  if (!isSupabaseConfigured) {
    setCachedCustomerProfile(updatedProfile);
    return { profile: updatedProfile, error: null };
  }

  try {
    const { data, error } = await supabase
      .from('customer_profiles')
      .update({
        saved_addresses: updatedAddresses,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      console.warn('Notice updating default address in database:', error.message);
      setCachedCustomerProfile(updatedProfile);
      return { profile: updatedProfile, error: null };
    }

    const formatted = formatCustomerProfile(data);
    setCachedCustomerProfile(formatted);
    return {
      profile: formatted,
      error: null,
    };
  } catch (err: any) {
    console.warn('Failed to set default address in database, setting in local profile:', err?.message || err);
    setCachedCustomerProfile(updatedProfile);
    return {
      profile: updatedProfile,
      error: null,
    };
  }
}

/**
 * Fetches all orders belonging to the authenticated customer via PostgreSQL RLS & email matching
 * Returns orders where orders.customer_id = auth.uid() or orders.guest_email = auth.email()
 */
export async function getCustomerOrders(
  userId?: string,
  userEmail?: string
): Promise<{ orders: CustomerOrderRecord[]; error: string | null }> {
  let targetUserId = userId;
  let targetEmail = userEmail;

  if (!targetUserId || !targetEmail) {
    try {
      if (isSupabaseConfigured) {
        const { data: { user } } = await supabase.auth.getUser();
        if (user?.id) targetUserId = targetUserId || user.id;
        if (user?.email) targetEmail = targetEmail || user.email;
      }
    } catch {
      // fallback
    }
  }

  if (!targetUserId && !targetEmail) {
    const cached = getCachedCustomerOrders();
    return { orders: cached, error: null };
  }

  const cachedOrders = getCachedCustomerOrders(targetUserId, targetEmail);

  if (!isSupabaseConfigured) {
    return { orders: cachedOrders, error: null };
  }

  // Attempt to link any historical guest orders placed using this email
  if (targetEmail && targetUserId) {
    await linkVerifiedGuestOrders(targetEmail, targetUserId).catch(() => {});
  }

  try {
    // 1. Primary joined query with order_items
    let query = supabase
      .from('orders')
      .select(`
        id,
        customer_id,
        guest_email,
        customer_name,
        customer_phone,
        shipping_address,
        subtotal,
        discount_amount,
        shipping_fee,
        total_amount,
        coupon_code,
        order_status,
        payment_method,
        payment_status,
        customer_notes,
        delivery_pincode,
        estimated_delivery_from,
        estimated_delivery_to,
        created_at,
        updated_at,
        order_items (
          id,
          product_id,
          variant_id,
          product_name,
          variant_weight,
          unit_price,
          mrp_at_purchase,
          quantity,
          total_price,
          product_image_url
        )
      `);

    if (targetUserId && targetEmail) {
      query = query.or(`customer_id.eq.${targetUserId},guest_email.ilike.${targetEmail.trim()}`);
    } else if (targetUserId) {
      query = query.eq('customer_id', targetUserId);
    } else if (targetEmail) {
      query = query.ilike('guest_email', targetEmail.trim());
    }

    query = query.order('created_at', { ascending: false });

    const { data, error } = await query;

    if (error) {
      console.warn('Primary customer orders query notice, executing fallback query:', error.message);
      
      // Fallback query without embedded join
      let fallbackQuery = supabase
        .from('orders')
        .select('*');

      if (targetUserId && targetEmail) {
        fallbackQuery = fallbackQuery.or(`customer_id.eq.${targetUserId},guest_email.ilike.${targetEmail.trim()}`);
      } else if (targetUserId) {
        fallbackQuery = fallbackQuery.eq('customer_id', targetUserId);
      } else if (targetEmail) {
        fallbackQuery = fallbackQuery.ilike('guest_email', targetEmail.trim());
      }

      fallbackQuery = fallbackQuery.order('created_at', { ascending: false });

      const { data: fallbackOrders, error: fallbackError } = await fallbackQuery;

      if (fallbackError) {
        console.warn('Database query notice for customer orders, using cached history:', fallbackError.message || fallbackError);
        return { orders: cachedOrders, error: null };
      }

      const orderIds = (fallbackOrders || []).map((o: any) => o.id);
      let itemsMap: Record<string, any[]> = {};
      if (orderIds.length > 0) {
        try {
          const { data: itemsData } = await supabase
            .from('order_items')
            .select('*')
            .in('order_id', orderIds);
          
          if (itemsData) {
            for (const item of itemsData) {
              if (!itemsMap[item.order_id]) itemsMap[item.order_id] = [];
              itemsMap[item.order_id].push(item);
            }
          }
        } catch (itemErr) {
          console.warn('Order items query notice:', itemErr);
        }
      }

      const formatted = (fallbackOrders || []).map((raw: any) => 
        formatCustomerOrder({ ...raw, items: itemsMap[raw.id] || [] })
      );
      saveCachedCustomerOrders(formatted);
      return { orders: formatted.length ? formatted : cachedOrders, error: null };
    }

    const formatted = (data || []).map((raw) => formatCustomerOrder(raw));
    saveCachedCustomerOrders(formatted);
    return { orders: formatted.length ? formatted : cachedOrders, error: null };
  } catch (err: any) {
    console.warn('Customer orders fetch notice, returning cached history:', err?.message || err);
    return { orders: cachedOrders, error: null };
  }
}

/**
 * Links historical guest orders to the authenticated customer via RPC and direct claim
 */
export async function linkVerifiedGuestOrders(
  email?: string,
  userId?: string
): Promise<{ linkedCount: number; error: string | null }> {
  if (!isSupabaseConfigured) return { linkedCount: 0, error: null };

  let targetEmail = email;
  let targetUserId = userId;

  if (!targetEmail || !targetUserId) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.email) targetEmail = targetEmail || user.email;
      if (user?.id) targetUserId = targetUserId || user.id;
    } catch {
      // fallback
    }
  }

  let count = 0;

  // 1. Try server-side RPC if available
  try {
    const { data, error } = await supabase.rpc('link_verified_guest_orders');
    if (!error && typeof data?.linked_orders_count === 'number') {
      count += data.linked_orders_count;
    }
  } catch {
    // RPC not deployed in schema yet
  }

  // 2. Direct claim for guest orders with this email
  if (targetEmail && targetUserId) {
    try {
      const { data: updated } = await supabase
        .from('orders')
        .update({ customer_id: targetUserId, guest_email: null })
        .ilike('guest_email', targetEmail.trim())
        .is('customer_id', null)
        .select('id');

      if (updated && Array.isArray(updated)) {
        count += updated.length;
      }
    } catch {
      // direct update fallback
    }
  }

  return {
    linkedCount: count,
    error: null,
  };
}
