import { supabase } from './supabase';
import { 
  AdminOrderRecord, 
  AdminOrderDetailRecord, 
  AdminOrderItemRecord, 
  AdminPaymentRecord, 
  AdminOrderStatus, 
  AdminPaymentStatus 
} from '../types';

/**
 * Formats a real UUID or raw order ID into a human-readable customer-facing reference
 * Example: '98d361c4-1188-4228-a400-f92592534a62' -> 'ZH-98D361C4'
 */
export function formatDisplayOrderId(id: string): string {
  if (!id) return 'ZH-UNKNOWN';
  if (id.startsWith('ZH-')) return id;
  const cleanHex = id.replace(/[^a-zA-Z0-9]/g, '');
  const prefix = cleanHex.slice(0, 8).toUpperCase();
  return `ZH-${prefix}`;
}

/**
 * Validates allowed status transitions according to the state machine
 */
export const ALLOWED_STATUS_TRANSITIONS: Record<AdminOrderStatus, AdminOrderStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered', 'cancelled'],
  delivered: ['refunded'],
  cancelled: [],
  refunded: []
};

export interface FetchAdminOrdersFilters {
  status?: string;
  paymentMethod?: string;
  paymentStatus?: string;
  searchQuery?: string;
  page?: number;
  pageSize?: number;
}

export interface FetchAdminOrdersResponse {
  data: AdminOrderRecord[];
  totalCount: number;
  error: string | null;
}

/**
 * Fetches the paginated list of real orders from Supabase with RLS
 */
export async function fetchAdminOrdersList(
  filters: FetchAdminOrdersFilters = {}
): Promise<FetchAdminOrdersResponse> {
  try {
    const {
      status = 'all',
      paymentMethod = 'all',
      paymentStatus = 'all',
      searchQuery = '',
      page = 1,
      pageSize = 20,
    } = filters;

    let query = supabase
      .from('orders')
      .select('*', { count: 'exact' });

    // Status Filter
    if (status && status !== 'all') {
      query = query.eq('order_status', status);
    }

    // Payment Method Filter
    if (paymentMethod && paymentMethod !== 'all') {
      query = query.eq('payment_method', paymentMethod);
    }

    // Payment Status Filter
    if (paymentStatus && paymentStatus !== 'all') {
      query = query.eq('payment_status', paymentStatus);
    }

    // Free-text Search (ID, customer name, phone, guest email, delivery pincode, coupon)
    const trimmedSearch = searchQuery.trim();
    if (trimmedSearch) {
      query = query.or(
        `customer_name.ilike.%${trimmedSearch}%,customer_phone.ilike.%${trimmedSearch}%,guest_email.ilike.%${trimmedSearch}%,delivery_pincode.ilike.%${trimmedSearch}%,coupon_code.ilike.%${trimmedSearch}%,id.ilike.%${trimmedSearch}%`
      );
    }

    // Ordering: Newest first
    query = query.order('created_at', { ascending: false });

    // Pagination
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;
    query = query.range(from, to);

    const { data, count, error } = await query;

    if (error) {
      console.error('[fetchAdminOrdersList] Supabase query error:', error);
      return {
        data: [],
        totalCount: 0,
        error: error.message || 'Failed to query orders from database.'
      };
    }

    const orders: AdminOrderRecord[] = (data || []).map((row: any) => ({
      id: row.id,
      customer_id: row.customer_id,
      guest_email: row.guest_email,
      customer_name: row.customer_name || 'Customer',
      customer_phone: row.customer_phone || '',
      shipping_address: typeof row.shipping_address === 'string' 
        ? JSON.parse(row.shipping_address) 
        : (row.shipping_address || {}),
      subtotal: Number(row.subtotal) || 0,
      discount_amount: Number(row.discount_amount) || 0,
      shipping_fee: Number(row.shipping_fee) || 0,
      total_amount: Number(row.total_amount) || 0,
      coupon_code: row.coupon_code || null,
      order_status: row.order_status || 'confirmed',
      payment_method: row.payment_method || 'cod',
      payment_status: row.payment_status || 'pending',
      admin_notes: row.admin_notes || null,
      customer_notes: row.customer_notes || null,
      delivery_pincode: row.delivery_pincode || null,
      estimated_delivery_from: row.estimated_delivery_from || null,
      estimated_delivery_to: row.estimated_delivery_to || null,
      created_at: row.created_at || new Date().toISOString(),
      updated_at: row.updated_at || new Date().toISOString(),
    }));

    return {
      data: orders,
      totalCount: count || orders.length,
      error: null,
    };
  } catch (err: any) {
    console.error('[fetchAdminOrdersList] Unexpected error:', err);
    return {
      data: [],
      totalCount: 0,
      error: err?.message || 'An unexpected error occurred while fetching orders.',
    };
  }
}

/**
 * Fetches a single order with its full relational snapshot (order_items, payments)
 */
export async function fetchAdminOrderDetail(
  orderId: string
): Promise<{ data: AdminOrderDetailRecord | null; error: string | null }> {
  try {
    if (!orderId) {
      return { data: null, error: 'Order ID is required.' };
    }

    // 1. Fetch Order Record
    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (orderError || !orderData) {
      console.error('[fetchAdminOrderDetail] Order fetch error:', orderError);
      return { 
        data: null, 
        error: orderError?.message || 'Order record not found.' 
      };
    }

    // 2. Fetch Order Line Items & Payment Records in parallel
    const [itemsRes, paymentsRes] = await Promise.all([
      supabase
        .from('order_items')
        .select('*')
        .eq('order_id', orderId)
        .order('created_at', { ascending: true }),
      supabase
        .from('payments')
        .select('*')
        .eq('order_id', orderId)
        .order('created_at', { ascending: false }),
    ]);

    if (itemsRes.error) {
      console.warn('[fetchAdminOrderDetail] Line items error:', itemsRes.error);
    }
    if (paymentsRes.error) {
      console.warn('[fetchAdminOrderDetail] Payments error:', paymentsRes.error);
    }

    const items: AdminOrderItemRecord[] = (itemsRes.data || []).map((item: any) => ({
      id: item.id,
      order_id: item.order_id,
      product_id: item.product_id,
      variant_id: item.variant_id,
      product_name: item.product_name,
      variant_weight: item.variant_weight,
      unit_price: Number(item.unit_price) || 0,
      mrp_at_purchase: Number(item.mrp_at_purchase) || Number(item.unit_price) || 0,
      quantity: Number(item.quantity) || 1,
      total_price: Number(item.total_price) || 0,
      product_image_url: item.product_image_url || null,
      created_at: item.created_at || new Date().toISOString(),
    }));

    const payments: AdminPaymentRecord[] = (paymentsRes.data || []).map((p: any) => ({
      id: p.id,
      order_id: p.order_id,
      payment_provider: p.payment_provider || 'cod',
      transaction_id: p.transaction_id || null,
      payment_status: p.payment_status || 'pending',
      amount: Number(p.amount) || Number(orderData.total_amount) || 0,
      currency: p.currency || 'INR',
      payment_method: p.payment_method || orderData.payment_method || 'cod',
      provider_response_metadata: p.provider_response_metadata || {},
      created_at: p.created_at || new Date().toISOString(),
      updated_at: p.updated_at || new Date().toISOString(),
    }));

    const orderDetail: AdminOrderDetailRecord = {
      id: orderData.id,
      customer_id: orderData.customer_id,
      guest_email: orderData.guest_email,
      customer_name: orderData.customer_name || 'Customer',
      customer_phone: orderData.customer_phone || '',
      shipping_address: typeof orderData.shipping_address === 'string'
        ? JSON.parse(orderData.shipping_address)
        : (orderData.shipping_address || {}),
      subtotal: Number(orderData.subtotal) || 0,
      discount_amount: Number(orderData.discount_amount) || 0,
      shipping_fee: Number(orderData.shipping_fee) || 0,
      total_amount: Number(orderData.total_amount) || 0,
      coupon_code: orderData.coupon_code || null,
      order_status: orderData.order_status || 'confirmed',
      payment_method: orderData.payment_method || 'cod',
      payment_status: orderData.payment_status || 'pending',
      admin_notes: orderData.admin_notes || null,
      customer_notes: orderData.customer_notes || null,
      delivery_pincode: orderData.delivery_pincode || null,
      estimated_delivery_from: orderData.estimated_delivery_from || null,
      estimated_delivery_to: orderData.estimated_delivery_to || null,
      created_at: orderData.created_at || new Date().toISOString(),
      updated_at: orderData.updated_at || new Date().toISOString(),
      items,
      payments,
    };

    return { data: orderDetail, error: null };
  } catch (err: any) {
    console.error('[fetchAdminOrderDetail] Unexpected error:', err);
    return { 
      data: null, 
      error: err?.message || 'An unexpected error occurred while loading order details.' 
    };
  }
}

/**
 * Updates an order status with atomic validation against allowed state transitions.
 * Does NOT alter or re-deduct inventory.
 */
export async function updateAdminOrderStatus(
  orderId: string,
  newStatus: AdminOrderStatus,
  options?: {
    adminNotes?: string;
    markPaymentPaid?: boolean;
  }
): Promise<{ success: boolean; error: string | null }> {
  try {
    if (!orderId) {
      return { success: false, error: 'Order ID is required.' };
    }

    // 1. Fetch current order to validate transition
    const { data: currentOrder, error: fetchErr } = await supabase
      .from('orders')
      .select('order_status, payment_status, payment_method')
      .eq('id', orderId)
      .single();

    if (fetchErr || !currentOrder) {
      return { success: false, error: fetchErr?.message || 'Failed to verify current order status.' };
    }

    const currentStatus = currentOrder.order_status as AdminOrderStatus;
    const allowedNext = ALLOWED_STATUS_TRANSITIONS[currentStatus] || [];

    // If attempting an invalid transition, enforce state machine unless same status
    if (currentStatus !== newStatus && !allowedNext.includes(newStatus)) {
      return {
        success: false,
        error: `Invalid status transition from "${currentStatus}" to "${newStatus}". Allowed transitions: ${allowedNext.join(', ') || 'None (Terminal state)'}.`
      };
    }

    // 2. Prepare order update payload
    const updatePayload: Record<string, any> = {
      order_status: newStatus,
      updated_at: new Date().toISOString(),
    };

    if (options?.adminNotes !== undefined) {
      updatePayload.admin_notes = options.adminNotes;
    }

    // Auto-mark COD as paid if delivered and requested
    if (options?.markPaymentPaid) {
      updatePayload.payment_status = 'paid';
    }

    const { error: updateError } = await supabase
      .from('orders')
      .update(updatePayload)
      .eq('id', orderId);

    if (updateError) {
      console.error('[updateAdminOrderStatus] Update error:', updateError);
      return { success: false, error: updateError.message || 'Failed to update order status in database.' };
    }

    // 3. If marking payment as paid, also update payments ledger record
    if (options?.markPaymentPaid) {
      const { error: paymentUpdateErr } = await supabase
        .from('payments')
        .update({ 
          payment_status: 'paid', 
          updated_at: new Date().toISOString() 
        })
        .eq('order_id', orderId);

      if (paymentUpdateErr) {
        console.warn('[updateAdminOrderStatus] Payment record status update warning:', paymentUpdateErr);
      }
    }

    return { success: true, error: null };
  } catch (err: any) {
    console.error('[updateAdminOrderStatus] Unexpected error:', err);
    return { success: false, error: err?.message || 'An unexpected error occurred while updating status.' };
  }
}

/**
 * Updates internal administrator notes for an order
 */
export async function updateAdminOrderNotes(
  orderId: string,
  adminNotes: string
): Promise<{ success: boolean; error: string | null }> {
  try {
    const { error } = await supabase
      .from('orders')
      .update({
        admin_notes: adminNotes,
        updated_at: new Date().toISOString(),
      })
      .eq('id', orderId);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, error: null };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to save admin notes.' };
  }
}
