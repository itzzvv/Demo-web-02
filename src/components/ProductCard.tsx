import React, { useState, useEffect } from 'react';
import { 
  Star, 
  Eye, 
  Heart, 
  ShoppingBag, 
  Check,
  Flame, 
  MapPin, 
  Plus,
  Minus,
  Ban
} from 'lucide-react';
import { Product, WeightVariant, CartItem } from '../types';

interface ProductCardProps {
  product: Product;
  cart?: CartItem[];
  onAddToCart: (product: Product, variant: WeightVariant, quantity: number) => void;
  onUpdateQuantity?: (cartItemId: string, newQty: number) => void;
  onQuickView: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  isWishlisted?: boolean;
  isInCart?: boolean;
  cartQuantity?: number;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  cart,
  onAddToCart,
  onUpdateQuantity,
  onQuickView,
  onToggleWishlist,
  isWishlisted = false,
  isInCart = false,
  cartQuantity = 0,
}) => {
  // Local state for currently selected weight variant
  const [selectedVariant, setSelectedVariant] = useState<WeightVariant>(product.variants[0]);

  // Keep selectedVariant in sync when live catalog or availability updates
  useEffect(() => {
    const updated = product.variants.find(v => (v.id && selectedVariant.id && v.id === selectedVariant.id) || v.weight === selectedVariant.weight) || product.variants[0];
    if (updated) {
      setSelectedVariant(updated);
    }
  }, [product.variants]);

  const discountPercent = Math.round(
    ((selectedVariant.mrp - selectedVariant.price) / selectedVariant.mrp) * 100
  );

  const cartItemId = `${product.id}-${selectedVariant.weight}`;
  const cartItem = cart?.find((item) => item.id === cartItemId);
  const currentVariantQty = cartItem ? cartItem.quantity : (cartQuantity > 0 ? cartQuantity : 0);

  const handleAddClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!selectedVariant.inStock) return;
    onAddToCart(product, selectedVariant, 1);
  };

  const handleIncrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!selectedVariant.inStock) return;
    if (onUpdateQuantity) {
      onUpdateQuantity(cartItemId, currentVariantQty + 1);
    } else {
      onAddToCart(product, selectedVariant, 1);
    }
  };

  const handleDecrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onUpdateQuantity) {
      onUpdateQuantity(cartItemId, currentVariantQty - 1);
    }
  };

  return (
    <div
      id={`product-card-${product.id}`}
      onClick={() => onQuickView(product)}
      className="group relative rounded-2xl bg-[#FAF7F2] border border-[#DFCBB9] hover:border-[#B9987E] shadow-spice-sm hover:shadow-spice-md transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer"
    >
      {/* Top Image Container */}
      <div 
        className="relative aspect-square overflow-hidden bg-[#F5EDE4] cursor-pointer"
        onClick={() => onQuickView(product)}
      >
        <img
          src={product.images.main}
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1 z-10">
          {product.badge && (
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#5B2113] text-[#FAF7F2] shadow-xs">
              {product.badge}
            </span>
          )}
          {discountPercent > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E58C36] text-[#2C1810] shadow-xs w-fit">
              {discountPercent}% OFF
            </span>
          )}
        </div>

        {/* Top Right Actions (Wishlist & Quick View) */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-10">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product.id);
            }}
            className={`p-2 rounded-full backdrop-blur-md transition-all shadow-xs ${
              isWishlisted
                ? 'bg-[#8C3A24] text-white'
                : 'bg-[#FAF7F2]/90 text-[#55382B] hover:text-[#8C3A24] hover:bg-white'
            }`}
            title={isWishlisted ? 'Remove from Saved' : 'Save to Wishlist'}
            aria-label="Wishlist toggle"
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(product);
            }}
            className="p-2 rounded-full bg-[#FAF7F2]/90 text-[#55382B] hover:text-[#2C1810] hover:bg-white backdrop-blur-md transition-all shadow-xs opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
            title="Quick View Details"
            aria-label="Quick View"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>

        {/* Origin Stamp on bottom of image */}
        <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[11px] font-medium text-[#FAF7F2] bg-[#2C1810]/70 backdrop-blur-xs px-2.5 py-1 rounded-lg">
          <span className="flex items-center gap-1 truncate max-w-[60%]">
            <MapPin className="w-3 h-3 text-[#E58C36] shrink-0" />
            <span className="truncate">{product.origin}</span>
          </span>
          <span className="flex items-center gap-0.5 shrink-0" title={`Spice Level: ${product.spiceLevel} / 5`}>
            {[...Array(5)].map((_, i) => (
              <Flame
                key={i}
                className={`w-3 h-3 ${
                  i < product.spiceLevel ? 'text-[#E58C36] fill-[#E58C36]' : 'text-stone-500/40'
                }`}
              />
            ))}
          </span>
        </div>
      </div>

      {/* Card Content Area */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Rating & Hindi Name */}
          <div className="flex items-center justify-between text-xs mb-1">
            <div className="flex items-center gap-1 text-[#E58C36]">
              <Star className="w-3.5 h-3.5 fill-current" />
              <span className="font-bold text-[#2C1810]">{product.rating}</span>
              <span className="text-[#8C6D58]">({product.totalReviews})</span>
            </div>
            {product.hindiName && (
              <span className="text-[#8C6D58] font-serif text-xs italic">
                {product.hindiName}
              </span>
            )}
          </div>

          {/* Product Title */}
          <h3 
            onClick={() => onQuickView(product)}
            className="font-display text-lg font-bold text-[#2C1810] hover:text-[#8C3A24] cursor-pointer transition-colors leading-snug line-clamp-1"
          >
            {product.name}
          </h3>

          {/* Tagline / Subtitle */}
          <p className="text-xs text-[#6B4F3F] line-clamp-2 mt-1 mb-3">
            {product.tagline}
          </p>

          {/* Weight Variant Selector Chips */}
          <div className="mb-4">
            <span className="text-[10px] uppercase font-bold tracking-wider text-[#8C6D58] block mb-1.5">
              Select Size:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {product.variants.map((variant) => {
                const isSelected = selectedVariant.weight === variant.weight;
                return (
                  <button
                    key={variant.weight}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedVariant(variant);
                    }}
                    className={`px-2 py-1 text-[11px] font-semibold rounded-md border transition-all ${
                      isSelected
                        ? 'bg-[#5B2113] text-white border-[#5B2113] shadow-xs'
                        : 'bg-[#FAF7F2] text-[#55382B] border-[#DFCBB9] hover:border-[#8C6D58]'
                    }`}
                  >
                    {variant.weight}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Pricing and Add to Cart / Quantity Selector */}
        <div className="pt-3 border-t border-[#EFE4D6]">
          <div className="flex items-baseline justify-between mb-3">
            <div>
              <span className="text-lg font-bold text-[#2C1810]">
                ₹{selectedVariant.price}
              </span>
              {selectedVariant.mrp > selectedVariant.price && (
                <span className="text-xs text-[#8C6D58] line-through ml-2">
                  ₹{selectedVariant.mrp}
                </span>
              )}
            </div>
            {selectedVariant.inStock ? (
              selectedVariant.isLowStock ? (
                <span className="text-[10px] text-amber-800 font-semibold bg-amber-100 px-2 py-0.5 rounded border border-amber-300">
                  Low Stock • Order Soon
                </span>
              ) : (
                <span className="text-[10px] text-[#2E6F40] font-semibold bg-[#2E6F40]/10 px-2 py-0.5 rounded">
                  In Stock • Fresh Pack
                </span>
              )
            ) : (
              <span className="text-[10px] text-amber-900 font-semibold bg-amber-100/90 px-2 py-0.5 rounded border border-amber-300/80">
                Currently Unavailable
              </span>
            )}
          </div>

          {/* In-cart confirmation message */}
          {currentVariantQty > 0 && selectedVariant.inStock && (
            <div 
              id={`cart-confirmation-${product.id}-${selectedVariant.weight}`}
              className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#2E6F40] mb-2 animate-in fade-in duration-200"
            >
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>
                {currentVariantQty === 1
                  ? '1 piece added to cart'
                  : `${currentVariantQty} pieces in cart`}
              </span>
            </div>
          )}

          {/* Add to Cart CTA or Quantity Stepper */}
          {selectedVariant.inStock ? (
            currentVariantQty > 0 ? (
              <div
                id={`quantity-control-${product.id}-${selectedVariant.weight}`}
                onClick={(e) => e.stopPropagation()}
                className="w-full h-10 px-2 rounded-xl bg-[#F5EDE4] border border-[#DFCBB9] flex items-center justify-between shadow-xs animate-in fade-in duration-150"
              >
                <div className="flex items-center bg-[#FAF7F2] rounded-lg border border-[#DFCBB9] shadow-2xs overflow-hidden">
                  <button
                    type="button"
                    id={`qty-minus-${product.id}-${selectedVariant.weight}`}
                    onClick={handleDecrement}
                    aria-label="Decrease quantity"
                    className="w-7 h-7 flex items-center justify-center text-[#5B2113] hover:bg-[#5B2113] hover:text-white transition-colors active:scale-90"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-7 text-center font-bold text-xs text-[#2C1810] select-none">
                    {currentVariantQty}
                  </span>
                  <button
                    type="button"
                    id={`qty-plus-${product.id}-${selectedVariant.weight}`}
                    onClick={handleIncrement}
                    aria-label="Increase quantity"
                    className="w-7 h-7 flex items-center justify-center text-[#5B2113] hover:bg-[#5B2113] hover:text-white transition-colors active:scale-90"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="pr-2 font-bold text-xs text-[#2C1810]">
                  ₹{selectedVariant.price * currentVariantQty}
                </div>
              </div>
            ) : (
              <button
                id={`add-to-cart-${product.id}`}
                onClick={handleAddClick}
                className="w-full h-10 px-4 rounded-xl font-semibold text-xs transition-all duration-200 flex items-center justify-center gap-2 shadow-xs active:scale-95 bg-[#5B2113] hover:bg-[#43160B] text-[#FAF7F2]"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Cart · ₹{selectedVariant.price}</span>
              </button>
            )
          ) : (
            <button
              id={`add-to-cart-${product.id}`}
              disabled
              onClick={(e) => e.stopPropagation()}
              className="w-full h-10 px-4 rounded-xl font-semibold text-xs transition-all duration-200 flex items-center justify-center gap-2 shadow-xs bg-[#EFE4D6] text-[#8C6D58] border border-[#DFCBB9] cursor-not-allowed"
            >
              <Ban className="w-3.5 h-3.5 text-[#8C6D58]" />
              <span>Currently Unavailable</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
