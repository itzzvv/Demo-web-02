import React from 'react';
import { X, Heart, ShoppingBag, Trash2, ArrowRight, Ban } from 'lucide-react';
import { Product, WeightVariant } from '../types';

interface WishlistModalProps {
  isOpen: boolean;
  onClose: () => void;
  wishlistedProducts: Product[];
  onAddToCart: (product: Product, variant: WeightVariant, quantity: number) => void;
  onRemoveWishlist: (productId: string) => void;
  onQuickView: (product: Product) => void;
}

export const WishlistModal: React.FC<WishlistModalProps> = ({
  isOpen,
  onClose,
  wishlistedProducts,
  onAddToCart,
  onRemoveWishlist,
  onQuickView,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#24140E]/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 md:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-[#FAF7F2] rounded-2xl shadow-2xl border border-[#DFCBB9] overflow-hidden my-auto max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="p-5 border-b border-[#E8DFD3] flex items-center justify-between bg-[#FAF7F2]">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-[#8C3A24] fill-current" />
            <h2 className="font-display text-xl font-bold text-[#2C1810]">
              Saved Spices ({wishlistedProducts.length})
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-[#55382B] hover:text-[#2C1810] hover:bg-[#F5EDE4] rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {wishlistedProducts.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <div className="w-14 h-14 rounded-full bg-[#F5EDE4] flex items-center justify-center mx-auto text-[#8C3A24]">
                <Heart className="w-6 h-6" />
              </div>
              <h3 className="font-display text-lg font-bold text-[#2C1810]">
                No Saved Spices Yet
              </h3>
              <p className="text-xs text-[#8C6D58] max-w-xs mx-auto leading-relaxed">
                Click the heart icon on any masala or whole spice to save your favorite culinary blends here.
              </p>
              <button
                onClick={onClose}
                className="mt-2 px-5 py-2.5 bg-[#5B2113] text-white text-xs font-semibold rounded-full"
              >
                Explore Spices
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#EFE4D6] space-y-3">
              {wishlistedProducts.map((prod) => {
                const primaryVariant = prod.variants[0];
                const isAvailable = primaryVariant ? primaryVariant.inStock !== false : false;

                return (
                  <div key={prod.id} className="pt-3 flex gap-3 items-center justify-between">
                    <div 
                      className="flex items-center gap-3 cursor-pointer min-w-0"
                      onClick={() => {
                        onClose();
                        onQuickView(prod);
                      }}
                    >
                      <img
                        src={prod.images.main}
                        alt={prod.name}
                        className="w-14 h-14 rounded-xl object-cover border border-[#DFCBB9] shrink-0"
                      />
                      <div className="truncate">
                        <h4 className="font-bold text-xs text-[#2C1810] truncate hover:text-[#8C3A24]">
                          {prod.name}
                        </h4>
                        <p className="text-[11px] text-[#8C6D58]">{prod.origin}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs font-bold text-[#5B2113]">
                            ₹{primaryVariant?.price || 199} <span className="text-[10px] text-[#8C6D58] font-normal">({primaryVariant?.weight || '100g'})</span>
                          </span>
                          {!isAvailable && (
                            <span className="text-[10px] text-amber-900 bg-amber-100 px-1.5 py-0.2 rounded border border-amber-300">
                              Unavailable
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {isAvailable ? (
                        <button
                          onClick={() => {
                            onAddToCart(prod, primaryVariant, 1);
                            onRemoveWishlist(prod.id);
                          }}
                          className="px-3 py-1.5 bg-[#5B2113] hover:bg-[#43160B] text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-xs"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Move to Cart</span>
                        </button>
                      ) : (
                        <button
                          disabled
                          className="px-3 py-1.5 bg-[#EFE4D6] text-[#8C6D58] border border-[#DFCBB9] text-xs font-semibold rounded-lg flex items-center gap-1.5 cursor-not-allowed"
                        >
                          <Ban className="w-3.5 h-3.5" />
                          <span>Unavailable</span>
                        </button>
                      )}
                      <button
                        onClick={() => onRemoveWishlist(prod.id)}
                        className="p-1.5 text-[#8C6D58] hover:text-[#8C3A24] rounded-lg"
                        title="Remove from saved"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
