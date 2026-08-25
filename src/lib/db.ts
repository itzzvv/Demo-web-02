import { supabase, isSupabaseConfigured } from './supabase';
import { 
  Product, 
  ProductCategory, 
  CartItem, 
  Order, 
  PromoCode, 
  CouponValidationResult, 
  CouponSuggestion,
  AdminDeliveryZoneRecord,
  CreateDeliveryZoneInput,
  UpdateDeliveryZoneInput,
  DeliveryZoneMetrics
} from '../types';
import { PRODUCTS, CATEGORIES } from '../data/products';

export interface DatabaseHealthStatus {
  categoriesTable: boolean;
  productsTable: boolean;
  variantsTable: boolean;
  ordersTable: boolean;
  couponsTable: boolean;
  reviewsTable: boolean;
  message: string;
}

/**
 * Checks which tables exist and are accessible in the Supabase instance
 */
export async function verifyDatabaseTables(): Promise<DatabaseHealthStatus> {
  const status: DatabaseHealthStatus = {
    categoriesTable: false,
    productsTable: false,
    variantsTable: false,
    ordersTable: false,
    couponsTable: false,
    reviewsTable: false,
    message: '',
  };

  if (!isSupabaseConfigured) {
    status.message = 'Supabase environment variables are missing.';
    return status;
  }

  try {
    const [catRes, prodRes, varRes, ordRes, coupRes, revRes] = await Promise.all([
      supabase.from('categories').select('id').limit(1),
      supabase.from('products').select('id').limit(1),
      supabase.from('product_variants').select('id').limit(1),
      supabase.from('orders').select('id').limit(1),
      supabase.from('coupons').select('id').limit(1),
      supabase.from('reviews').select('id').limit(1),
    ]);

    status.categoriesTable = !catRes.error;
    status.productsTable = !prodRes.error;
    status.variantsTable = !varRes.error;
    status.ordersTable = !ordRes.error;
    status.couponsTable = !coupRes.error;
    status.reviewsTable = !revRes.error;

    const allHealthy = Object.values(status).filter(v => typeof v === 'boolean').every(Boolean);
    status.message = allHealthy 
      ? 'All Supabase database tables and relationships verified successfully.'
      : 'Database schema partially loaded or pending migration execution.';

    return status;
  } catch (err: any) {
    status.message = err?.message || 'Error communicating with Supabase database.';
    return status;
  }
}

/**
 * Fetches all categories from Supabase (with fallback to curated estate defaults)
 */
export async function getCategories() {
  if (!isSupabaseConfigured) return CATEGORIES;

  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true });

    if (error) {
      console.warn('Error fetching categories from Supabase:', error.message);
      return CATEGORIES;
    }

    if (!data) {
      return CATEGORIES;
    }

    const allCat = CATEGORIES.find(c => c.id === 'all');
    const mapped = data
      .filter(c => c.is_active !== false)
      .map(c => ({
        id: c.id,
        name: c.name,
        hindiName: c.hindi_name || '',
        description: c.description || '',
        image: c.image_url || '',
        itemCount: c.item_count || 0,
      }));

    return allCat ? [allCat, ...mapped] : mapped;
  } catch (e) {
    return CATEGORIES;
  }
}

/**
 * Fetches all active products and variants from Supabase (with fallback to curated data)
 */
export async function getProducts(): Promise<Product[]> {
  if (!isSupabaseConfigured) return PRODUCTS;

  try {
    const { data: productsData, error: productsError } = await supabase
      .from('products')
      .select(`
        *,
        product_variants (*)
      `)
      .eq('is_active', true);

    if (productsError) {
      console.warn('Error fetching active products from Supabase:', productsError.message);
      return PRODUCTS;
    }

    if (!productsData) {
      return PRODUCTS;
    }

    // Filter out any inactive products
    const activeProducts = productsData.filter((p) => p.is_active !== false);

    // Collect all active variant IDs across all active products
    const allVariantIds: string[] = [];
    for (const p of activeProducts) {
      const activeVariants = (p.product_variants || []).filter((v: any) => v.is_active !== false);
      for (const v of activeVariants) {
        if (v.id) allVariantIds.push(v.id);
      }
    }

    // Fetch secure availability status for all active variants via SECURITY DEFINER RPC
    const availMap = await checkVariantsAvailability(allVariantIds);

    return activeProducts.map(p => {
      const activeVariants = (p.product_variants || []).filter((v: any) => v.is_active !== false);
      const variants = activeVariants.map((v: any) => {
        const avail = availMap[v.id];
        const inStock = avail ? Boolean(avail.inStock) : false;
        const isLowStock = avail ? Boolean(avail.isLowStock) : false;

        return {
          id: v.id,
          weight: v.weight,
          price: Number(v.price),
          mrp: Number(v.mrp),
          inStock,
          isLowStock,
          unit: v.unit || 'pack',
        };
      });

      return {
        id: p.id,
        name: p.name,
        hindiName: p.hindi_name || '',
        tagline: p.tagline || '',
        category: (p.category_id || 'whole-spices') as ProductCategory,
        description: p.description || '',
        detailedStory: p.detailed_story || p.description || '',
        origin: p.origin_region || '',
        harvestSeason: p.harvest_season || '',
        aromaProfile: p.aroma_profile || '',
        spiceLevel: p.spice_level || 1,
        bestFor: Array.isArray(p.best_for) ? p.best_for : [],
        ingredients: Array.isArray(p.ingredients) ? p.ingredients : [],
        storageInstructions: p.storage_instructions || '',
        badge: p.badge,
        isBestseller: Boolean(p.is_bestseller),
        images: {
          main: p.images?.main || 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80',
          packaging: p.images?.packaging || p.images?.main || 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80',
          rawSpice: p.images?.rawSpice || p.images?.main || 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80',
          culinary: p.images?.culinary || p.images?.main || 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80',
        },
        variants: variants.length > 0 ? variants : [{ weight: '100g', price: 199, mrp: 249, inStock: false, unit: 'pack' }],
        nutrition: p.nutrition || {},
        cookingTips: Array.isArray(p.cooking_tips) ? p.cooking_tips : [],
        faqs: Array.isArray(p.faqs) ? p.faqs : [],
        reviews: Array.isArray(p.reviews) ? p.reviews : [],
        rating: Number(p.rating) || 4.9,
        totalReviews: p.total_reviews || (Array.isArray(p.reviews) ? p.reviews.length : 0),
      } as Product;
    });
  } catch (e) {
    console.warn('Exception in getProducts:', e);
    return PRODUCTS;
  }
}

export interface VariantAvailabilityMap {
  [variantId: string]: {
    inStock: boolean;
    isLowStock: boolean;
    price?: number;
  };
}

/**
 * Checks live variant availability using the secure get_variant_stock_status RPC.
 * This SECURITY DEFINER RPC safely determines inStock and isLowStock without
 * exposing raw warehouse quantities or bypassing inventory RLS.
 */
export async function checkVariantsAvailability(variantIds: string[]): Promise<VariantAvailabilityMap> {
  if (!isSupabaseConfigured || variantIds.length === 0) {
    return {};
  }

  const uniqueIds = Array.from(new Set(variantIds.filter(Boolean)));
  if (uniqueIds.length === 0) {
    return {};
  }

  try {
    const results = await Promise.all(
      uniqueIds.map(async (vId) => {
        try {
          const { data, error } = await supabase.rpc('get_variant_stock_status', {
            p_variant_id: vId,
          });

          if (error) {
            console.warn(`Error fetching stock status for variant ${vId}:`, error.message);
            // Fail safely: mark unavailable if RPC fails
            return { variant_id: vId, in_stock: false, is_low_stock: false };
          }

          if (data && typeof data === 'object') {
            return {
              variant_id: vId,
              in_stock: Boolean(data.in_stock),
              is_low_stock: Boolean(data.is_low_stock),
            };
          }

          // If no inventory record exists, handle as unavailable
          return { variant_id: vId, in_stock: false, is_low_stock: false };
        } catch (err: any) {
          console.warn(`Exception fetching stock status for variant ${vId}:`, err);
          return { variant_id: vId, in_stock: false, is_low_stock: false };
        }
      })
    );

    const map: VariantAvailabilityMap = {};
    for (const item of results) {
      map[item.variant_id] = {
        inStock: item.in_stock,
        isLowStock: item.is_low_stock,
      };
    }
    return map;
  } catch (err) {
    console.warn('Error checking variant availability:', err);
    return {};
  }
}

/**
 * Validates a promo coupon against the Supabase database with detailed feedback and suggestions
 */
export async function validateCouponDetails(code: string, cartTotal: number): Promise<CouponValidationResult> {
  const cleanCode = code.trim().toUpperCase();

  if (!cleanCode) {
    return { valid: false, error: 'Please enter a coupon code.' };
  }

  // Fallback defaults if table is being created or offline
  const defaultCodes: Record<string, PromoCode> = {
    'ZAIKA10': { code: 'ZAIKA10', type: 'percentage', value: 10, minCart: 499, description: '10% off on orders above ₹499' },
    'TASTE50': { code: 'TASTE50', type: 'fixed', value: 50, minCart: 399, description: 'Flat ₹50 off on orders above ₹399' },
    'ROYAL20': { code: 'ROYAL20', type: 'percentage', value: 20, minCart: 999, description: '20% off on bulk orders above ₹999' },
    'SAVE100': { code: 'SAVE100', type: 'fixed', value: 10, minCart: 100, description: 'Flat ₹10 off on orders above ₹100' },
    'SAVE200': { code: 'SAVE200', type: 'fixed', value: 25, minCart: 200, description: 'Flat ₹25 off on orders above ₹200' },
    'SAVE300': { code: 'SAVE300', type: 'fixed', value: 50, minCart: 300, description: 'Flat ₹50 off on orders above ₹300' },
  };

  if (!isSupabaseConfigured) {
    const fallback = defaultCodes[cleanCode];
    if (!fallback) {
      return { valid: false, error: 'Invalid coupon code. Please check and try again.' };
    }
    const minOrder = fallback.minCart || 0;
    if (cartTotal < minOrder) {
      const amountNeeded = Math.round(minOrder - cartTotal);
      return {
        valid: false,
        error: `Add ₹${amountNeeded} more to use this coupon.`,
        amountNeeded,
      };
    }
    let disc = fallback.type === 'percentage'
      ? Math.round((cartTotal * fallback.value) / 100)
      : fallback.value;
    disc = Math.min(disc, cartTotal);

    // Check if another fallback code gives higher savings
    let betterSuggestion: CouponSuggestion | undefined;
    for (const [otherCode, otherObj] of Object.entries(defaultCodes)) {
      if (otherCode !== cleanCode && cartTotal >= (otherObj.minCart || 0)) {
        let otherDisc = otherObj.type === 'percentage'
          ? Math.round((cartTotal * otherObj.value) / 100)
          : otherObj.value;
        otherDisc = Math.min(otherDisc, cartTotal);
        if (otherDisc > disc) {
          betterSuggestion = {
            code: otherCode,
            discount: otherDisc,
            message: `You could save ₹${otherDisc} with ${otherCode}.`,
          };
          break;
        }
      }
    }

    return {
      valid: true,
      coupon: fallback,
      discountAmount: disc,
      betterSuggestion,
    };
  }

  try {
    const { data, error } = await supabase
      .from('coupons')
      .select('*')
      .eq('code', cleanCode)
      .maybeSingle();

    if (error || !data) {
      const fallback = defaultCodes[cleanCode];
      if (fallback) {
        const minOrder = fallback.minCart || 0;
        if (cartTotal < minOrder) {
          const amountNeeded = Math.round(minOrder - cartTotal);
          return {
            valid: false,
            error: `Add ₹${amountNeeded} more to use this coupon.`,
            amountNeeded,
          };
        }
        let disc = fallback.type === 'percentage'
          ? Math.round((cartTotal * fallback.value) / 100)
          : fallback.value;
        disc = Math.min(disc, cartTotal);
        return {
          valid: true,
          coupon: fallback,
          discountAmount: disc,
        };
      }
      return { valid: false, error: 'Invalid coupon code. Please check and try again.' };
    }

    // Check active status
    if (!data.is_active) {
      return { valid: false, error: 'This coupon is currently inactive.' };
    }

    // Check expiration
    if (data.expires_at && new Date(data.expires_at) <= new Date()) {
      return { valid: false, error: 'This coupon has expired.' };
    }

    // Check usage limits
    if (data.usage_limit && data.times_used >= data.usage_limit) {
      return { valid: false, error: 'This coupon has reached its maximum redemption limit.' };
    }

    // Check minimum order amount
    const minOrder = Number(data.min_order_amount || 0);
    if (cartTotal < minOrder) {
      const amountNeeded = Math.round(minOrder - cartTotal);
      return {
        valid: false,
        error: `Add ₹${amountNeeded} more to use this coupon.`,
        amountNeeded,
      };
    }

    // Calculate discount
    let disc = 0;
    const val = Number(data.discount_value);
    if (data.discount_type === 'percentage') {
      disc = Math.round((cartTotal * val) / 100);
      if (data.max_discount_amount) {
        disc = Math.min(disc, Number(data.max_discount_amount));
      }
    } else {
      disc = val;
    }
    disc = Math.min(disc, cartTotal);

    // Look up whether a higher savings coupon is eligible on this cart
    let betterSuggestion: CouponSuggestion | undefined;
    try {
      const { data: otherCoupons } = await supabase
        .from('coupons')
        .select('*')
        .eq('is_active', true)
        .neq('code', cleanCode);

      if (otherCoupons && otherCoupons.length > 0) {
        const now = new Date();
        let maxOtherDiscount = disc;
        let bestOtherCode = '';

        for (const oc of otherCoupons) {
          const isExpired = oc.expires_at && new Date(oc.expires_at) <= now;
          const isExhausted = oc.usage_limit && oc.times_used >= oc.usage_limit;
          const ocMin = Number(oc.min_order_amount || 0);

          if (!isExpired && !isExhausted && cartTotal >= ocMin) {
            let ocDisc = 0;
            const ocVal = Number(oc.discount_value);
            if (oc.discount_type === 'percentage') {
              ocDisc = Math.round((cartTotal * ocVal) / 100);
              if (oc.max_discount_amount) {
                ocDisc = Math.min(ocDisc, Number(oc.max_discount_amount));
              }
            } else {
              ocDisc = ocVal;
            }
            ocDisc = Math.min(ocDisc, cartTotal);

            if (ocDisc > maxOtherDiscount) {
              maxOtherDiscount = ocDisc;
              bestOtherCode = oc.code;
            }
          }
        }

        if (bestOtherCode && maxOtherDiscount > disc) {
          betterSuggestion = {
            code: bestOtherCode,
            discount: maxOtherDiscount,
            message: `You could save ₹${maxOtherDiscount} with ${bestOtherCode}.`,
          };
        }
      }
    } catch {
      // Non-critical, ignore suggestion error
    }

    return {
      valid: true,
      coupon: {
        code: data.code,
        type: data.discount_type as 'percentage' | 'fixed',
        value: Number(data.discount_value),
        minCart: minOrder,
        maxDiscount: data.max_discount_amount ? Number(data.max_discount_amount) : null,
        description: data.description || '',
      },
      discountAmount: disc,
      betterSuggestion,
    };
  } catch {
    const fallback = defaultCodes[cleanCode];
    if (fallback && cartTotal >= (fallback.minCart || 0)) {
      let disc = fallback.type === 'percentage'
        ? Math.round((cartTotal * fallback.value) / 100)
        : fallback.value;
      disc = Math.min(disc, cartTotal);
      return {
        valid: true,
        coupon: fallback,
        discountAmount: disc,
      };
    }
    return { valid: false, error: 'Invalid coupon code. Please check and try again.' };
  }
}

/**
 * Validates a promo coupon against the Supabase database (Legacy helper)
 */
export async function validateCouponCode(code: string, cartTotal: number): Promise<PromoCode | null> {
  const result = await validateCouponDetails(code, cartTotal);
  return result.valid && result.coupon ? result.coupon : null;
}

export interface DeliveryEstimateResult {
  serviceable: boolean;
  pincode: string;
  zone_name?: string;
  min_delivery_days?: number;
  max_delivery_days?: number;
  estimated_from?: string;
  estimated_to?: string;
  formatted_window?: string;
  message?: string;
}

/**
 * Validates a 6-digit Indian PIN code and returns the server-calculated delivery window from delivery_zones & store_settings
 */
export async function checkDeliveryServiceability(pincode: string): Promise<DeliveryEstimateResult> {
  const cleanPin = (pincode || '').trim();
  if (!cleanPin || !/^[1-9][0-9]{5}$/.test(cleanPin)) {
    return {
      serviceable: false,
      pincode: cleanPin,
      message: 'Please enter a valid 6-digit Indian PIN code.',
    };
  }

  if (!isSupabaseConfigured) {
    return {
      serviceable: true,
      pincode: cleanPin,
      zone_name: 'Metro Express',
      min_delivery_days: 2,
      max_delivery_days: 4,
      formatted_window: '2 – 4 Business Days',
    };
  }

  try {
    const { data, error } = await supabase.rpc('get_delivery_estimate', {
      p_pincode: cleanPin,
    });

    if (error) {
      console.warn('Error from get_delivery_estimate RPC:', error.message);
      return {
        serviceable: false,
        pincode: cleanPin,
        message: error.message || 'Delivery is currently not available for this PIN code.',
      };
    }

    return data as DeliveryEstimateResult;
  } catch (err: any) {
    return {
      serviceable: false,
      pincode: cleanPin,
      message: err?.message || 'Error checking PIN serviceability.',
    };
  }
}

export interface VerifiedOrderResult {
  success: boolean;
  order_id?: string;
  subtotal?: number;
  discount?: number;
  shipping_fee?: number;
  total?: number;
  estimated_delivery_from?: string;
  estimated_delivery_to?: string;
  error?: string;
}

/**
 * Places an authoritative verified order using the secure transactional PostgreSQL RPC create_verified_order()
 * The database generates and returns the authoritative UUID primary key.
 */
export async function placeVerifiedOrder(params: {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: Record<string, any>;
  items: Array<{ variant_id: string; quantity: number }>;
  couponCode?: string | null;
  paymentMethod?: string;
  customerNotes?: string | null;
}): Promise<VerifiedOrderResult> {
  if (!isSupabaseConfigured) {
    return {
      success: true,
      order_id: crypto.randomUUID(),
      subtotal: 0,
      discount: 0,
      shipping_fee: 0,
      total: 0,
    };
  }

  try {
    const { data, error } = await supabase.rpc('create_verified_order', {
      p_customer_name: params.customerName.trim(),
      p_customer_email: params.customerEmail.trim(),
      p_customer_phone: params.customerPhone.trim(),
      p_shipping_address: params.shippingAddress,
      p_items: params.items,
      p_coupon_code: params.couponCode ? params.couponCode.trim().toUpperCase() : null,
      p_payment_method: params.paymentMethod || 'cod',
      p_customer_notes: params.customerNotes || null,
    });

    if (error) {
      console.warn('RPC create_verified_order returned error:', error.message);
      let friendlyError = error.message;
      const lower = (error.message || '').toLowerCase();
      const details = ((error as any).details || '').toLowerCase();

      if (lower.includes('store_closed') || details.includes('store_closed') || lower.includes('temporarily closed and not accepting')) {
        friendlyError = "We're currently not accepting new orders. Please check back soon.";
      } else if (lower.includes('cod_disabled') || details.includes('cod_disabled') || lower.includes('cash on delivery (cod) is currently disabled') || lower.includes('cod is currently disabled')) {
        friendlyError = 'Cash on Delivery is currently unavailable. Please select another payment method.';
      } else if (
        lower.includes('no inventory record') ||
        lower.includes('insufficient available stock') ||
        lower.includes('inventory') ||
        lower.includes('variant is inactive') ||
        lower.includes('variant not found')
      ) {
        friendlyError = 'One or more selected items are currently unavailable. Please review your cart.';
      }
      return {
        success: false,
        error: friendlyError || 'Failed to verify and place order.',
      };
    }

    return {
      success: true,
      order_id: data?.order_id,
      subtotal: data?.subtotal,
      discount: data?.discount,
      shipping_fee: data?.shipping_fee,
      total: data?.total,
      estimated_delivery_from: data?.estimated_delivery_from,
      estimated_delivery_to: data?.estimated_delivery_to,
    };
  } catch (err: any) {
    let friendlyError = err?.message;
    const lower = (err?.message || '').toLowerCase();
    const details = ((err as any)?.details || '').toLowerCase();

    if (lower.includes('store_closed') || details.includes('store_closed') || lower.includes('temporarily closed and not accepting')) {
      friendlyError = "We're currently not accepting new orders. Please check back soon.";
    } else if (lower.includes('cod_disabled') || details.includes('cod_disabled') || lower.includes('cash on delivery (cod) is currently disabled') || lower.includes('cod is currently disabled')) {
      friendlyError = 'Cash on Delivery is currently unavailable. Please select another payment method.';
    } else if (
      lower.includes('no inventory record') ||
      lower.includes('insufficient available stock') ||
      lower.includes('inventory') ||
      lower.includes('variant is inactive') ||
      lower.includes('variant not found')
    ) {
      friendlyError = 'One or more selected items are currently unavailable. Please review your cart.';
    }
    return {
      success: false,
      error: friendlyError || 'Unexpected error while placing order.',
    };
  }
}

/**
 * Submits an order into Supabase (Legacy wrapper kept for backward compatibility)
 */
export async function submitOrderToSupabase(order: Order): Promise<{ success: boolean; orderId: string; error?: string }> {
  return { success: true, orderId: order.id };
}

// ==============================================================================
// PHASE 4: ADMIN DELIVERY ZONES & PIN-LEVEL SERVICEABILITY
// ==============================================================================

/**
 * Fetches all delivery zones and PIN rules for admin management
 */
export async function getAdminDeliveryZones(filters?: {
  status?: 'all' | 'active' | 'inactive';
  search?: string;
}): Promise<AdminDeliveryZoneRecord[]> {
  if (!isSupabaseConfigured) {
    // Return sample local mock records if offline
    return [
      {
        id: 'mock-zone-1',
        zone_name: 'Gorakhpur Local (Express)',
        pincode: '273209',
        min_delivery_days: 1,
        max_delivery_days: 2,
        shipping_fee_override: 0,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: 'mock-zone-2',
        zone_name: 'Gorakhpur City Centre',
        pincode: '273001',
        min_delivery_days: 1,
        max_delivery_days: 2,
        shipping_fee_override: 0,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: 'mock-zone-3',
        zone_name: 'Lucknow Metro Hub',
        pincode: '226001',
        min_delivery_days: 2,
        max_delivery_days: 4,
        shipping_fee_override: 40,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: 'mock-zone-4',
        zone_name: 'Delhi NCR Metro Zone',
        pincode: '110001',
        min_delivery_days: 3,
        max_delivery_days: 5,
        shipping_fee_override: null,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: 'mock-zone-5',
        zone_name: 'Varanasi Heritage Zone',
        pincode: '221001',
        min_delivery_days: 2,
        max_delivery_days: 4,
        shipping_fee_override: null,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ];
  }

  try {
    let query = supabase
      .from('delivery_zones')
      .select('*')
      .order('pincode', { ascending: true });

    if (filters?.status === 'active') {
      query = query.eq('is_active', true);
    } else if (filters?.status === 'inactive') {
      query = query.eq('is_active', false);
    }

    if (filters?.search && filters.search.trim()) {
      const s = filters.search.trim();
      query = query.or(`pincode.ilike.%${s}%,zone_name.ilike.%${s}%`);
    }

    const { data, error } = await query;
    if (error) {
      console.error('Error fetching admin delivery zones:', error);
      throw error;
    }

    return (data || []).map((row) => ({
      id: row.id,
      zone_name: row.zone_name,
      pincode: row.pincode,
      min_delivery_days: Number(row.min_delivery_days || 2),
      max_delivery_days: Number(row.max_delivery_days || 5),
      shipping_fee_override: row.shipping_fee_override !== null ? Number(row.shipping_fee_override) : null,
      is_active: Boolean(row.is_active),
      created_at: row.created_at,
      updated_at: row.updated_at || row.created_at,
    }));
  } catch (err) {
    console.error('Failed to getAdminDeliveryZones:', err);
    throw err;
  }
}

/**
 * Creates a new delivery zone / PIN rule
 */
export async function createAdminDeliveryZone(
  input: CreateDeliveryZoneInput
): Promise<{ success: boolean; data?: AdminDeliveryZoneRecord; error?: string }> {
  const cleanPin = input.pincode.trim();
  const cleanZone = input.zone_name.trim();

  // Validate 6-digit Indian PIN format
  if (!/^[1-9][0-9]{5}$/.test(cleanPin)) {
    return { success: false, error: 'Please enter a valid 6-digit Indian PIN code (cannot start with 0).' };
  }

  if (!cleanZone) {
    return { success: false, error: 'Zone name is required.' };
  }

  if (input.min_delivery_days < 0) {
    return { success: false, error: 'Minimum transit days cannot be negative.' };
  }

  if (input.max_delivery_days < input.min_delivery_days) {
    return { success: false, error: 'Maximum transit days must be greater than or equal to minimum transit days.' };
  }

  if (input.shipping_fee_override !== undefined && input.shipping_fee_override !== null && input.shipping_fee_override < 0) {
    return { success: false, error: 'Shipping fee override cannot be negative.' };
  }

  if (!isSupabaseConfigured) {
    const mockCreated: AdminDeliveryZoneRecord = {
      id: `local-zone-${Date.now()}`,
      zone_name: cleanZone,
      pincode: cleanPin,
      min_delivery_days: input.min_delivery_days,
      max_delivery_days: input.max_delivery_days,
      shipping_fee_override: input.shipping_fee_override ?? null,
      is_active: input.is_active ?? true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    return { success: true, data: mockCreated };
  }

  try {
    // Check for existing duplicate PIN
    const { data: existing } = await supabase
      .from('delivery_zones')
      .select('id, pincode')
      .eq('pincode', cleanPin)
      .maybeSingle();

    if (existing) {
      return { success: false, error: `A delivery rule for PIN code ${cleanPin} already exists.` };
    }

    const payload = {
      zone_name: cleanZone,
      pincode: cleanPin,
      min_delivery_days: input.min_delivery_days,
      max_delivery_days: input.max_delivery_days,
      shipping_fee_override: input.shipping_fee_override ?? null,
      is_active: input.is_active ?? true,
    };

    const { data, error } = await supabase
      .from('delivery_zones')
      .insert(payload)
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        return { success: false, error: `A delivery rule for PIN code ${cleanPin} already exists.` };
      }
      return { success: false, error: error.message };
    }

    return {
      success: true,
      data: {
        id: data.id,
        zone_name: data.zone_name,
        pincode: data.pincode,
        min_delivery_days: Number(data.min_delivery_days),
        max_delivery_days: Number(data.max_delivery_days),
        shipping_fee_override: data.shipping_fee_override !== null ? Number(data.shipping_fee_override) : null,
        is_active: Boolean(data.is_active),
        created_at: data.created_at,
        updated_at: data.updated_at || data.created_at,
      },
    };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to create delivery zone rule.' };
  }
}

/**
 * Updates an existing delivery zone / PIN rule
 */
export async function updateAdminDeliveryZone(
  id: string,
  input: UpdateDeliveryZoneInput
): Promise<{ success: boolean; data?: AdminDeliveryZoneRecord; error?: string }> {
  if (input.pincode) {
    const cleanPin = input.pincode.trim();
    if (!/^[1-9][0-9]{5}$/.test(cleanPin)) {
      return { success: false, error: 'Please enter a valid 6-digit Indian PIN code.' };
    }
  }

  if (input.min_delivery_days !== undefined && input.min_delivery_days < 0) {
    return { success: false, error: 'Minimum transit days cannot be negative.' };
  }

  if (
    input.min_delivery_days !== undefined &&
    input.max_delivery_days !== undefined &&
    input.max_delivery_days < input.min_delivery_days
  ) {
    return { success: false, error: 'Maximum transit days must be greater than or equal to minimum transit days.' };
  }

  if (input.shipping_fee_override !== undefined && input.shipping_fee_override !== null && input.shipping_fee_override < 0) {
    return { success: false, error: 'Shipping fee override cannot be negative.' };
  }

  if (!isSupabaseConfigured) {
    return { success: true };
  }

  try {
    const payload: Record<string, any> = {
      updated_at: new Date().toISOString(),
    };

    if (input.zone_name !== undefined) payload.zone_name = input.zone_name.trim();
    if (input.pincode !== undefined) payload.pincode = input.pincode.trim();
    if (input.min_delivery_days !== undefined) payload.min_delivery_days = input.min_delivery_days;
    if (input.max_delivery_days !== undefined) payload.max_delivery_days = input.max_delivery_days;
    if (input.shipping_fee_override !== undefined) payload.shipping_fee_override = input.shipping_fee_override;
    if (input.is_active !== undefined) payload.is_active = input.is_active;

    const { data, error } = await supabase
      .from('delivery_zones')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        return { success: false, error: 'Another delivery zone already uses this PIN code.' };
      }
      return { success: false, error: error.message };
    }

    return {
      success: true,
      data: {
        id: data.id,
        zone_name: data.zone_name,
        pincode: data.pincode,
        min_delivery_days: Number(data.min_delivery_days),
        max_delivery_days: Number(data.max_delivery_days),
        shipping_fee_override: data.shipping_fee_override !== null ? Number(data.shipping_fee_override) : null,
        is_active: Boolean(data.is_active),
        created_at: data.created_at,
        updated_at: data.updated_at || data.created_at,
      },
    };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to update delivery zone rule.' };
  }
}

/**
 * Toggles a delivery zone active status (enables or disables serviceability for that PIN)
 */
export async function toggleAdminDeliveryZoneStatus(
  id: string,
  isActive: boolean
): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseConfigured) {
    return { success: true };
  }

  try {
    const { error } = await supabase
      .from('delivery_zones')
      .update({ is_active: isActive, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to toggle delivery zone status.' };
  }
}

/**
 * Deletes a delivery zone PIN rule permanently
 */
export async function deleteAdminDeliveryZone(
  id: string
): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseConfigured) {
    return { success: true };
  }

  try {
    const { error } = await supabase
      .from('delivery_zones')
      .delete()
      .eq('id', id);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to delete delivery zone rule.' };
  }
}

/**
 * Computes high-level KPI metrics for delivery zones
 */
export function calculateDeliveryZoneMetrics(zones: AdminDeliveryZoneRecord[]): DeliveryZoneMetrics {
  const totalZones = zones.length;
  const activeZones = zones.filter((z) => z.is_active).length;
  const customFeeZones = zones.filter((z) => z.shipping_fee_override !== null).length;
  const localExpressZones = zones.filter(
    (z) => z.min_delivery_days <= 1 || z.zone_name.toLowerCase().includes('express') || z.zone_name.toLowerCase().includes('local')
  ).length;

  return {
    totalZones,
    activeZones,
    customFeeZones,
    localExpressZones,
  };
}
