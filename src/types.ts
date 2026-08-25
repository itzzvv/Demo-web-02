export type ProductCategory = 
  | 'all'
  | 'masalas' 
  | 'whole-spices' 
  | 'ground-spices' 
  | 'regional-blends' 
  | 'combos' 
  | 'gift-boxes';

export type SpiceLevel = 1 | 2 | 3 | 4 | 5; // 1: Very Mild, 2: Mild, 3: Medium, 4: Hot, 5: Fiery

export interface WeightVariant {
  id?: string;
  weight: string; // e.g. "100g", "250g", "500g", "1kg", "Tin Pack (150g)"
  price: number;
  mrp: number;
  inStock: boolean;
  isLowStock?: boolean;
  unit: string;
}

export interface NutritionFacts {
  servingSize?: string;
  calories?: number | string;
  totalFat?: string;
  saturatedFat?: string;
  sodium?: string;
  totalCarbohydrates?: string;
  dietaryFiber?: string;
  protein?: string;
  curcuminContent?: string;
  essentialOils?: string;
  [key: string]: any;
}

export interface ProductFAQ {
  question: string;
  answer: string;
}

export interface ProductReview {
  id: string;
  author: string;
  location: string;
  rating: number;
  date: string;
  verified: boolean;
  title: string;
  comment: string;
  dishCooked?: string;
  helpfulCount: number;
}

export interface Product {
  id: string;
  name: string;
  hindiName?: string;
  tagline: string;
  category: ProductCategory;
  description: string;
  detailedStory: string;
  origin: string; // e.g. "Wayanad, Kerala" or "Salem, Tamil Nadu"
  harvestSeason: string;
  aromaProfile: string; // e.g. "Warm, woody, sweet-citrus"
  spiceLevel: SpiceLevel;
  bestFor: string[]; // e.g. ["Dum Biryani", "Paneer Tikka", "Mutton Rogan Josh"]
  ingredients: string[]; // e.g. ["Kashmiri Chilli", "Coriander", "Cumin", "Cardamom"]
  storageInstructions: string;
  badge?: string; // "Bestseller", "Single Origin", "GI Tagged", "Limited Harvest", "Save 20%"
  isBestseller?: boolean;
  isNewArrival?: boolean;
  images: {
    main: string;
    packaging: string;
    rawSpice: string;
    culinary: string;
  };
  variants: WeightVariant[];
  nutrition: NutritionFacts;
  cookingTips: {
    stepTitle: string;
    instruction: string;
  }[];
  faqs: ProductFAQ[];
  reviews: ProductReview[];
  rating: number;
  totalReviews: number;
}

export interface CartItem {
  id: string; // product.id + '-' + selectedVariant.weight
  product: Product;
  selectedVariant: WeightVariant;
  quantity: number;
}

export interface Address {
  fullName: string;
  phone: string;
  email: string;
  street: string;
  apartment: string;
  city: string;
  state: string;
  pincode: string;
  isDefault?: boolean;
}

export type DeliveryMethodType = 'standard' | 'express';

export interface DeliveryMethod {
  id: DeliveryMethodType;
  name: string;
  estimatedDays: string;
  price: number;
  description: string;
}

export type PaymentMethodType = 'upi' | 'card' | 'netbanking' | 'cod';

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  weight: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Order {
  id: string;
  date: string;
  items: OrderItem[];
  shippingAddress: Address;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethodType;
  paymentStatus: 'paid' | 'pending';
  subtotal: number;
  discount: number;
  discountCode?: string;
  shippingCharge: number;
  total: number;
  status: 'processing' | 'packed' | 'shipped' | 'out_for_delivery' | 'delivered';
  trackingNumber: string;
  estimatedDeliveryDate: string;
}

export interface FilterState {
  searchQuery: string;
  category: ProductCategory;
  spiceLevels: number[];
  priceRange: [number, number];
  minRating: number;
  weightFilter: string;
  inStockOnly: boolean;
  sortBy: 'popular' | 'bestselling' | 'price-asc' | 'price-desc' | 'rating' | 'newest';
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'error';
  title: string;
  message: string;
}

export interface PromoCode {
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  minCart?: number;
  maxDiscount?: number | null;
  description: string;
}

export interface CouponSuggestion {
  code: string;
  discount: number;
  message: string;
}

export interface CouponValidationResult {
  valid: boolean;
  coupon?: PromoCode;
  discountAmount?: number;
  error?: string;
  amountNeeded?: number;
  betterSuggestion?: CouponSuggestion;
}

export type AdminRole = 
  | 'super_admin' 
  | 'order_manager' 
  | 'inventory_manager' 
  | 'content_manager'
  | 'content_editor';

export interface AdminUser {
  id: string;
  email?: string;
  full_name?: string;
  role: AdminRole;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

export type AdminTab = 
  | 'dashboard'
  | 'products'
  | 'categories'
  | 'inventory'
  | 'orders'
  | 'customers'
  | 'coupons'
  | 'reviews'
  | 'delivery-zones'
  | 'homepage-content'
  | 'store-settings'
  | 'admin-users';

export type AdminOrderStatus = 
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded';

export type AdminPaymentStatus = 
  | 'pending'
  | 'paid'
  | 'failed'
  | 'refunded';

export type AdminPaymentMethod = 
  | 'cod'
  | 'razorpay'
  | 'stripe'
  | 'upi_qr'
  | 'netbanking';

export interface AdminShippingAddressData {
  fullName?: string;
  phone?: string;
  email?: string;
  street?: string;
  apartment?: string;
  city?: string;
  state?: string;
  pincode?: string;
  [key: string]: any;
}

export interface AdminOrderRecord {
  id: string;
  customer_id: string | null;
  guest_email: string | null;
  customer_name: string;
  customer_phone: string;
  shipping_address: AdminShippingAddressData;
  subtotal: number;
  discount_amount: number;
  shipping_fee: number;
  total_amount: number;
  coupon_code: string | null;
  order_status: AdminOrderStatus;
  payment_method: AdminPaymentMethod;
  payment_status: AdminPaymentStatus;
  admin_notes: string | null;
  customer_notes: string | null;
  delivery_pincode: string | null;
  estimated_delivery_from: string | null;
  estimated_delivery_to: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminOrderItemRecord {
  id: string;
  order_id: string;
  product_id: string | null;
  variant_id: string | null;
  product_name: string;
  variant_weight: string;
  unit_price: number;
  mrp_at_purchase: number;
  quantity: number;
  total_price: number;
  product_image_url: string | null;
  created_at: string;
}

export interface AdminPaymentRecord {
  id: string;
  order_id: string;
  payment_provider: string;
  transaction_id: string | null;
  payment_status: AdminPaymentStatus;
  amount: number;
  currency: string;
  payment_method: string;
  provider_response_metadata?: any;
  created_at: string;
  updated_at: string;
}

export interface AdminOrderDetailRecord extends AdminOrderRecord {
  items: AdminOrderItemRecord[];
  payments: AdminPaymentRecord[];
}

export interface AdminDashboardMetrics {
  totalOrders: number;
  pendingOrders: number;
  processingOrders: number;
  deliveredOrders: number;
  totalRevenue: number;
  totalCustomers: number;
  activeProducts: number;
  lowStockVariants: number;
  recentOrders: Array<{
    id: string;
    customer_name: string;
    customer_phone?: string;
    guest_email?: string;
    total_amount: number;
    order_status: string;
    payment_status: string;
    payment_method: string;
    delivery_pincode?: string;
    estimated_delivery_from?: string;
    estimated_delivery_to?: string;
    created_at: string;
  }>;
  lowStockItems?: Array<{
    variant_id: string;
    product_name?: string;
    variant_weight?: string;
    stock_quantity: number;
    low_stock_threshold: number;
  }>;
  loading: boolean;
  error?: string | null;
  lastUpdated?: string;
}

// Phase 3: Coupon Management Types
export type CouponDiscountType = 'percentage' | 'fixed';

export interface AdminCouponRecord {
  id: string;
  code: string;
  discount_type: CouponDiscountType;
  discount_value: number;
  min_order_amount: number;
  max_discount_amount: number | null;
  usage_limit: number | null;
  times_used: number;
  description: string | null;
  is_active: boolean;
  expires_at: string | null;
  created_at: string;
}

export interface CreateAdminCouponInput {
  code: string;
  discount_type: CouponDiscountType;
  discount_value: number;
  min_order_amount?: number;
  max_discount_amount?: number | null;
  usage_limit?: number | null;
  description?: string | null;
  is_active?: boolean;
  expires_at?: string | null;
}

export interface UpdateAdminCouponInput {
  code?: string;
  discount_type?: CouponDiscountType;
  discount_value?: number;
  min_order_amount?: number;
  max_discount_amount?: number | null;
  usage_limit?: number | null;
  description?: string | null;
  is_active?: boolean;
  expires_at?: string | null;
}

export interface AdminCouponMetrics {
  totalCoupons: number;
  activeCoupons: number;
  totalRedemptions: number;
  expiredOrExhausted: number;
}

export interface AdminDeliveryZoneRecord {
  id: string;
  zone_name: string;
  pincode: string;
  min_delivery_days: number;
  max_delivery_days: number;
  shipping_fee_override: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateDeliveryZoneInput {
  zone_name: string;
  pincode: string;
  min_delivery_days: number;
  max_delivery_days: number;
  shipping_fee_override?: number | null;
  is_active?: boolean;
}

export interface UpdateDeliveryZoneInput {
  zone_name?: string;
  pincode?: string;
  min_delivery_days?: number;
  max_delivery_days?: number;
  shipping_fee_override?: number | null;
  is_active?: boolean;
}

export interface DeliveryZoneMetrics {
  totalZones: number;
  activeZones: number;
  customFeeZones: number;
  localExpressZones: number;
}

// ==============================================================================
// PHASE 5: CUSTOMER SANCTUARY & LIFETIME CRM TYPES
// ==============================================================================

export type CustomerSegment = 
  | 'vip' 
  | 'returning' 
  | 'new' 
  | 'inactive' 
  | 'high_return';

export type CustomerAccountType = 'registered' | 'guest';

export interface CustomerAddressSummary {
  street?: string;
  apartment?: string;
  city?: string;
  state?: string;
  pincode?: string;
  landmark?: string;
  address_type?: string;
  timesUsed: number;
  lastUsedAt: string;
}

export interface AdminCustomerSummary {
  id: string; // email if guest, UUID if registered
  accountType: CustomerAccountType;
  registeredUserId: string | null;
  name: string;
  email: string;
  phone: string;
  segment: CustomerSegment;
  totalOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  pendingOrders: number;
  lifetimeSpend: number;
  averageOrderValue: number;
  firstOrderDate: string;
  lastOrderDate: string;
  cities: string[];
  pincodes: string[];
  preferredPaymentMethod: string;
  couponsUsed: string[];
  totalDiscountReceived: number;
}

export interface AdminCustomerDetail extends AdminCustomerSummary {
  dietaryPreferences?: string[];
  savedAddresses?: any[];
  shippingAddressHistory: CustomerAddressSummary[];
  orderHistory: AdminOrderDetailRecord[];
  paymentDistribution: {
    codCount: number;
    onlineCount: number;
    codAmount: number;
    onlineAmount: number;
  };
}

export interface AdminCustomerMetrics {
  totalCustomers: number;
  registeredCount: number;
  guestCount: number;
  vipCount: number;
  returningCount: number;
  newCount: number;
  averageLifetimeSpend: number;
  overallRepeatRate: number; // percentage
}

// ==============================================================================
// PHASE 8A-2: ADMIN REVIEWS & MODERATION TYPES
// ==============================================================================

export interface AdminReviewRecord {
  id: string;
  product_id: string;
  customer_id: string | null;
  author_name: string;
  location: string | null;
  rating: number;
  title: string | null;
  comment: string;
  dish_cooked: string | null;
  verified_purchase: boolean;
  is_approved: boolean;
  helpful_count: number;
  created_at: string;
  product?: {
    id: string;
    name: string;
    hindi_name?: string | null;
    image_url?: string | null;
  } | null;
  customer?: {
    id: string;
    full_name: string;
    email: string;
    phone?: string | null;
  } | null;
}

export interface AdminReviewMetrics {
  totalReviews: number;
  approvedReviews: number;
  pendingReviews: number;
  averageRating: number;
  verifiedPurchases: number;
}

// ==============================================================================
// PHASE 6: CUSTOMER ACCOUNTS & ORDER TRACKING TYPES
// ==============================================================================

export interface CustomerSavedAddress {
  id: string;
  label: 'Home' | 'Work' | 'Other' | string;
  fullName: string;
  phone: string;
  street: string;
  apartment?: string;
  city: string;
  state: string;
  pincode: string;
  landmark?: string;
  isDefault: boolean;
}

export interface CustomerProfile {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  savedAddresses: CustomerSavedAddress[];
  dietaryPreferences?: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerOrderItem {
  id: string;
  productId: string;
  productName: string;
  variantWeight: string;
  unitPrice: number;
  mrpAtPurchase: number;
  quantity: number;
  totalPrice: number;
  productImageUrl?: string;
}

export interface CustomerOrderRecord {
  id: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  shippingAddress: {
    fullName?: string;
    phone?: string;
    email?: string;
    street?: string;
    apartment?: string;
    city?: string;
    state?: string;
    pincode?: string;
    landmark?: string;
    address_type?: string;
  };
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  totalAmount: number;
  couponCode?: string;
  orderStatus: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded' | string;
  paymentMethod: string;
  paymentStatus: string;
  customerNotes?: string;
  deliveryPincode?: string;
  estimatedDeliveryFrom?: string;
  estimatedDeliveryTo?: string;
  createdAt: string;
  updatedAt: string;
  items: CustomerOrderItem[];
}

export interface StoreBusinessAddress {
  street?: string;
  city?: string;
  state?: string;
  country?: string;
  pincode?: string;
}

export interface StoreSocialLinks {
  instagram?: string;
  facebook?: string;
  youtube?: string;
  twitter?: string;
}

export interface StoreSeoSettings {
  meta_title?: string;
  meta_description?: string;
  meta_keywords?: string;
}

export type StoreClosureMode = 'holiday' | 'maintenance' | 'temporary' | 'closed';

export interface StoreSettings {
  id: string;
  store_name: string;
  logo_url: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  free_delivery_threshold: number;
  default_shipping_fee: number;
  currency: string;
  currency_symbol: string;
  business_address: StoreBusinessAddress | null;
  is_store_open: boolean;
  is_cod_enabled: boolean;
  processing_buffer_min_days: number;
  processing_buffer_max_days: number;
  // Phase 7C-1 additions
  legal_business_name?: string | null;
  gstin?: string | null;
  fssai_license_number?: string | null;
  whatsapp_number?: string | null;
  social_links?: StoreSocialLinks | null;
  seo_settings?: StoreSeoSettings | null;
  // Phase 7C-2 additions (Store Closure & Operations)
  closure_mode?: StoreClosureMode | null;
  closure_message?: string | null;
  maintenance_message?: string | null;
  reopening_at?: string | null;
  updated_at?: string;
}

