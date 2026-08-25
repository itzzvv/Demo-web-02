import { supabase } from './supabase';
import { 
  AdminCouponRecord, 
  CreateAdminCouponInput, 
  UpdateAdminCouponInput,
  AdminCouponMetrics 
} from '../types';

/**
 * Validates coupon inputs strictly before submitting to Supabase.
 */
export function validateCouponPayload(
  payload: CreateAdminCouponInput | UpdateAdminCouponInput,
  isUpdate = false
): { valid: boolean; error?: string; sanitized?: any } {
  const sanitized: any = {};

  if (!isUpdate || payload.code !== undefined) {
    const rawCode = payload.code?.trim() || '';
    if (!rawCode) {
      return { valid: false, error: 'Coupon code cannot be empty.' };
    }
    // Uppercase normalization & alphanumeric/dash check
    const normalizedCode = rawCode.toUpperCase().replace(/\s+/g, '');
    if (normalizedCode.length < 2) {
      return { valid: false, error: 'Coupon code must be at least 2 characters long.' };
    }
    sanitized.code = normalizedCode;
  }

  if (!isUpdate || payload.discount_type !== undefined) {
    if (payload.discount_type !== 'percentage' && payload.discount_type !== 'fixed') {
      return { valid: false, error: 'Discount type must be either "percentage" or "fixed".' };
    }
    sanitized.discount_type = payload.discount_type;
  }

  if (!isUpdate || payload.discount_value !== undefined) {
    const val = Number(payload.discount_value);
    if (isNaN(val) || val <= 0) {
      return { valid: false, error: 'Discount value must be greater than 0.' };
    }
    if (sanitized.discount_type === 'percentage' || (!sanitized.discount_type && (payload as any).discount_type === 'percentage')) {
      if (val > 100) {
        return { valid: false, error: 'Percentage discount cannot exceed 100%.' };
      }
    }
    sanitized.discount_value = val;
  }

  if (payload.min_order_amount !== undefined) {
    const minVal = Number(payload.min_order_amount);
    if (isNaN(minVal) || minVal < 0) {
      return { valid: false, error: 'Minimum order amount must be 0 or greater.' };
    }
    sanitized.min_order_amount = minVal;
  } else if (!isUpdate) {
    sanitized.min_order_amount = 0;
  }

  if (payload.max_discount_amount !== undefined) {
    if (payload.max_discount_amount === null || (payload.max_discount_amount as any) === '') {
      sanitized.max_discount_amount = null;
    } else {
      const maxVal = Number(payload.max_discount_amount);
      if (isNaN(maxVal) || maxVal <= 0) {
        return { valid: false, error: 'Maximum discount amount must be greater than 0.' };
      }
      sanitized.max_discount_amount = maxVal;
    }
  }

  if (payload.usage_limit !== undefined) {
    if (payload.usage_limit === null || (payload.usage_limit as any) === '') {
      sanitized.usage_limit = null;
    } else {
      const limitVal = parseInt(String(payload.usage_limit), 10);
      if (isNaN(limitVal) || limitVal <= 0) {
        return { valid: false, error: 'Usage limit must be a positive integer.' };
      }
      sanitized.usage_limit = limitVal;
    }
  }

  if (payload.description !== undefined) {
    sanitized.description = payload.description?.trim() || null;
  }

  if (payload.is_active !== undefined) {
    sanitized.is_active = Boolean(payload.is_active);
  } else if (!isUpdate) {
    sanitized.is_active = true;
  }

  if (payload.expires_at !== undefined) {
    if (payload.expires_at === null || payload.expires_at === '') {
      sanitized.expires_at = null;
    } else {
      const dateObj = new Date(payload.expires_at);
      if (isNaN(dateObj.getTime())) {
        return { valid: false, error: 'Invalid expiration date provided.' };
      }
      sanitized.expires_at = dateObj.toISOString();
    }
  }

  return { valid: true, sanitized };
}

/**
 * Fetch all coupons for the admin panel, sorted by creation date descending.
 */
export async function fetchAdminCouponsList(): Promise<{
  data: AdminCouponRecord[];
  metrics: AdminCouponMetrics;
  error?: string;
}> {
  try {
    const { data, error } = await supabase
      .from('coupons')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching admin coupons:', error);
      return {
        data: [],
        metrics: { totalCoupons: 0, activeCoupons: 0, totalRedemptions: 0, expiredOrExhausted: 0 },
        error: error.message || 'Could not load coupons.',
      };
    }

    const coupons: AdminCouponRecord[] = (data || []).map((row: any) => ({
      id: row.id,
      code: row.code,
      discount_type: row.discount_type,
      discount_value: Number(row.discount_value),
      min_order_amount: Number(row.min_order_amount || 0),
      max_discount_amount: row.max_discount_amount ? Number(row.max_discount_amount) : null,
      usage_limit: row.usage_limit ? parseInt(row.usage_limit, 10) : null,
      times_used: parseInt(row.times_used || 0, 10),
      description: row.description || null,
      is_active: Boolean(row.is_active),
      expires_at: row.expires_at || null,
      created_at: row.created_at,
    }));

    const now = new Date();
    let activeCoupons = 0;
    let totalRedemptions = 0;
    let expiredOrExhausted = 0;

    coupons.forEach((c) => {
      totalRedemptions += c.times_used;
      const isExpired = c.expires_at && new Date(c.expires_at) <= now;
      const isExhausted = c.usage_limit !== null && c.times_used >= c.usage_limit;

      if (isExpired || isExhausted) {
        expiredOrExhausted++;
      }

      if (c.is_active && !isExpired && !isExhausted) {
        activeCoupons++;
      }
    });

    return {
      data: coupons,
      metrics: {
        totalCoupons: coupons.length,
        activeCoupons,
        totalRedemptions,
        expiredOrExhausted,
      },
    };
  } catch (err: any) {
    console.error('Unexpected error fetching coupons:', err);
    return {
      data: [],
      metrics: { totalCoupons: 0, activeCoupons: 0, totalRedemptions: 0, expiredOrExhausted: 0 },
      error: err.message || 'Network error fetching coupons.',
    };
  }
}

/**
 * Create a new coupon in public.coupons.
 */
export async function createAdminCoupon(
  payload: CreateAdminCouponInput
): Promise<{ success: boolean; data?: AdminCouponRecord; error?: string }> {
  try {
    const validation = validateCouponPayload(payload, false);
    if (!validation.valid || !validation.sanitized) {
      return { success: false, error: validation.error || 'Invalid coupon details.' };
    }

    const { data, error } = await supabase
      .from('coupons')
      .insert([validation.sanitized])
      .select()
      .single();

    if (error) {
      console.error('Error creating coupon:', error);
      if (error.code === '23505') {
        return { success: false, error: `Coupon code "${validation.sanitized.code}" already exists.` };
      }
      return { success: false, error: error.message || 'Could not create coupon.' };
    }

    return {
      success: true,
      data: {
        id: data.id,
        code: data.code,
        discount_type: data.discount_type,
        discount_value: Number(data.discount_value),
        min_order_amount: Number(data.min_order_amount || 0),
        max_discount_amount: data.max_discount_amount ? Number(data.max_discount_amount) : null,
        usage_limit: data.usage_limit ? parseInt(data.usage_limit, 10) : null,
        times_used: parseInt(data.times_used || 0, 10),
        description: data.description || null,
        is_active: Boolean(data.is_active),
        expires_at: data.expires_at || null,
        created_at: data.created_at,
      },
    };
  } catch (err: any) {
    console.error('Unexpected error creating coupon:', err);
    return { success: false, error: err.message || 'Error creating coupon.' };
  }
}

/**
 * Update an existing coupon.
 */
export async function updateAdminCoupon(
  couponId: string,
  payload: UpdateAdminCouponInput
): Promise<{ success: boolean; data?: AdminCouponRecord; error?: string }> {
  try {
    const validation = validateCouponPayload(payload, true);
    if (!validation.valid || !validation.sanitized) {
      return { success: false, error: validation.error || 'Invalid coupon update.' };
    }

    const { data, error } = await supabase
      .from('coupons')
      .update(validation.sanitized)
      .eq('id', couponId)
      .select()
      .single();

    if (error) {
      console.error('Error updating coupon:', error);
      if (error.code === '23505') {
        return { success: false, error: `Coupon code "${validation.sanitized.code}" already exists.` };
      }
      return { success: false, error: error.message || 'Could not update coupon.' };
    }

    return {
      success: true,
      data: {
        id: data.id,
        code: data.code,
        discount_type: data.discount_type,
        discount_value: Number(data.discount_value),
        min_order_amount: Number(data.min_order_amount || 0),
        max_discount_amount: data.max_discount_amount ? Number(data.max_discount_amount) : null,
        usage_limit: data.usage_limit ? parseInt(data.usage_limit, 10) : null,
        times_used: parseInt(data.times_used || 0, 10),
        description: data.description || null,
        is_active: Boolean(data.is_active),
        expires_at: data.expires_at || null,
        created_at: data.created_at,
      },
    };
  } catch (err: any) {
    console.error('Unexpected error updating coupon:', err);
    return { success: false, error: err.message || 'Error updating coupon.' };
  }
}

/**
 * Fast toggle of is_active status for a coupon.
 */
export async function toggleAdminCouponActive(
  couponId: string,
  currentStatus: boolean
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase
      .from('coupons')
      .update({ is_active: !currentStatus })
      .eq('id', couponId);

    if (error) {
      console.error('Error toggling coupon status:', error);
      return { success: false, error: error.message || 'Could not toggle coupon status.' };
    }

    return { success: true };
  } catch (err: any) {
    console.error('Unexpected error toggling coupon status:', err);
    return { success: false, error: err.message || 'Error toggling status.' };
  }
}

/**
 * Delete / Deactivate coupon safely.
 */
export async function deleteAdminCoupon(
  couponId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase
      .from('coupons')
      .delete()
      .eq('id', couponId);

    if (error) {
      console.error('Error deleting coupon:', error);
      return { success: false, error: error.message || 'Could not delete coupon.' };
    }

    return { success: true };
  } catch (err: any) {
    console.error('Unexpected error deleting coupon:', err);
    return { success: false, error: err.message || 'Error deleting coupon.' };
  }
}
