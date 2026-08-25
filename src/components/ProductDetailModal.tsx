import React, { useState, useEffect } from 'react';
import { 
  X, 
  Star, 
  ShieldCheck, 
  Truck, 
  MapPin, 
  Flame, 
  Check, 
  Plus, 
  Minus, 
  ShoppingBag, 
  Heart, 
  Share2, 
  ChevronDown, 
  ChevronUp, 
  Sparkles,
  Info,
  Calendar,
  Layers,
  Award,
  Utensils,
  Leaf,
  Ban
} from 'lucide-react';
import { Product, WeightVariant, ProductReview, CartItem } from '../types';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

interface ProductDetailModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  cart?: CartItem[];
  onAddToCart: (product: Product, variant: WeightVariant, quantity: number) => void;
  onUpdateQuantity?: (cartItemId: string, newQty: number) => void;
  onBuyNow: (product: Product, variant: WeightVariant, quantity: number) => void;
  onToggleWishlist: (productId: string) => void;
  isWishlisted?: boolean;
  onOpenCart?: () => void;
  cartCount?: number;
  cartTotal?: number;
}

// Format dynamic nutrition labels into clean, polished title text
function formatNutritionLabel(key: string): string {
  const standardLabels: Record<string, string> = {
    calories: 'Energy / Calories',
    energy: 'Energy / Calories',
    energykcal: 'Energy / Calories',
    energycalories: 'Energy / Calories',
    energy_calories: 'Energy / Calories',
    totalfat: 'Total Fat',
    total_fat: 'Total Fat',
    fat: 'Total Fat',
    saturatedfat: 'Saturated Fat',
    saturated_fat: 'Saturated Fat',
    transfat: 'Trans Fat',
    trans_fat: 'Trans Fat',
    cholesterol: 'Cholesterol',
    sodium: 'Sodium',
    totalcarbohydrates: 'Total Carbohydrates',
    total_carbohydrates: 'Total Carbohydrates',
    carbohydrates: 'Total Carbohydrates',
    carbs: 'Total Carbohydrates',
    dietaryfiber: 'Dietary Fiber',
    dietary_fiber: 'Dietary Fiber',
    fiber: 'Dietary Fiber',
    totalsugars: 'Total Sugars',
    total_sugars: 'Total Sugars',
    sugars: 'Total Sugars',
    addedsugars: 'Added Sugars',
    added_sugars: 'Added Sugars',
    protein: 'Protein',
    curcumincontent: 'Curcumin Content (Certified)',
    curcumin_content: 'Curcumin Content (Certified)',
    curcumin: 'Curcumin Content (Certified)',
    essentialoils: 'Natural Essential Oils',
    essential_oils: 'Natural Essential Oils',
    volatileoils: 'Natural Essential Oils',
    volatile_oils: 'Natural Essential Oils',
    iron: 'Iron',
    calcium: 'Calcium',
    potassium: 'Potassium',
    vitamina: 'Vitamin A',
    vitaminc: 'Vitamin C',
    vitamind: 'Vitamin D',
    zinc: 'Zinc',
    magnesium: 'Magnesium',
  };

  const normalized = key.toLowerCase().replace(/[\s_-]/g, '');
  if (standardLabels[normalized]) {
    return standardLabels[normalized];
  }

  if (key.includes(' ') || key.includes('/')) {
    return key;
  }

  return key
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

// Format dynamic nutrition value cleanly
function formatNutritionValue(key: string, value: any): string {
  if (value === null || value === undefined) return '';
  const str = String(value).trim();
  if (!str) return '';

  const normalized = key.toLowerCase().replace(/[\s_-]/g, '');
  if (
    (normalized === 'calories' || normalized === 'energy' || normalized === 'energycalories' || normalized === 'energykcal') &&
    /^\d+(\.\d+)?$/.test(str)
  ) {
    return `${str} kcal`;
  }

  return str;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isOpen,
  onClose,
  cart,
  onAddToCart,
  onUpdateQuantity,
  onBuyNow,
  onToggleWishlist,
  isWishlisted = false,
  onOpenCart,
  cartCount = 0,
  cartTotal = 0,
}) => {
  // Selected state - Hooks must be declared unconditionally at top
  const [selectedVariant, setSelectedVariant] = useState<WeightVariant>(() => 
    product?.variants && product.variants.length > 0
      ? product.variants[0]
      : { weight: '100g', price: 199, mrp: 249, inStock: true }
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [activeImageKey, setActiveImageKey] = useState<'main' | 'packaging' | 'rawSpice' | 'culinary'>('main');
  const [activeTab, setActiveTab] = useState<'story' | 'ingredients' | 'cooking' | 'nutrition' | 'reviews' | 'faqs'>('story');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [pincode, setPincode] = useState('');
  const [pincodeChecked, setPincodeChecked] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Review form state
  const [newReviewAuthor, setNewReviewAuthor] = useState('');
  const [newReviewCity, setNewReviewCity] = useState('');
  const [newReviewTitle, setNewReviewTitle] = useState('');
  const [newReviewComment, setNewReviewComment] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [localReviews, setLocalReviews] = useState<ProductReview[]>(() => product?.reviews || []);

  // Synchronize state whenever a new product is selected
  useEffect(() => {
    if (product) {
      if (product.variants && product.variants.length > 0) {
        setSelectedVariant(product.variants[0]);
      }
      setLocalReviews(product.reviews || []);
      setActiveImageKey('main');
      setQuantity(1);
      setReviewSubmitted(false);

      // Load live approved reviews from Supabase
      if (isSupabaseConfigured) {
        (async () => {
          try {
            const { data, error } = await supabase
              .from('reviews')
              .select('*')
              .eq('product_id', product.id)
              .eq('is_approved', true)
              .order('created_at', { ascending: false });

            if (!error && data && data.length > 0) {
              const mappedReviews: ProductReview[] = data.map((r: any) => ({
                id: r.id,
                author: r.author_name || 'Connoisseur',
                location: r.location || 'Verified Buyer',
                rating: typeof r.rating === 'number' ? r.rating : 5,
                date: new Date(r.created_at).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                }),
                verified: Boolean(r.verified_purchase),
                title: r.title || 'Authentic Spice Review',
                comment: r.comment || '',
                dishCooked: r.dish_cooked || undefined,
                helpfulCount: r.helpful_count || 1,
              }));
              setLocalReviews(mappedReviews);
            }
          } catch (err) {
            console.warn('Error fetching live approved reviews:', err);
          }
        })();
      }
    }
  }, [product]);

  if (!isOpen || !product) return null;

  const cartItemId = `${product.id}-${selectedVariant.weight}`;
  const cartItem = cart?.find((item) => item.id === cartItemId);
  const isInCart = Boolean(cartItem && cartItem.quantity > 0);
  const currentCartQty = cartItem ? cartItem.quantity : 0;
  const displayQty = isInCart ? currentCartQty : quantity;

  const discountPercent = Math.round(
    ((selectedVariant.mrp - selectedVariant.price) / selectedVariant.mrp) * 100
  );

  const handleDecrement = () => {
    if (isInCart) {
      if (onUpdateQuantity) {
        onUpdateQuantity(cartItemId, currentCartQty - 1);
      }
    } else {
      setQuantity((prev) => Math.max(1, prev - 1));
    }
  };

  const handleIncrement = () => {
    if (!selectedVariant.inStock) return;
    if (isInCart) {
      if (onUpdateQuantity) {
        onUpdateQuantity(cartItemId, currentCartQty + 1);
      } else {
        onAddToCart(product, selectedVariant, 1);
      }
    } else {
      setQuantity((prev) => prev + 1);
    }
  };

  const handleAddToCartClick = () => {
    if (!selectedVariant.inStock) return;
    if (isInCart) {
      // Prevent duplicate add-to-cart action
      return;
    }
    onAddToCart(product, selectedVariant, quantity);
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewAuthor.trim() || !newReviewComment.trim()) return;

    const newRev: ProductReview = {
      id: `rev-user-${Date.now()}`,
      author: newReviewAuthor.trim(),
      location: newReviewCity.trim() || 'Verified Buyer',
      rating: newReviewRating,
      date: 'Submitted for moderation',
      verified: true,
      title: newReviewTitle.trim() || 'Authentic & Fragrant',
      comment: newReviewComment.trim(),
      helpfulCount: 0,
    };

    // Forward to Supabase database (placed in moderation queue)
    if (isSupabaseConfigured && product) {
      try {
        await supabase.from('reviews').insert({
          product_id: product.id,
          author_name: newReviewAuthor.trim(),
          location: newReviewCity.trim() || null,
          rating: newReviewRating,
          title: newReviewTitle.trim() || null,
          comment: newReviewComment.trim(),
          dish_cooked: null,
          verified_purchase: true,
          is_approved: false, // Default to false for moderation review
          helpful_count: 0,
          created_at: new Date().toISOString(),
        });
      } catch (err) {
        console.warn('Could not insert review to Supabase:', err);
      }
    }

    setLocalReviews([newRev, ...localReviews]);
    setReviewSubmitted(true);
    setNewReviewAuthor('');
    setNewReviewTitle('');
    setNewReviewComment('');
  };

  const galleryImages = [
    { key: 'main' as const, label: 'Hero View', url: product.images?.main || '' },
    { key: 'packaging' as const, label: 'Tin & Pouch', url: product.images?.packaging || product.images?.main || '' },
    { key: 'rawSpice' as const, label: 'Raw Botanical', url: product.images?.rawSpice || product.images?.main || '' },
    { key: 'culinary' as const, label: 'Cooked Dish', url: product.images?.culinary || product.images?.main || '' },
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#24140E]/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 md:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl bg-[#FAF7F2] rounded-2xl shadow-2xl border border-[#DFCBB9] overflow-hidden my-auto max-h-[92vh] flex flex-col">
        
        {/* Top Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8DFD3] bg-[#FAF7F2] sticky top-0 z-20">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold tracking-wider uppercase text-[#8C3A24] bg-[#F5EDE4] px-2.5 py-1 rounded-full border border-[#DFCBB9]">
              {(product.category || 'spice').toUpperCase().replace('-', ' ')}
            </span>
            <span className="text-xs text-[#8C6D58] hidden sm:inline">
              Origin: {product.origin}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="p-2 text-[#55382B] hover:text-[#2C1810] hover:bg-[#F5EDE4] rounded-full transition-colors relative"
              title="Copy product link"
              aria-label="Share product"
            >
              <Share2 className="w-4 h-4" />
              {copiedLink && (
                <span className="absolute -bottom-7 right-0 text-[10px] bg-[#2C1810] text-white px-2 py-0.5 rounded shadow whitespace-nowrap">
                  Link Copied!
                </span>
              )}
            </button>
            <button
              onClick={() => onToggleWishlist(product.id)}
              className={`p-2 rounded-full transition-colors ${
                isWishlisted
                  ? 'text-[#8C3A24] bg-[#F5EDE4]'
                  : 'text-[#55382B] hover:text-[#8C3A24] hover:bg-[#F5EDE4]'
              }`}
              title="Save to Wishlist"
              aria-label="Save to wishlist"
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>

            {/* Cart Trigger */}
            {onOpenCart && (
              <button
                id="modal-cart-btn"
                onClick={onOpenCart}
                className="flex items-center gap-2 py-1.5 px-3 bg-[#5B2113] hover:bg-[#43160B] text-[#FAF7F2] rounded-full shadow-spice-sm transition-all duration-200 group active:scale-95 border border-[#42170B] shrink-0"
                aria-label="Shopping Cart"
                title="View Shopping Cart"
              >
                <div className="relative">
                  <ShoppingBag className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1.5 -right-2 bg-[#E58C36] text-[#2C1810] text-[10px] font-extrabold px-1.5 py-0.2 rounded-full min-w-4 text-center leading-tight shadow-xs">
                      {cartCount}
                    </span>
                  )}
                </div>
                <div className="hidden sm:flex flex-col text-left text-xs leading-none">
                  <span className="text-[9px] text-[#D8C7B8] font-normal">Cart</span>
                  <span className="font-semibold text-white mt-0.5 whitespace-nowrap text-[11px]">
                    ₹{cartTotal.toLocaleString('en-IN')}
                  </span>
                </div>
              </button>
            )}

            <button
              id="close-product-modal-btn"
              onClick={onClose}
              className="p-2 text-[#55382B] hover:text-[#2C1810] hover:bg-[#F5EDE4] rounded-full transition-colors"
              aria-label="Close product view"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="overflow-y-auto p-6 space-y-8">
          
          {/* Top Main Section: Gallery + Purchase Controls */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            
            {/* Left Column: Image Gallery (5 cols) */}
            <div className="md:col-span-6 space-y-4">
              {/* Active Large Image Display */}
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-[#F5EDE4] border border-[#DFCBB9] shadow-spice-sm group">
                <img
                  src={product.images[activeImageKey]}
                  alt={product.name}
                  className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                />

                {/* Badge Overlay */}
                {product.badge && (
                  <span className="absolute top-3 left-3 px-3 py-1 bg-[#5B2113] text-[#FAF7F2] text-xs font-bold uppercase tracking-wider rounded-full shadow-xs">
                    {product.badge}
                  </span>
                )}

                {/* Harvest Season Tag */}
                <div className="absolute bottom-3 left-3 bg-[#2C1810]/75 backdrop-blur-xs text-[#FAF7F2] text-[11px] px-3 py-1 rounded-md flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#E58C36]" />
                  <span>{product.harvestSeason}</span>
                </div>
              </div>

              {/* Thumbnails Navigation */}
              <div className="grid grid-cols-4 gap-2.5">
                {galleryImages.map((img) => {
                  const isActive = activeImageKey === img.key;
                  return (
                    <button
                      key={img.key}
                      onClick={() => setActiveImageKey(img.key)}
                      className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                        isActive
                          ? 'border-[#8C3A24] ring-2 ring-[#8C3A24]/20 shadow-xs'
                          : 'border-[#DFCBB9] hover:border-[#8C6D58] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={img.url}
                        alt={img.label}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-0 inset-x-0 bg-[#2C1810]/80 text-[#FAF7F2] text-[9px] py-0.5 text-center truncate">
                        {img.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Product Info & Purchase Panel (6 cols) */}
            <div className="md:col-span-6 space-y-5 text-left">
              
              {/* Title & Ratings */}
              <div>
                <div className="flex items-center gap-2 mb-1 text-xs">
                  <div className="flex items-center gap-1 text-[#E58C36]">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                    <span className="font-bold text-[#2C1810] ml-1">{product.rating}</span>
                  </div>
                  <span className="text-[#8C6D58]">
                    ({product.totalReviews} verified reviews)
                  </span>
                </div>

                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2C1810] leading-tight">
                  {product.name}
                </h1>

                {product.hindiName && (
                  <p className="font-serif italic text-sm text-[#8C3A24] mt-0.5">
                    {product.hindiName}
                  </p>
                )}

                <p className="text-sm text-[#6B4F3F] mt-2 leading-relaxed">
                  {product.tagline}
                </p>
              </div>

              {/* Pricing Display */}
              <div className="p-4 rounded-xl bg-[#F5EDE4] border border-[#DFCBB9] flex items-center justify-between">
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-3xl font-bold text-[#2C1810]">
                      ₹{selectedVariant.price}
                    </span>
                    {selectedVariant.mrp > selectedVariant.price && (
                      <span className="text-sm text-[#8C6D58] line-through">
                        MRP ₹{selectedVariant.mrp}
                      </span>
                    )}
                    {discountPercent > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-[#E58C36] text-[#2C1810]">
                        {discountPercent}% OFF
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-[#8C6D58] block mt-0.5">
                    Inclusive of all taxes • Direct Estate Harvest
                  </span>
                </div>

                <div className="text-right">
                  {selectedVariant.inStock ? (
                    selectedVariant.isLowStock ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 bg-amber-100 px-2.5 py-1 rounded-full border border-amber-300">
                        Low Stock • Order Soon
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#2E6F40] bg-[#2E6F40]/10 px-2.5 py-1 rounded-full">
                        <ShieldCheck className="w-3.5 h-3.5" /> 100% Pure • In Stock
                      </span>
                    )
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-900 bg-amber-100 px-2.5 py-1 rounded-full border border-amber-300">
                      <Ban className="w-3.5 h-3.5 text-amber-800" /> Currently Unavailable
                    </span>
                  )}
                </div>
              </div>

              {/* Weight / Pack Variant Selector */}
              <div>
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#8C6D58] mb-2">
                  <span>Select Packaging Size:</span>
                  <span className="text-[#5B2113] lowercase">{selectedVariant.weight}</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {product.variants.map((v) => {
                    const isSelected = selectedVariant.weight === v.weight;
                    return (
                      <button
                        key={v.weight}
                        onClick={() => {
                          setSelectedVariant(v);
                          setQuantity(1);
                        }}
                        className={`p-2.5 rounded-xl border text-left transition-all ${
                          isSelected
                            ? 'border-[#5B2113] bg-[#FAF7F2] ring-2 ring-[#5B2113]/20 shadow-xs'
                            : 'border-[#DFCBB9] bg-[#FAF7F2] hover:border-[#8C6D58]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className={`text-xs font-bold ${isSelected ? 'text-[#5B2113]' : 'text-[#2C1810]'}`}>
                            {v.weight}
                          </span>
                          <span className="text-xs font-bold text-[#2C1810]">
                            ₹{v.price}
                          </span>
                        </div>
                        <span className={`text-[10px] block mt-0.5 font-medium ${
                          v.inStock 
                            ? (v.isLowStock ? 'text-amber-700' : 'text-[#2E6F40]') 
                            : 'text-amber-800'
                        }`}>
                          {v.inStock ? (v.isLowStock ? 'Low Stock • Order Soon' : 'Freshly Sealed in Stock') : 'Currently Unavailable'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity Stepper & Buttons */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-[#8C6D58] uppercase tracking-wider">
                    Quantity:
                  </span>
                  <div className={`flex items-center border border-[#DFCBB9] rounded-lg bg-white overflow-hidden shadow-xs ${!selectedVariant.inStock ? 'opacity-50 cursor-not-allowed' : ''}`}>
                    <button
                      onClick={handleDecrement}
                      disabled={!selectedVariant.inStock}
                      className="p-2 text-[#55382B] hover:bg-[#F5EDE4] transition-colors disabled:cursor-not-allowed"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-10 text-center text-xs font-bold text-[#2C1810] select-none">
                      {selectedVariant.inStock ? displayQty : 0}
                    </span>
                    <button
                      onClick={handleIncrement}
                      disabled={!selectedVariant.inStock}
                      className="p-2 text-[#55382B] hover:bg-[#F5EDE4] transition-colors disabled:cursor-not-allowed"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <span className="text-xs text-[#8C6D58]">
                    Total: <strong className="text-[#2C1810]">₹{selectedVariant.inStock ? selectedVariant.price * displayQty : 0}</strong>
                  </span>
                </div>

                {/* Primary Action Buttons */}
                {selectedVariant.inStock ? (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    {isInCart ? (
                      <button
                        id="modal-add-to-cart-btn"
                        onClick={handleAddToCartClick}
                        className="py-3 px-4 bg-[#2E6F40] text-white border-2 border-[#2E6F40] rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-all cursor-default"
                        title="Product variant is already added in your cart. Use the + button to increase quantity."
                      >
                        <Check className="w-4 h-4 stroke-[2.5]" />
                        <span>Added to Cart</span>
                      </button>
                    ) : (
                      <button
                        id="modal-add-to-cart-btn"
                        onClick={handleAddToCartClick}
                        className="py-3 px-4 bg-[#FAF7F2] hover:bg-[#F2E8DC] text-[#5B2113] border-2 border-[#5B2113] rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-colors active:scale-95"
                      >
                        <ShoppingBag className="w-4 h-4" />
                        <span>Add to Cart</span>
                      </button>
                    )}

                    <button
                      id="modal-buy-now-btn"
                      onClick={() => {
                        onBuyNow(product, selectedVariant, displayQty);
                      }}
                      className="py-3 px-4 bg-[#5B2113] hover:bg-[#43160B] text-[#FAF7F2] rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-spice-md transition-colors active:scale-95"
                    >
                      <span>Buy Now</span>
                    </button>
                  </div>
                ) : (
                  <div className="pt-1">
                    <button
                      id="modal-add-to-cart-btn"
                      disabled
                      className="w-full py-3.5 px-4 bg-[#EFE4D6] text-[#8C6D58] border border-[#DFCBB9] rounded-xl font-bold text-xs flex items-center justify-center gap-2 cursor-not-allowed shadow-none"
                    >
                      <Ban className="w-4 h-4 text-[#8C6D58]" />
                      <span>Currently Unavailable</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Pincode Delivery Estimator */}
              <div className="pt-2 border-t border-[#EFE4D6]">
                <div className="flex items-center gap-2 text-xs text-[#55382B]">
                  <Truck className="w-4 h-4 text-[#8C3A24]" />
                  <span className="font-semibold">Delivery Availability Check:</span>
                </div>
                <div className="mt-2 flex gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="Enter 6-digit PIN code (e.g. 110001)"
                    value={pincode}
                    onChange={(e) => {
                      setPincode(e.target.value.replace(/\D/g, ''));
                      setPincodeChecked(false);
                    }}
                    className="flex-1 px-3 py-1.5 text-xs bg-white border border-[#DFCBB9] rounded-lg focus:outline-none focus:border-[#8C3A24]"
                  />
                  <button
                    onClick={() => {
                      if (pincode.length === 6) setPincodeChecked(true);
                    }}
                    className="px-3 py-1.5 bg-[#F5EDE4] hover:bg-[#EFE4D6] text-[#5B2113] border border-[#DFCBB9] text-xs font-semibold rounded-lg transition-colors"
                  >
                    Check
                  </button>
                </div>
                {pincodeChecked && (
                  <p className="text-[11px] text-[#2E6F40] mt-1.5 flex items-center gap-1 font-medium animate-in fade-in">
                    <Check className="w-3.5 h-3.5" /> Express delivery available to {pincode} in 2-3 business days! Free shipping above ₹499.
                  </p>
                )}
              </div>

            </div>
          </div>

          {/* Bottom Tabs Section: Story, Ingredients, Cooking, Nutrition, Reviews, FAQs */}
          <div className="pt-6 border-t border-[#E8DFD3]">
            {/* Tabs Header */}
            <div className="flex items-center gap-2 overflow-x-auto pb-3 border-b border-[#DFCBB9] scrollbar-none">
              {[
                { id: 'story' as const, label: 'Story & Origin', icon: MapPin },
                { id: 'ingredients' as const, label: '100% Pure Ingredients', icon: Leaf },
                { id: 'cooking' as const, label: 'How to Cook', icon: Utensils },
                { id: 'nutrition' as const, label: 'Nutrition Facts', icon: Layers },
                { id: 'reviews' as const, label: `Reviews (${(localReviews || []).length})`, icon: Star },
                { id: 'faqs' as const, label: 'FAQs & Storage', icon: Info },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                      isActive
                        ? 'bg-[#5B2113] text-[#FAF7F2] shadow-xs'
                        : 'text-[#55382B] hover:bg-[#F5EDE4]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab Contents */}
            <div className="py-6">
              {/* 1. Story & Origin */}
              {activeTab === 'story' && (
                <div className="space-y-4 text-left">
                  <h3 className="font-display text-xl font-bold text-[#2C1810]">
                    The Heritage of {product.name}
                  </h3>
                  <p className="text-sm text-[#55382B] leading-relaxed">
                    {product.detailedStory || product.description}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
                    <div className="p-3.5 rounded-xl bg-[#F5EDE4] border border-[#DFCBB9]">
                      <span className="text-[10px] uppercase font-bold text-[#8C6D58] block">Origin</span>
                      <p className="text-xs font-bold text-[#2C1810] mt-0.5">{product.origin || 'Single Origin, India'}</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#F5EDE4] border border-[#DFCBB9]">
                      <span className="text-[10px] uppercase font-bold text-[#8C6D58] block">Aroma Profile</span>
                      <p className="text-xs font-bold text-[#2C1810] mt-0.5">{product.aromaProfile || 'Aromatic Essential Oils'}</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#F5EDE4] border border-[#DFCBB9]">
                      <span className="text-[10px] uppercase font-bold text-[#8C6D58] block">Best Paired With</span>
                      <p className="text-xs font-bold text-[#2C1810] mt-0.5">{(product.bestFor || []).length > 0 ? product.bestFor.join(', ') : 'Daily Heritage Cooking'}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* 2. Ingredients */}
              {activeTab === 'ingredients' && (
                <div className="space-y-4 text-left">
                  <h3 className="font-display text-xl font-bold text-[#2C1810]">
                    Whole Botanical Ingredients
                  </h3>
                  <p className="text-xs text-[#8C6D58]">
                    Zero fillers, zero artificial starches, zero synthetic red/yellow dyes.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {(product.ingredients || []).length > 0 ? (
                      product.ingredients.map((ing, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-[#FAF7F2] border border-[#DFCBB9] flex items-center gap-2 shadow-xs">
                          <span className="w-5 h-5 rounded-full bg-[#EFE4D6] text-[#5B2113] text-xs font-bold flex items-center justify-center">
                            {idx + 1}
                          </span>
                          <span className="text-xs font-semibold text-[#2C1810]">{ing}</span>
                        </div>
                      ))
                    ) : (
                      <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#DFCBB9] text-xs text-[#55382B]">
                        100% Pure Whole Spices
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 3. Cooking Tips */}
              {activeTab === 'cooking' && (
                <div className="space-y-4 text-left">
                  <h3 className="font-display text-xl font-bold text-[#2C1810]">
                    Master Chef Cooking & Tempering Tips
                  </h3>
                  <div className="space-y-3">
                    {(product.cookingTips || []).length > 0 ? (
                      product.cookingTips.map((tip, idx) => (
                        <div key={idx} className="p-4 rounded-xl bg-[#F5EDE4] border border-[#DFCBB9]">
                          <h4 className="text-xs font-bold text-[#8C3A24] uppercase tracking-wider mb-1 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-[#E58C36]" />
                            {tip.stepTitle}
                          </h4>
                          <p className="text-xs text-[#55382B] leading-relaxed">
                            {tip.instruction}
                          </p>
                        </div>
                      ))
                    ) : (
                      <div className="p-4 rounded-xl bg-[#F5EDE4] border border-[#DFCBB9] text-xs text-[#55382B]">
                        Add in the final 3-5 minutes of simmering or temper in warm ghee to unlock full aroma.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 4. Nutrition Facts */}
              {activeTab === 'nutrition' && (() => {
                const rawNutrition = product.nutrition || {};
                
                // Extract serving size if present
                const servingSizeKey = Object.keys(rawNutrition).find(
                  (k) => k.toLowerCase().replace(/[\s_-]/g, '') === 'servingsize'
                );
                const servingSizeValue = servingSizeKey ? String(rawNutrition[servingSizeKey]).trim() : '';

                // Extract all valid nutrition entries (excluding servingSize and empty values) in stored order
                const nutritionEntries = Object.entries(rawNutrition)
                  .filter(([key, val]) => {
                    if (!key || val === null || val === undefined) return false;
                    const norm = key.toLowerCase().replace(/[\s_-]/g, '');
                    if (norm === 'servingsize') return false;
                    const strVal = String(val).trim();
                    return strVal !== '';
                  })
                  .map(([key, val]) => {
                    const label = formatNutritionLabel(key);
                    const value = formatNutritionValue(key, val);
                    const norm = key.toLowerCase().replace(/[\s_-]/g, '');
                    const isEnergy =
                      norm === 'calories' ||
                      norm === 'energy' ||
                      norm === 'energycalories' ||
                      norm === 'energykcal';
                    return { key, label, value, isEnergy };
                  });

                return (
                  <div className="max-w-md space-y-3 text-left">
                    <h3 className="font-display text-xl font-bold text-[#2C1810]">
                      Nutritional Information
                    </h3>
                    <p className="text-xs text-[#8C6D58]">
                      Serving Size: {servingSizeValue || '10g (approx. 1 tbsp)'}
                    </p>
                    
                    <div className="rounded-xl border border-[#DFCBB9] bg-white overflow-hidden text-xs">
                      {nutritionEntries.length > 0 ? (
                        <div className="divide-y divide-[#E8DFD3]">
                          {nutritionEntries.map(({ key, label, value, isEnergy }) => {
                            const rowClass = isEnergy
                              ? 'flex justify-between p-2.5 font-bold bg-[#F5EDE4]'
                              : 'flex justify-between p-2.5';
                            return (
                              <div key={key} className={rowClass}>
                                <span>{label}</span>
                                <span>{value}</span>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="p-4 bg-[#F5EDE4] text-xs text-[#55382B] text-center">
                          No nutritional information recorded for this item.
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* 5. Customer Reviews */}
              {activeTab === 'reviews' && (
                <div className="space-y-6 text-left">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#DFCBB9]">
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#2C1810]">
                        Verified Customer Reviews
                      </h3>
                      <p className="text-xs text-[#8C6D58]">
                        Average Rating: <strong>{product.rating} / 5.0</strong> based on {localReviews.length} reviews
                      </p>
                    </div>
                  </div>

                  {/* List of Reviews */}
                  <div className="space-y-4">
                    {localReviews.map((rev) => (
                      <div key={rev.id} className="p-4 rounded-xl bg-[#FAF7F2] border border-[#DFCBB9] shadow-xs space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#2C1810]">{rev.author}</span>
                            <span className="text-[10px] text-[#2E6F40] bg-[#2E6F40]/10 px-2 py-0.5 rounded-full font-semibold flex items-center gap-1">
                              <ShieldCheck className="w-3 h-3" /> Verified Purchase
                            </span>
                          </div>
                          <span className="text-[11px] text-[#8C6D58]">{rev.date}</span>
                        </div>

                        <div className="flex items-center gap-1 text-[#E58C36]">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-current' : 'text-stone-300'}`}
                            />
                          ))}
                          <span className="text-xs font-bold text-[#2C1810] ml-2">{rev.title}</span>
                        </div>

                        <p className="text-xs text-[#55382B] leading-relaxed">
                          "{rev.comment}"
                        </p>

                        {rev.dishCooked && (
                          <span className="text-[11px] text-[#8C3A24] font-serif italic block">
                            Cooked: {rev.dishCooked}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Write a Review Form */}
                  <div className="p-5 rounded-2xl bg-[#F5EDE4] border border-[#DFCBB9]">
                    <h4 className="font-display text-lg font-bold text-[#2C1810] mb-2">
                      Write a Review
                    </h4>
                    {reviewSubmitted ? (
                      <div className="p-3 bg-[#2E6F40]/10 text-[#2E6F40] rounded-xl text-xs font-semibold flex items-center gap-2">
                        <Check className="w-4 h-4" /> Thank you! Your review has been recorded.
                      </div>
                    ) : (
                      <form onSubmit={handleAddReview} className="space-y-3">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-bold text-[#55382B]">Your Rating:</span>
                          <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setNewReviewRating(star)}
                                className="text-[#E58C36]"
                              >
                                <Star
                                  className={`w-4 h-4 ${star <= newReviewRating ? 'fill-current' : 'text-stone-300'}`}
                                />
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            placeholder="Your Name *"
                            required
                            value={newReviewAuthor}
                            onChange={(e) => setNewReviewAuthor(e.target.value)}
                            className="px-3 py-2 text-xs bg-white border border-[#DFCBB9] rounded-lg focus:outline-none focus:border-[#8C3A24]"
                          />
                          <input
                            type="text"
                            placeholder="Your City (e.g. Pune, Delhi)"
                            value={newReviewCity}
                            onChange={(e) => setNewReviewCity(e.target.value)}
                            className="px-3 py-2 text-xs bg-white border border-[#DFCBB9] rounded-lg focus:outline-none focus:border-[#8C3A24]"
                          />
                        </div>

                        <input
                          type="text"
                          placeholder="Review Headline"
                          value={newReviewTitle}
                          onChange={(e) => setNewReviewTitle(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-white border border-[#DFCBB9] rounded-lg focus:outline-none focus:border-[#8C3A24]"
                        />

                        <textarea
                          rows={3}
                          placeholder="Share your culinary experience, aroma, and dishes cooked..."
                          required
                          value={newReviewComment}
                          onChange={(e) => setNewReviewComment(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-white border border-[#DFCBB9] rounded-lg focus:outline-none focus:border-[#8C3A24]"
                        />

                        <button
                          type="submit"
                          className="px-5 py-2 bg-[#5B2113] hover:bg-[#43160B] text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
                        >
                          Submit Review
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              )}

              {/* 6. FAQs & Storage */}
              {activeTab === 'faqs' && (
                <div className="space-y-4 text-left">
                  <h3 className="font-display text-xl font-bold text-[#2C1810]">
                    Frequently Asked Questions & Storage
                  </h3>
                  
                  <div className="p-3.5 rounded-xl bg-[#F5EDE4] border border-[#DFCBB9] text-xs space-y-1">
                    <span className="font-bold text-[#8C3A24] uppercase tracking-wider block">
                      Storage Recommendation:
                    </span>
                    <p className="text-[#55382B]">{product.storageInstructions}</p>
                  </div>

                  <div className="space-y-2">
                    {(product.faqs || []).length > 0 ? (
                      product.faqs.map((faq, idx) => {
                        const isOpen = openFaqIndex === idx;
                        return (
                          <div key={idx} className="rounded-xl border border-[#DFCBB9] bg-white overflow-hidden">
                            <button
                              onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                              className="w-full p-3.5 text-left text-xs font-bold text-[#2C1810] flex items-center justify-between hover:bg-[#FAF7F2] transition-colors"
                            >
                              <span>{faq.question}</span>
                              {isOpen ? <ChevronUp className="w-4 h-4 text-[#8C6D58]" /> : <ChevronDown className="w-4 h-4 text-[#8C6D58]" />}
                            </button>
                            {isOpen && (
                              <div className="p-3.5 pt-0 text-xs text-[#55382B] leading-relaxed border-t border-[#F5EDE4] bg-[#FAF7F2]">
                                {faq.answer}
                              </div>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <div className="p-3.5 rounded-xl bg-white border border-[#DFCBB9] text-xs text-[#55382B]">
                        Store in a cool, dry place away from direct sunlight. Reseal tightly after each use to preserve essential oils.
                      </div>
                    )}
                  </div>
                </div>
              )}

            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
