import { supabase, isSupabaseConfigured } from './supabase';
import { 
  AdminCustomerSummary, 
  AdminCustomerDetail, 
  AdminCustomerMetrics, 
  CustomerSegment, 
  CustomerAddressSummary,
  AdminOrderDetailRecord,
  AdminOrderItemRecord,
  AdminPaymentRecord
} from '../types';

/**
 * Evaluates application-level RFM customer segmentation rules:
 * - VIP / Connoisseur: >= 3 orders OR lifetime spend >= ₹3,000
 * - High Return: cancellation/refund rate > 50% (for patrons with >= 2 orders)
 * - Inactive / At-Risk: last order was > 90 days ago
 * - Returning Patron: 2 orders
 * - First-Time Buyer: 1 order
 */
export function calculateCustomerSegment(
  totalOrders: number,
  lifetimeSpend: number,
  cancelledOrders: number,
  lastOrderDateStr: string
): CustomerSegment {
  if (totalOrders === 0) return 'new';

  const cancellationRate = totalOrders > 0 ? cancelledOrders / totalOrders : 0;
  if (totalOrders >= 2 && cancellationRate > 0.5) {
    return 'high_return';
  }

  if (totalOrders >= 3 || lifetimeSpend >= 3000) {
    return 'vip';
  }

  if (lastOrderDateStr) {
    const lastOrderTime = new Date(lastOrderDateStr).getTime();
    const ninetyDaysAgo = Date.now() - (90 * 24 * 60 * 60 * 1000);
    if (!isNaN(lastOrderTime) && lastOrderTime < ninetyDaysAgo) {
      return 'inactive';
    }
  }

  if (totalOrders === 2) {
    return 'returning';
  }

  return 'new';
}

/**
 * Normalizes email strings for deterministic customer aggregation
 */
export function normalizeCustomerEmail(email?: string | null): string {
  if (!email) return '';
  return email.trim().toLowerCase();
}

/**
 * Normalizes phone numbers (removes spaces, dashes, +91 prefixes)
 */
export function normalizeCustomerPhone(phone?: string | null): string {
  if (!phone) return '';
  const digitsOnly = phone.replace(/\D/g, '');
  if (digitsOnly.length === 12 && digitsOnly.startsWith('91')) {
    return digitsOnly.slice(2);
  }
  return digitsOnly;
}

/**
 * Fetches and groups all customers from both registered profiles and historical orders.
 * This reads existing authoritative tables without modifying any historical records.
 */
export async function getAdminCustomersList(options?: {
  search?: string;
  segment?: string;
  accountType?: 'all' | 'registered' | 'guest';
}): Promise<{ customers: AdminCustomerSummary[]; metrics: AdminCustomerMetrics }> {
  if (!isSupabaseConfigured) {
    // Return sample local mock customers if Supabase is offline
    const mockCustomers: AdminCustomerSummary[] = [
      {
        id: 'cust-mock-1',
        accountType: 'registered',
        registeredUserId: 'auth-user-1',
        name: 'Rajesh Sharma',
        email: 'rajesh.sharma@example.com',
        phone: '9876543210',
        segment: 'vip',
        totalOrders: 4,
        deliveredOrders: 4,
        cancelledOrders: 0,
        pendingOrders: 0,
        lifetimeSpend: 4250,
        averageOrderValue: 1062.5,
        firstOrderDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
        lastOrderDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        cities: ['Gorakhpur', 'Lucknow'],
        pincodes: ['273209', '226001'],
        preferredPaymentMethod: 'cod',
        couponsUsed: ['ZAIKA10', 'WELCOME50'],
        totalDiscountReceived: 250,
      },
      {
        id: 'cust-mock-2',
        accountType: 'guest',
        registeredUserId: null,
        name: 'Pooja Verma',
        email: 'pooja.verma@example.com',
        phone: '9812345678',
        segment: 'returning',
        totalOrders: 2,
        deliveredOrders: 2,
        cancelledOrders: 0,
        pendingOrders: 0,
        lifetimeSpend: 1480,
        averageOrderValue: 740,
        firstOrderDate: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(),
        lastOrderDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        cities: ['Delhi'],
        pincodes: ['110001'],
        preferredPaymentMethod: 'cod',
        couponsUsed: ['ZAIKA10'],
        totalDiscountReceived: 100,
      },
      {
        id: 'cust-mock-3',
        accountType: 'guest',
        registeredUserId: null,
        name: 'Amitabh Sen',
        email: 'amitabh.sen@example.com',
        phone: '9988776655',
        segment: 'new',
        totalOrders: 1,
        deliveredOrders: 0,
        cancelledOrders: 0,
        pendingOrders: 1,
        lifetimeSpend: 820,
        averageOrderValue: 820,
        firstOrderDate: new Date().toISOString(),
        lastOrderDate: new Date().toISOString(),
        cities: ['Varanasi'],
        pincodes: ['221001'],
        preferredPaymentMethod: 'cod',
        couponsUsed: [],
        totalDiscountReceived: 0,
      }
    ];

    const metrics: AdminCustomerMetrics = calculateCustomerMetrics(mockCustomers);
    return { customers: mockCustomers, metrics };
  }

  try {
    // 1. Fetch all customer profiles (Registered users) and all orders in parallel
    const [profilesRes, ordersRes] = await Promise.all([
      supabase
        .from('customer_profiles')
        .select('id, full_name, email, phone, dietary_preferences, is_active, created_at'),
      supabase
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
          delivery_pincode,
          created_at
        `)
        .order('created_at', { ascending: false })
    ]);

    if (profilesRes.error) {
      console.warn('Error fetching customer_profiles:', profilesRes.error);
    }
    if (ordersRes.error) {
      console.error('Error fetching orders for CRM:', ordersRes.error);
      throw ordersRes.error;
    }

    const profiles = profilesRes.data || [];
    const orders = ordersRes.data || [];

    // Map of normalized email -> aggregated customer profile data
    const customerMap = new Map<string, {
      id: string;
      accountType: 'registered' | 'guest';
      registeredUserId: string | null;
      name: string;
      email: string;
      phone: string;
      orders: any[];
      cities: Set<string>;
      pincodes: Set<string>;
      coupons: Set<string>;
      totalDiscount: number;
      paymentMethodsCount: Record<string, number>;
      firstOrderDate: string;
      lastOrderDate: string;
      createdAt: string;
    }>();

    // First seed with registered profiles
    for (const prof of profiles) {
      const normEmail = normalizeCustomerEmail(prof.email);
      if (!normEmail) continue;

      customerMap.set(normEmail, {
        id: prof.id,
        accountType: 'registered',
        registeredUserId: prof.id,
        name: prof.full_name || 'Registered Patron',
        email: prof.email,
        phone: prof.phone || '',
        orders: [],
        cities: new Set<string>(),
        pincodes: new Set<string>(),
        coupons: new Set<string>(),
        totalDiscount: 0,
        paymentMethodsCount: {},
        firstOrderDate: '',
        lastOrderDate: '',
        createdAt: prof.created_at || new Date().toISOString(),
      });
    }

    // Now process all orders to aggregate lifetime statistics
    for (const order of orders) {
      // Find identity: either via customer_id match or via guest_email/shipping email
      let email = normalizeCustomerEmail(order.guest_email || order.shipping_address?.email);
      
      // If order has registered customer_id, match against registered profile
      if (order.customer_id) {
        const foundProf = profiles.find((p) => p.id === order.customer_id);
        if (foundProf && foundProf.email) {
          email = normalizeCustomerEmail(foundProf.email);
        }
      }

      // If still no email, construct fallback identity using phone
      if (!email && order.customer_phone) {
        email = `phone_${normalizeCustomerPhone(order.customer_phone)}@guest.zaikaheritage.internal`;
      }

      if (!email) {
        email = `order_${order.id}@guest.zaikaheritage.internal`;
      }

      let customer = customerMap.get(email);
      if (!customer) {
        customer = {
          id: email,
          accountType: 'guest',
          registeredUserId: null,
          name: order.customer_name || 'Guest Shopper',
          email: order.guest_email || email,
          phone: order.customer_phone || order.shipping_address?.phone || '',
          orders: [],
          cities: new Set<string>(),
          pincodes: new Set<string>(),
          coupons: new Set<string>(),
          totalDiscount: 0,
          paymentMethodsCount: {},
          firstOrderDate: order.created_at,
          lastOrderDate: order.created_at,
          createdAt: order.created_at,
        };
        customerMap.set(email, customer);
      }

      // Update name and phone with most recent order details if guest
      if (customer.accountType === 'guest' && order.customer_name) {
        customer.name = order.customer_name;
      }
      if (!customer.phone && order.customer_phone) {
        customer.phone = order.customer_phone;
      }

      // Attach order
      customer.orders.push(order);

      // Track cities and pincodes
      const city = order.shipping_address?.city;
      if (city) customer.cities.add(city);
      const pin = order.delivery_pincode || order.shipping_address?.pincode;
      if (pin) customer.pincodes.add(pin);

      // Track coupons and discounts
      if (order.coupon_code) {
        customer.coupons.add(order.coupon_code);
      }
      const disc = Number(order.discount_amount) || 0;
      customer.totalDiscount += disc;

      // Track payment methods
      const pm = order.payment_method || 'cod';
      customer.paymentMethodsCount[pm] = (customer.paymentMethodsCount[pm] || 0) + 1;

      // Track date bounds
      const orderDate = order.created_at;
      if (!customer.lastOrderDate || new Date(orderDate) > new Date(customer.lastOrderDate)) {
        customer.lastOrderDate = orderDate;
      }
      if (!customer.firstOrderDate || new Date(orderDate) < new Date(customer.firstOrderDate)) {
        customer.firstOrderDate = orderDate;
      }
    }

    // Build summaries
    const summaries: AdminCustomerSummary[] = [];

    for (const [key, cust] of customerMap.entries()) {
      const totalOrders = cust.orders.length;
      
      // Calculate spend from delivered, confirmed, processing, shipped orders (excluding cancelled/refunded)
      const validOrders = cust.orders.filter((o) => o.order_status !== 'cancelled' && o.order_status !== 'refunded');
      const lifetimeSpend = validOrders.reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);
      const deliveredOrders = cust.orders.filter((o) => o.order_status === 'delivered').length;
      const cancelledOrders = cust.orders.filter((o) => o.order_status === 'cancelled' || o.order_status === 'refunded').length;
      const pendingOrders = cust.orders.filter((o) => ['confirmed', 'processing', 'shipped'].includes(o.order_status)).length;
      const averageOrderValue = validOrders.length > 0 ? lifetimeSpend / validOrders.length : 0;

      // Most used payment method
      let preferredPayment = 'cod';
      let maxPmCount = -1;
      for (const [pm, count] of Object.entries(cust.paymentMethodsCount)) {
        if (count > maxPmCount) {
          maxPmCount = count;
          preferredPayment = pm;
        }
      }

      const segment = calculateCustomerSegment(
        totalOrders,
        lifetimeSpend,
        cancelledOrders,
        cust.lastOrderDate || cust.createdAt
      );

      summaries.push({
        id: cust.id,
        accountType: cust.accountType,
        registeredUserId: cust.registeredUserId,
        name: cust.name,
        email: cust.email.includes('@guest.zaikaheritage.internal') ? 'Guest' : cust.email,
        phone: cust.phone,
        segment,
        totalOrders,
        deliveredOrders,
        cancelledOrders,
        pendingOrders,
        lifetimeSpend: Math.round(lifetimeSpend * 100) / 100,
        averageOrderValue: Math.round(averageOrderValue * 100) / 100,
        firstOrderDate: cust.firstOrderDate || cust.createdAt,
        lastOrderDate: cust.lastOrderDate || cust.createdAt,
        cities: Array.from(cust.cities),
        pincodes: Array.from(cust.pincodes),
        preferredPaymentMethod: preferredPayment,
        couponsUsed: Array.from(cust.coupons),
        totalDiscountReceived: Math.round(cust.totalDiscount * 100) / 100,
      });
    }

    // Sort by latest order or lifetime spend
    summaries.sort((a, b) => {
      const timeA = new Date(a.lastOrderDate).getTime() || 0;
      const timeB = new Date(b.lastOrderDate).getTime() || 0;
      return timeB - timeA;
    });

    const metrics = calculateCustomerMetrics(summaries);

    // Apply optional search & filter in memory
    let filtered = summaries;

    if (options?.accountType && options.accountType !== 'all') {
      filtered = filtered.filter((c) => c.accountType === options.accountType);
    }

    if (options?.segment && options.segment !== 'all') {
      filtered = filtered.filter((c) => c.segment === options.segment);
    }

    if (options?.search && options.search.trim()) {
      const q = options.search.trim().toLowerCase();
      filtered = filtered.filter((c) => 
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.cities.some((city) => city.toLowerCase().includes(q)) ||
        c.pincodes.some((pin) => pin.includes(q))
      );
    }

    return { customers: filtered, metrics };
  } catch (err) {
    console.error('Failed in getAdminCustomersList:', err);
    throw err;
  }
}

/**
 * Fetches full detailed customer profile, address history, and complete order timeline
 */
export async function getAdminCustomerDetail(
  customerId: string,
  emailOrIdentifier?: string
): Promise<AdminCustomerDetail | null> {
  if (!isSupabaseConfigured) {
    return null;
  }

  try {
    // 1. Fetch full customer list to locate summary
    const { customers } = await getAdminCustomersList();
    const summary = customers.find((c) => c.id === customerId || c.email === emailOrIdentifier);
    if (!summary) return null;

    // 2. Fetch all orders matching this customer
    let ordersQuery = supabase
      .from('orders')
      .select(`
        *,
        items:order_items(*),
        payments:payments(*)
      `)
      .order('created_at', { ascending: false });

    if (summary.registeredUserId && summary.email && !summary.email.includes('@guest.zaikaheritage.internal')) {
      const cleanEmail = summary.email.trim().toLowerCase();
      ordersQuery = ordersQuery.or(`customer_id.eq.${summary.registeredUserId},guest_email.eq.${cleanEmail}`);
    } else if (summary.registeredUserId) {
      ordersQuery = ordersQuery.eq('customer_id', summary.registeredUserId);
    } else if (summary.email && !summary.email.includes('@guest.zaikaheritage.internal')) {
      ordersQuery = ordersQuery.eq('guest_email', summary.email.trim().toLowerCase());
    } else if (summary.phone) {
      ordersQuery = ordersQuery.eq('customer_phone', summary.phone.trim());
    } else {
      ordersQuery = ordersQuery.eq('id', customerId);
    }

    const { data: ordersData, error: ordersError } = await ordersQuery;
    if (ordersError) {
      console.error('Error fetching customer detail orders:', ordersError);
    }

    const rawOrders = ordersData || [];

    // Map to AdminOrderDetailRecord
    const detailedOrders: AdminOrderDetailRecord[] = rawOrders.map((o) => ({
      id: o.id,
      customer_id: o.customer_id,
      guest_email: o.guest_email,
      customer_name: o.customer_name,
      customer_phone: o.customer_phone,
      shipping_address: o.shipping_address || {},
      subtotal: Number(o.subtotal || 0),
      discount_amount: Number(o.discount_amount || 0),
      shipping_fee: Number(o.shipping_fee || 0),
      total_amount: Number(o.total_amount || 0),
      coupon_code: o.coupon_code,
      order_status: o.order_status,
      payment_method: o.payment_method,
      payment_status: o.payment_status,
      admin_notes: o.admin_notes,
      customer_notes: o.customer_notes,
      delivery_pincode: o.delivery_pincode,
      estimated_delivery_from: o.estimated_delivery_from,
      estimated_delivery_to: o.estimated_delivery_to,
      created_at: o.created_at,
      updated_at: o.updated_at || o.created_at,
      items: (o.items || []).map((item: any) => ({
        id: item.id,
        order_id: item.order_id,
        product_id: item.product_id,
        variant_id: item.variant_id,
        product_name: item.product_name,
        variant_weight: item.variant_weight,
        unit_price: Number(item.unit_price || 0),
        mrp_at_purchase: Number(item.mrp_at_purchase || item.unit_price || 0),
        quantity: Number(item.quantity || 1),
        total_price: Number(item.total_price || 0),
        product_image_url: item.product_image_url,
        created_at: item.created_at,
      })),
      payments: (o.payments || []).map((pay: any) => ({
        id: pay.id,
        order_id: pay.order_id,
        payment_provider: pay.payment_provider,
        transaction_id: pay.transaction_id,
        payment_status: pay.payment_status,
        amount: Number(pay.amount || 0),
        currency: pay.currency || 'INR',
        payment_method: pay.payment_method,
        provider_response_metadata: pay.provider_response_metadata,
        created_at: pay.created_at,
        updated_at: pay.updated_at || pay.created_at,
      })),
    }));

    // Extract address history
    const addressMap = new Map<string, CustomerAddressSummary>();
    let codCount = 0;
    let onlineCount = 0;
    let codAmount = 0;
    let onlineAmount = 0;

    for (const o of detailedOrders) {
      // Payment distribution
      if (o.payment_method === 'cod') {
        codCount++;
        codAmount += o.total_amount;
      } else {
        onlineCount++;
        onlineAmount += o.total_amount;
      }

      // Address deduplication
      const addr = o.shipping_address;
      if (addr && addr.street) {
        const key = `${addr.street}_${addr.city}_${addr.pincode}`.toLowerCase();
        const existing = addressMap.get(key);
        if (existing) {
          existing.timesUsed++;
        } else {
          addressMap.set(key, {
            street: addr.street,
            apartment: addr.apartment,
            city: addr.city,
            state: addr.state,
            pincode: addr.pincode || o.delivery_pincode || '',
            landmark: addr.landmark,
            address_type: addr.address_type || 'Home',
            timesUsed: 1,
            lastUsedAt: o.created_at,
          });
        }
      }
    }

    const shippingAddressHistory = Array.from(addressMap.values());

    return {
      ...summary,
      shippingAddressHistory,
      orderHistory: detailedOrders,
      paymentDistribution: {
        codCount,
        onlineCount,
        codAmount: Math.round(codAmount * 100) / 100,
        onlineAmount: Math.round(onlineAmount * 100) / 100,
      }
    };
  } catch (err) {
    console.error('Failed in getAdminCustomerDetail:', err);
    throw err;
  }
}

/**
 * Calculates high-level aggregate KPI metrics for all customers
 */
export function calculateCustomerMetrics(customers: AdminCustomerSummary[]): AdminCustomerMetrics {
  const totalCustomers = customers.length;
  const registeredCount = customers.filter((c) => c.accountType === 'registered').length;
  const guestCount = customers.filter((c) => c.accountType === 'guest').length;
  const vipCount = customers.filter((c) => c.segment === 'vip').length;
  const returningCount = customers.filter((c) => c.segment === 'returning' || c.totalOrders >= 2).length;
  const newCount = customers.filter((c) => c.segment === 'new').length;

  const totalSpendAll = customers.reduce((sum, c) => sum + c.lifetimeSpend, 0);
  const averageLifetimeSpend = totalCustomers > 0 ? Math.round((totalSpendAll / totalCustomers) * 100) / 100 : 0;
  const multiOrderCustomers = customers.filter((c) => c.totalOrders > 1).length;
  const overallRepeatRate = totalCustomers > 0 ? Math.round((multiOrderCustomers / totalCustomers) * 100) : 0;

  return {
    totalCustomers,
    registeredCount,
    guestCount,
    vipCount,
    returningCount,
    newCount,
    averageLifetimeSpend,
    overallRepeatRate,
  };
}
