import React, { useState, useEffect, useMemo } from 'react';
import { 
  PRODUCTS, 
  CATEGORIES 
} from './data/products';
import { getProducts, submitOrderToSupabase, validateCouponDetails } from './lib/db';
import { 
  Product, 
  ProductCategory, 
  CartItem, 
  WeightVariant, 
  Order,
  PromoCode,
  CouponValidationResult,
  CouponSuggestion,
  CustomerProfile
} from './types';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import { 
  getCustomerProfile, 
  formatCustomerProfile, 
  customerSignOut, 
  linkVerifiedGuestOrders,
  saveCachedCustomerOrder,
  setCachedCustomerProfile
} from './lib/customerAuth';
import { getPublicStoreSettings, PublicStoreSettings, DEFAULT_PUBLIC_STORE_SETTINGS } from './lib/storeSettings';
import { Header } from './components/Header';
import { StoreClosureBanner } from './components/StoreClosureBanner';
import { HeroSection } from './components/HeroSection';
import { CategorySection } from './components/CategorySection';
import { ProductCard } from './components/ProductCard';
import { SpecialOfferSection } from './components/SpecialOfferSection';
import { BrandStorySection } from './components/BrandStorySection';
import { TrustSection } from './components/TrustSection';
import { Footer } from './components/Footer';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { OrderConfirmationModal } from './components/OrderConfirmationModal';
import { SearchAndFilterModal } from './components/SearchAndFilterModal';
import { SpiceQuizModal } from './components/SpiceQuizModal';
import { WishlistModal } from './components/WishlistModal';
import { CustomerAuthModal } from './components/customer/CustomerAuthModal';
import { CustomerAccountModal } from './components/customer/CustomerAccountModal';
import { AdminApp } from './components/admin/AdminApp';
import { AdminPreviewGate } from './components/demo/AdminPreviewGate';
import { 
  Sparkles, 
  Flame, 
  SlidersHorizontal, 
  Check, 
  ShoppingBag,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

export default function App() {
  // Route State: Check for /admin, #admin, or recovery token parameters
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => {
    return (
      window.location.pathname.startsWith('/admin') ||
      window.location.hash.startsWith('#admin') ||
      window.location.hash.startsWith('#/admin') ||
      window.location.hash.includes('type=recovery') ||
      window.location.search.includes('type=recovery')
    );
  });

  // Demo Preview State (Temporary client presentation feature)
  const [isDemoGateOpen, setIsDemoGateOpen] = useState<boolean>(false);
  const [isDemoPreviewOpen, setIsDemoPreviewOpen] = useState<boolean>(() => {
    return (
      window.location.hash.startsWith('#demo-admin') ||
      window.location.hash.startsWith('#/demo-admin') ||
      window.location.search.includes('demo=admin')
    );
  });

  useEffect(() => {
    const handleLocationChange = () => {
      setIsAdminRoute(
        window.location.pathname.startsWith('/admin') ||
        window.location.hash.startsWith('#admin') ||
        window.location.hash.startsWith('#/admin') ||
        window.location.hash.includes('type=recovery') ||
        window.location.search.includes('type=recovery')
      );
      setIsDemoPreviewOpen(
        window.location.hash.startsWith('#demo-admin') ||
        window.location.hash.startsWith('#/demo-admin') ||
        window.location.search.includes('demo=admin')
      );
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);

    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  const navigateToAdmin = () => {
    window.history.pushState({}, '', '/admin');
    setIsAdminRoute(true);
  };

  const navigateToStorefront = () => {
    window.history.pushState({}, '', '/');
    setIsAdminRoute(false);
  };

  // State Management
  const [productList, setProductList] = useState<Product[]>(PRODUCTS);
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('all');
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc' | 'rating'>('popular');
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('zaika_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('zaika_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Modal States
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  // Customer Account States (Phase 6)
  const [customerProfile, setCustomerProfile] = useState<CustomerProfile | null>(null);
  const [isCustomerAuthOpen, setIsCustomerAuthOpen] = useState(false);
  const [customerAuthMode, setCustomerAuthMode] = useState<'signin' | 'signup' | 'forgot_password'>('signin');
  const [isCustomerAccountOpen, setIsCustomerAccountOpen] = useState(false);
  const [customerAccountTab, setCustomerAccountTab] = useState<'orders' | 'addresses' | 'profile'>('orders');

  // Supabase Customer Auth Listener
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    // 1. Check existing customer session on mount
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        linkVerifiedGuestOrders().catch(() => {});
        const prof = await getCustomerProfile(session.user.id);
        if (prof) {
          setCustomerProfile(prof);
        } else {
          const metaName = session.user.user_metadata?.full_name || 'Valued Patron';
          setCustomerProfile({
            id: session.user.id,
            fullName: metaName,
            email: session.user.email || '',
            phone: session.user.user_metadata?.phone || '',
            savedAddresses: [],
            isActive: true,
            createdAt: session.user.created_at || new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
        }
      }
    });

    // 2. Subscribe to auth state updates
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        if (session?.user) {
          if (event === 'SIGNED_IN') {
            linkVerifiedGuestOrders().catch(() => {});
          }
          const prof = await getCustomerProfile(session.user.id);
          if (prof) {
            setCustomerProfile(prof);
          } else {
            const metaName = session.user.user_metadata?.full_name || 'Valued Patron';
            setCustomerProfile({
              id: session.user.id,
              fullName: metaName,
              email: session.user.email || '',
              phone: session.user.user_metadata?.phone || '',
              savedAddresses: [],
              isActive: true,
              createdAt: session.user.created_at || new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            });
          }
        }
      } else if (event === 'SIGNED_OUT') {
        setCustomerProfile(null);
        setCachedCustomerProfile(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleOpenCustomerAuth = (mode: 'signin' | 'signup' | 'forgot_password' = 'signin') => {
    setCustomerAuthMode(mode);
    setIsCustomerAuthOpen(true);
  };

  const handleOpenCustomerAccount = (tab: 'orders' | 'addresses' | 'profile' = 'orders') => {
    setCustomerAccountTab(tab);
    setIsCustomerAccountOpen(true);
  };

  const handleCustomerSignOut = async () => {
    try {
      await customerSignOut();
    } catch (err) {
      console.error('Customer sign out error:', err);
    } finally {
      setCustomerProfile(null);
      showToast('Signed out of patron account.');
    }
  };

  // Promo Code State
  const [appliedPromo, setAppliedPromo] = useState<string>('');
  const [appliedCoupon, setAppliedCoupon] = useState<PromoCode | null>(null);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [couponSuggestion, setCouponSuggestion] = useState<CouponSuggestion | null>(null);

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<{ text: string; icon?: string } | null>(null);

  const showToast = (text: string) => {
    setToastMessage({ text });
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Fetch live active products from Supabase
  const loadLiveProducts = () => {
    getProducts().then((liveProducts) => {
      if (liveProducts) {
        setProductList(liveProducts);
        // If quickViewProduct is currently open, refresh its variant data or close if deactivated
        setQuickViewProduct((current) => {
          if (!current) return null;
          const updated = liveProducts.find((p) => p.id === current.id);
          return updated || null;
        });

        // Sync existing cart items' inStock status with live data
        setCart((prevCart) =>
          prevCart.map((item) => {
            const liveProd = liveProducts.find(
              (p) => p.id === item.product.id || p.name.trim().toLowerCase() === item.product.name.trim().toLowerCase()
            );
            if (!liveProd) return item;
            const liveVariant = liveProd.variants.find(
              (v) => (v.id && item.selectedVariant.id && v.id === item.selectedVariant.id) || v.weight.trim().toLowerCase() === item.selectedVariant.weight.trim().toLowerCase()
            );
            if (!liveVariant) return item;
            return {
              ...item,
              product: liveProd,
              selectedVariant: {
                ...item.selectedVariant,
                ...liveVariant,
                inStock: liveVariant.inStock,
                isLowStock: liveVariant.isLowStock,
              },
            };
          })
        );
      }
    });
  };

  useEffect(() => {
    loadLiveProducts();

    const handleCatalogUpdate = () => {
      loadLiveProducts();
    };

    window.addEventListener('catalog_updated', handleCatalogUpdate);
    window.addEventListener('focus', handleCatalogUpdate);

    return () => {
      window.removeEventListener('catalog_updated', handleCatalogUpdate);
      window.removeEventListener('focus', handleCatalogUpdate);
    };
  }, []);

  // Store Settings (Phase 7B Storefront Synchronization)
  const [storeSettings, setStoreSettings] = useState<PublicStoreSettings>(DEFAULT_PUBLIC_STORE_SETTINGS);

  const loadStoreSettings = () => {
    getPublicStoreSettings()
      .then((settings) => {
        if (settings) {
          setStoreSettings(settings);
        }
      })
      .catch((err) => {
        console.warn('Failed to refresh storefront settings:', err);
      });
  };

  useEffect(() => {
    loadStoreSettings();

    const handleSettingsUpdate = () => {
      loadStoreSettings();
    };

    window.addEventListener('store_settings_updated', handleSettingsUpdate);
    window.addEventListener('focus', handleSettingsUpdate);

    return () => {
      window.removeEventListener('store_settings_updated', handleSettingsUpdate);
      window.removeEventListener('focus', handleSettingsUpdate);
    };
  }, []);

  // Dynamic SEO Synchronization (Phase 7C-1)
  useEffect(() => {
    if (isAdminRoute) {
      document.title = 'Admin Operations Portal | Zaika Heritage';
      return;
    }

    const defaultTitle = `${storeSettings?.store_name || 'Zaika Heritage'} | Artisanal Indian Spices & Royal Masalas`;
    const seoTitle = storeSettings?.seo_settings?.meta_title?.trim() || defaultTitle;
    document.title = seoTitle;

    // Helper to safely set or create meta tag
    const setMetaTag = (attrName: 'name' | 'property', attrValue: string, content: string) => {
      let element = document.querySelector(`meta[${attrName}="${attrValue}"]`) as HTMLMetaElement | null;
      if (content) {
        if (!element) {
          element = document.createElement('meta');
          element.setAttribute(attrName, attrValue);
          document.head.appendChild(element);
        }
        element.content = content;
      } else if (element) {
        element.remove();
      }
    };

    const seoDesc = storeSettings?.seo_settings?.meta_description?.trim() || 
      'Discover artisanal Indian spices, stone-ground powders, and single-origin whole spices crafted for royal flavour and gourmet home cooking.';
    const seoKeywords = storeSettings?.seo_settings?.meta_keywords?.trim() || 
      'indian spices, artisanal masalas, stone ground spice powder, garam masala, turmeric, royal recipes';

    setMetaTag('name', 'description', seoDesc);
    setMetaTag('name', 'keywords', seoKeywords);
    setMetaTag('property', 'og:title', seoTitle);
    setMetaTag('property', 'og:description', seoDesc);
  }, [storeSettings, isAdminRoute]);

  // When switching from admin route to storefront, reload settings and products
  useEffect(() => {
    if (!isAdminRoute) {
      loadLiveProducts();
      loadStoreSettings();
    }
  }, [isAdminRoute]);

  // Sync with LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('zaika_cart', JSON.stringify(cart));
    } catch (e) {}
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('zaika_wishlist', JSON.stringify(wishlistIds));
    } catch (e) {}
  }, [wishlistIds]);

  // Cart Calculations
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce(
    (sum, item) => sum + item.selectedVariant.price * item.quantity,
    0
  );

  // Handle Adding to Cart
  const handleAddToCart = (product: Product, variant: WeightVariant, quantity: number = 1) => {
    if (variant.inStock === false) {
      showToast(`${product.name} (${variant.weight}) is currently unavailable`);
      return;
    }

    const cartItemId = `${product.id}-${variant.weight}`;
    
    setCart((prev) => {
      const existing = prev.find((item) => item.id === cartItemId);
      if (existing) {
        return prev.map((item) =>
          item.id === cartItemId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { id: cartItemId, product, selectedVariant: variant, quantity }];
    });

    showToast(`Added ${quantity} × ${product.name} (${variant.weight}) to cart`);
  };

  // Handle Direct Buy Now
  const handleBuyNow = (product: Product, variant: WeightVariant, quantity: number = 1) => {
    if (variant.inStock === false) {
      showToast(`${product.name} (${variant.weight}) is currently unavailable`);
      return;
    }
    handleAddToCart(product, variant, quantity);
    setQuickViewProduct(null);
    setIsCheckoutOpen(true);
  };

  // Handle Cart Quantity Update
  const handleUpdateQuantity = (cartItemId: string, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveFromCart(cartItemId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.id === cartItemId ? { ...item, quantity: newQty } : item))
    );
  };

  // Handle Remove from Cart
  const handleRemoveFromCart = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== cartItemId));
  };

  // Handle Wishlist Toggle
  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) => {
      if (prev.includes(productId)) {
        showToast('Removed from saved spices');
        return prev.filter((id) => id !== productId);
      } else {
        showToast('Saved to your spices wishlist');
        return [...prev, productId];
      }
    });
  };

  // Recalculate discount if cart subtotal changes
  useEffect(() => {
    if (appliedCoupon) {
      const minRequired = appliedCoupon.minCart || 0;
      if (cartSubtotal < minRequired) {
        setAppliedPromo('');
        setAppliedCoupon(null);
        setDiscountAmount(0);
        setCouponSuggestion(null);
        showToast(`Coupon "${appliedCoupon.code}" removed: Minimum order of ₹${minRequired} required.`);
      } else {
        let disc = 0;
        if (appliedCoupon.type === 'percentage') {
          disc = Math.round((cartSubtotal * appliedCoupon.value) / 100);
          if (appliedCoupon.maxDiscount) {
            disc = Math.min(disc, appliedCoupon.maxDiscount);
          }
        } else {
          disc = appliedCoupon.value;
        }
        disc = Math.min(disc, cartSubtotal);
        setDiscountAmount(disc);
      }
    }
  }, [cartSubtotal, appliedCoupon]);

  // Single Authoritative Promo Code Handler (Zero Stacking)
  const handleApplyPromo = async (code: string): Promise<CouponValidationResult> => {
    const cleanCode = code.trim().toUpperCase();
    const result = await validateCouponDetails(cleanCode, cartSubtotal);

    if (result.valid && result.coupon) {
      // Replaces any existing coupon - ensures strictly ONE coupon per order
      setAppliedCoupon(result.coupon);
      setAppliedPromo(result.coupon.code);
      setDiscountAmount(result.discountAmount || 0);
      setCouponSuggestion(result.betterSuggestion || null);
    }

    return result;
  };

  const handleRemovePromo = () => {
    setAppliedPromo('');
    setAppliedCoupon(null);
    setDiscountAmount(0);
    setCouponSuggestion(null);
  };

  // Handle Order Placement
  const handleOrderPlaced = (order: Order) => {
    setCompletedOrder(order);
    setCart([]);
    setAppliedPromo('');
    setAppliedCoupon(null);
    setDiscountAmount(0);
    setCouponSuggestion(null);
    setIsCheckoutOpen(false);

    try {
      saveCachedCustomerOrder({
        id: order.id,
        customerId: customerProfile?.id || null,
        guestEmail: order.shippingAddress.email || null,
        customerName: order.shippingAddress.fullName,
        customerPhone: order.shippingAddress.phone,
        shippingAddress: order.shippingAddress,
        subtotal: order.subtotal,
        discountAmount: order.discount,
        shippingFee: order.shippingCharge || 0,
        totalAmount: order.total,
        couponCode: order.discountCode || null,
        orderStatus: order.status || 'confirmed',
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus || 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        items: (order.items || []).map((item, idx) => ({
          id: `item_${order.id}_${idx}`,
          productId: item.productId,
          productName: item.productName,
          variantWeight: item.weight,
          unitPrice: item.unitPrice,
          mrpAtPurchase: item.unitPrice,
          quantity: item.quantity,
          totalPrice: item.totalPrice || item.unitPrice * item.quantity,
          productImageUrl: item.productImage,
        })),
      });
    } catch {
      // safe fallback
    }

    try {
      window.dispatchEvent(new CustomEvent('customer_orders_updated'));
    } catch {
      // safe fallback
    }

    // Asynchronously log and persist order to Supabase
    submitOrderToSupabase(order);
  };

  // Filtered and Sorted Products for Catalog Section
  const filteredProducts = useMemo(() => {
    let list = productList;
    if (activeCategory !== 'all') {
      list = list.filter((p) => p.category === activeCategory);
    }

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.variants[0].price - b.variants[0].price;
      if (sortBy === 'price-desc') return b.variants[0].price - a.variants[0].price;
      if (sortBy === 'rating') return b.rating - a.rating;
      return b.totalReviews - a.totalReviews; // default 'popular'
    });
  }, [productList, activeCategory, sortBy]);

  // Combo specials subset
  const comboProducts = useMemo(() => {
    return productList.filter((p) => p.category === 'combos' || p.category === 'gift-boxes');
  }, [productList]);

  const wishlistedProducts = useMemo(() => {
    return productList.filter((p) => wishlistIds.includes(p.id));
  }, [productList, wishlistIds]);

  const scrollToProducts = () => {
    const el = document.getElementById('featured-products-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToStory = () => {
    const el = document.getElementById('brand-story-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (isAdminRoute) {
    return <AdminApp onBackToStorefront={navigateToStorefront} />;
  }

  if (isDemoPreviewOpen) {
    return (
      <AdminApp 
        isReadOnlyPreview={true}
        onBackToStorefront={() => {
          if (window.location.hash.includes('demo-admin') || window.location.search.includes('demo=admin')) {
            window.history.replaceState({}, '', '/');
          }
          setIsDemoPreviewOpen(false);
        }} 
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-spice-bazaar-canvas bg-spice-botanical-pattern text-[#2C1810] relative selection:bg-[#E58C36]/30 w-full overflow-x-hidden">
      
      {/* Toast Popover */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#2C1810] text-[#FAF7F2] px-4 py-3 rounded-xl shadow-2xl border border-[#5B331A] text-xs font-semibold flex items-center gap-2 animate-in slide-in-from-bottom-5 duration-200">
          <span className="w-2 h-2 rounded-full bg-[#E58C36] animate-ping" />
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Header */}
      <Header
        activeCategory={activeCategory}
        onSelectCategory={(cat) => {
          setActiveCategory(cat);
          scrollToProducts();
        }}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenQuiz={() => setIsQuizOpen(true)}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        cartTotal={cartSubtotal}
        onNavigateStory={scrollToStory}
        customerProfile={customerProfile}
        onOpenCustomerAuth={() => handleOpenCustomerAuth('signin')}
        onOpenCustomerAccount={handleOpenCustomerAccount}
        onCustomerSignOut={handleCustomerSignOut}
        storeSettings={storeSettings}
      />

      {/* Store Closed / Holiday / Maintenance Operational Status Notice */}
      <StoreClosureBanner storeSettings={storeSettings} />

      {/* Hero Section */}
      <HeroSection
        onShopMasalas={() => {
          setActiveCategory('masalas');
          scrollToProducts();
        }}
        onExploreBestsellers={() => {
          setActiveCategory('all');
          setSortBy('popular');
          scrollToProducts();
        }}
        onOpenQuiz={() => setIsQuizOpen(true)}
      />

      {/* Category Collections Showcase */}
      <CategorySection
        activeCategory={activeCategory}
        onSelectCategory={(cat) => {
          setActiveCategory(cat);
          scrollToProducts();
        }}
      />

      {/* Featured Products Section ("Popular in Indian Kitchens") */}
      <section id="featured-products-section" className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Section Container Card (Layer 3 Depth) */}
          <div className="rounded-3xl bg-cream-surface border border-[#E3D4C1] shadow-spice-lg p-6 sm:p-10 space-y-8">
            
            {/* Section Header with Category Tabs & Sorting */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[#DFCBB9]/70">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#8C3A24] mb-1">
                  <span>STONE-GROUND & HARVEST FRESH</span>
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#2C1810]">
                  Popular in Indian Kitchens
                </h2>
              </div>

              {/* Filter Pills & Sorting Control */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 bg-[#F5EDE4] p-1 rounded-xl border border-[#DFCBB9] overflow-x-auto scrollbar-none max-w-full">
                  {[
                    { id: 'all' as const, label: 'All' },
                    { id: 'masalas' as const, label: 'Masalas' },
                    { id: 'whole-spices' as const, label: 'Whole Spices' },
                    { id: 'ground-spices' as const, label: 'Pure Powders' },
                    { id: 'regional-blends' as const, label: 'Regional' },
                    { id: 'combos' as const, label: 'Combos' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveCategory(tab.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                        activeCategory === tab.id
                          ? 'bg-[#5B2113] text-white font-bold shadow-xs'
                          : 'text-[#55382B] hover:bg-[#EFE4D6]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Sort Selector */}
                <div className="flex items-center gap-1.5 text-xs text-[#55382B]">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="bg-[#F5EDE4] border border-[#DFCBB9] text-[#2C1810] text-xs font-semibold rounded-xl px-3 py-2 focus:outline-none focus:border-[#8C3A24]"
                  >
                    <option value="popular">Popularity</option>
                    <option value="rating">Top Rated</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Product Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredProducts.map((prod) => (
                <ProductCard
                  key={prod.id}
                  product={prod}
                  cart={cart}
                  onAddToCart={handleAddToCart}
                  onUpdateQuantity={handleUpdateQuantity}
                  onQuickView={(p) => setQuickViewProduct(p)}
                  onToggleWishlist={handleToggleWishlist}
                  isWishlisted={wishlistIds.includes(prod.id)}
                />
              ))}
            </div>

          </div>

        </div>
      </section>

      {/* Special Offer Combo Section ("Spice Up Your Kitchen") */}
      <SpecialOfferSection
        comboProducts={comboProducts}
        onAddToCart={handleAddToCart}
        onQuickView={(p) => setQuickViewProduct(p)}
      />

      {/* Brand Story Section ("From Our Kitchen to Yours") */}
      <BrandStorySection />

      {/* Trust Guarantee Badges Section */}
      <TrustSection freeDeliveryThreshold={storeSettings.free_delivery_threshold} />

      {/* Footer */}
      <Footer
        onSelectCategory={(cat) => {
          setActiveCategory(cat);
          scrollToProducts();
        }}
        onOpenStory={scrollToStory}
        onOpenQuiz={() => setIsQuizOpen(true)}
        onOpenAdmin={navigateToAdmin}
        onOpenDemoPreview={() => setIsDemoGateOpen(true)}
        storeSettings={storeSettings}
      />

      {/* --- ALL INTERACTIVE MODALS & DRAWERS --- */}

      {/* 1. Product Detail Modal */}
      <ProductDetailModal
        product={quickViewProduct}
        isOpen={!!quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        cart={cart}
        onAddToCart={handleAddToCart}
        onUpdateQuantity={handleUpdateQuantity}
        onBuyNow={handleBuyNow}
        onToggleWishlist={handleToggleWishlist}
        isWishlisted={quickViewProduct ? wishlistIds.includes(quickViewProduct.id) : false}
        onOpenCart={() => setIsCartOpen(true)}
        cartCount={cartCount}
        cartTotal={cartSubtotal}
      />

      {/* 2. Slide-out Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveFromCart}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
        appliedPromo={appliedPromo}
        onApplyPromo={handleApplyPromo}
        onRemovePromo={handleRemovePromo}
        discountAmount={discountAmount}
        couponSuggestion={couponSuggestion}
        freeDeliveryThreshold={storeSettings.free_delivery_threshold}
        defaultShippingFee={storeSettings.default_shipping_fee}
      />

      {/* 3. Multi-Step Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={cart}
        subtotal={cartSubtotal}
        discount={discountAmount}
        discountCode={appliedPromo}
        onOrderPlaced={handleOrderPlaced}
        customerProfile={customerProfile}
        onOpenCustomerAuth={() => handleOpenCustomerAuth('signin')}
        storeSettings={storeSettings}
      />

      {/* 4. Order Confirmation & Live Tracking Receipt */}
      <OrderConfirmationModal
        order={completedOrder}
        isOpen={!!completedOrder}
        onClose={() => setCompletedOrder(null)}
        onContinueShopping={() => {
          setCompletedOrder(null);
          scrollToProducts();
        }}
      />

      {/* 5. Live Search & Multi-Faceted Filters Modal */}
      <SearchAndFilterModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        products={productList}
        cart={cart}
        onAddToCart={handleAddToCart}
        onUpdateQuantity={handleUpdateQuantity}
        onQuickView={(p) => {
          setIsSearchOpen(false);
          setQuickViewProduct(p);
        }}
        onToggleWishlist={handleToggleWishlist}
        wishlistIds={wishlistIds}
        initialCategory={activeCategory}
      />

      {/* 6. Culinary Spice Quiz Matcher */}
      <SpiceQuizModal
        isOpen={isQuizOpen}
        onClose={() => setIsQuizOpen(false)}
        products={productList}
        onAddToCart={handleAddToCart}
        onQuickView={(p) => {
          setIsQuizOpen(false);
          setQuickViewProduct(p);
        }}
      />

      {/* 7. Wishlist / Saved Spices Modal */}
      <WishlistModal
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        wishlistedProducts={wishlistedProducts}
        onAddToCart={handleAddToCart}
        onRemoveWishlist={handleToggleWishlist}
        onQuickView={(p) => {
          setIsWishlistOpen(false);
          setQuickViewProduct(p);
        }}
      />

      {/* 8. Customer Authentication Modal (Phase 6) */}
      <CustomerAuthModal
        isOpen={isCustomerAuthOpen}
        onClose={() => setIsCustomerAuthOpen(false)}
        initialMode={customerAuthMode}
        onSuccess={(profile) => {
          setCustomerProfile(profile);
          showToast(`Welcome back, ${(profile?.fullName || 'Patron').split(' ')[0]}!`);
        }}
      />

      {/* 9. Customer Account & Order Tracking Portal Modal (Phase 6) */}
      <CustomerAccountModal
        isOpen={isCustomerAccountOpen}
        onClose={() => setIsCustomerAccountOpen(false)}
        initialTab={customerAccountTab}
        profile={customerProfile}
        customerProfile={customerProfile}
        storeSettings={storeSettings}
        onProfileUpdated={(updated) => {
          setCustomerProfile(updated);
          showToast('Profile updated successfully.');
        }}
        onSignOut={handleCustomerSignOut}
      />

      {/* 10. Temporary Client Demo Admin Gate */}
      <AdminPreviewGate
        isOpen={isDemoGateOpen}
        onEnterPreview={() => {
          setIsDemoGateOpen(false);
          setIsDemoPreviewOpen(true);
        }}
        onClose={() => setIsDemoGateOpen(false)}
      />

    </div>
  );
}
