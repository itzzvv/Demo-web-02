import { supabase } from './supabase';
import { AdminDashboardMetrics } from '../types';

/**
 * Fetches real-time operational and analytics metrics for the Admin Dashboard
 */
export async function getAdminDashboardMetrics(): Promise<AdminDashboardMetrics> {
  try {
    // 1. Fetch Orders Metrics & Counts in parallel
    const [
      totalOrdersRes,
      pendingOrdersRes,
      processingOrdersRes,
      deliveredOrdersRes,
      customersRes,
      productsRes,
      lowStockRes,
      recentOrdersRes,
    ] = await Promise.all([
      // Total orders count
      supabase.from('orders').select('id, total_amount', { count: 'exact' }),
      
      // Pending orders count (awaiting dispatch or payment verification)
      supabase.from('orders').select('id', { count: 'exact', head: true }).eq('order_status', 'confirmed'),
      
      // Processing orders count (in preparation / packing)
      supabase.from('orders').select('id', { count: 'exact', head: true }).eq('order_status', 'processing'),
      
      // Delivered orders count
      supabase.from('orders').select('id', { count: 'exact', head: true }).eq('order_status', 'delivered'),
      
      // Total registered customers
      supabase.from('customer_profiles').select('id', { count: 'exact', head: true }),
      
      // Total active spice catalog items
      supabase.from('products').select('id', { count: 'exact', head: true }).eq('is_active', true),
      
      // Low stock variant alerts
      supabase.from('inventory').select(`
        variant_id,
        stock_quantity,
        low_stock_threshold
      `).lte('stock_quantity', 15).limit(5),
      
      // Recent orders list with snapshot details
      supabase
        .from('orders')
        .select(`
          id,
          customer_name,
          customer_phone,
          guest_email,
          total_amount,
          order_status,
          payment_status,
          payment_method,
          delivery_pincode,
          estimated_delivery_from,
          estimated_delivery_to,
          created_at
        `)
        .order('created_at', { ascending: false })
        .limit(10),
    ]);

    // Calculate total revenue from fetched orders
    let totalRevenue = 0;
    if (totalOrdersRes.data && Array.isArray(totalOrdersRes.data)) {
      totalRevenue = totalOrdersRes.data.reduce((sum, order) => sum + (Number(order.total_amount) || 0), 0);
    }

    return {
      totalOrders: totalOrdersRes.count || 0,
      pendingOrders: pendingOrdersRes.count || 0,
      processingOrders: processingOrdersRes.count || 0,
      deliveredOrders: deliveredOrdersRes.count || 0,
      totalRevenue,
      totalCustomers: customersRes.count || 0,
      activeProducts: productsRes.count || 0,
      lowStockVariants: lowStockRes.data?.length || 0,
      recentOrders: (recentOrdersRes.data || []).map((o) => ({
        id: o.id,
        customer_name: o.customer_name || 'Guest Connoisseur',
        customer_phone: o.customer_phone,
        guest_email: o.guest_email,
        total_amount: Number(o.total_amount) || 0,
        order_status: o.order_status || 'confirmed',
        payment_status: o.payment_status || 'pending',
        payment_method: o.payment_method || 'cod',
        delivery_pincode: o.delivery_pincode,
        estimated_delivery_from: o.estimated_delivery_from,
        estimated_delivery_to: o.estimated_delivery_to,
        created_at: o.created_at || new Date().toISOString(),
      })),
      lowStockItems: (lowStockRes.data || []).map((item) => ({
        variant_id: item.variant_id,
        stock_quantity: item.stock_quantity,
        low_stock_threshold: item.low_stock_threshold || 10,
      })),
      loading: false,
      lastUpdated: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    };
  } catch (error: any) {
    console.error('Error fetching admin metrics:', error);
    return {
      totalOrders: 0,
      pendingOrders: 0,
      processingOrders: 0,
      deliveredOrders: 0,
      totalRevenue: 0,
      totalCustomers: 0,
      activeProducts: 0,
      lowStockVariants: 0,
      recentOrders: [],
      loading: false,
      error: error?.message || 'Failed to load live database metrics.',
      lastUpdated: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    };
  }
}
