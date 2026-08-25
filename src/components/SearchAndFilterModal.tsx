import React, { useState, useMemo } from 'react';
import { 
  X, 
  Search, 
  Flame, 
  Star, 
  SlidersHorizontal, 
  RotateCcw, 
  ArrowRight, 
  Check, 
  Tag
} from 'lucide-react';
import { Product, ProductCategory, FilterState, WeightVariant, CartItem } from '../types';
import { ProductCard } from './ProductCard';

interface SearchAndFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  cart?: CartItem[];
  onAddToCart: (product: Product, variant: WeightVariant, quantity: number) => void;
  onUpdateQuantity?: (cartItemId: string, newQty: number) => void;
  onQuickView: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  wishlistIds: string[];
  initialCategory?: ProductCategory;
}

export const SearchAndFilterModal: React.FC<SearchAndFilterModalProps> = ({
  isOpen,
  onClose,
  products,
  cart,
  onAddToCart,
  onUpdateQuantity,
  onQuickView,
  onToggleWishlist,
  wishlistIds,
  initialCategory = 'all',
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>(initialCategory);
  const [selectedSpiceLevels, setSelectedSpiceLevels] = useState<number[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(3500);
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<'popular' | 'bestselling' | 'price-asc' | 'price-desc' | 'rating'>('popular');
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  const quickSearchKeywords = [
    'Garam Masala',
    'Turmeric Curcumin',
    'Biryani Masala',
    'Cardamom 8mm',
    'Tellicherry Pepper',
    'Guntur Chilli',
    'Saffron',
    'Chaat Masala',
    'Combo Deals'
  ];

  // Filter & Sort Logic
  const filteredProducts = useMemo(() => {
    if (!isOpen) return [];
    return products.filter((prod) => {
      // 1. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = (prod.name || '').toLowerCase().includes(q);
        const matchesHindi = prod.hindiName ? prod.hindiName.toLowerCase().includes(q) : false;
        const matchesDesc = (prod.description || '').toLowerCase().includes(q);
        const matchesIng = Array.isArray(prod.ingredients) ? prod.ingredients.some(ing => (ing || '').toLowerCase().includes(q)) : false;
        const matchesTagline = (prod.tagline || '').toLowerCase().includes(q);
        const matchesOrigin = (prod.origin || '').toLowerCase().includes(q);

        if (!matchesName && !matchesHindi && !matchesDesc && !matchesIng && !matchesTagline && !matchesOrigin) {
          return false;
        }
      }

      // 2. Category Filter
      if (selectedCategory !== 'all' && prod.category !== selectedCategory) {
        return false;
      }

      // 3. Spice Level
      if (selectedSpiceLevels.length > 0 && !selectedSpiceLevels.includes(prod.spiceLevel)) {
        return false;
      }

      // 4. Price (minimum variant price)
      const minVariantPrice = Math.min(...prod.variants.map(v => v.price));
      if (minVariantPrice > maxPrice) {
        return false;
      }

      // 5. Rating
      if (prod.rating < minRating) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-asc') {
        return a.variants[0].price - b.variants[0].price;
      }
      if (sortBy === 'price-desc') {
        return b.variants[0].price - a.variants[0].price;
      }
      if (sortBy === 'rating') {
        return b.rating - a.rating;
      }
      if (sortBy === 'bestselling') {
        return (b.isBestseller ? 1 : 0) - (a.isBestseller ? 1 : 0);
      }
      return b.totalReviews - a.totalReviews; // default 'popular'
    });
  }, [products, searchQuery, selectedCategory, selectedSpiceLevels, maxPrice, minRating, sortBy, isOpen]);

  if (!isOpen) return null;

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedSpiceLevels([]);
    setMaxPrice(3500);
    setMinRating(0);
    setSortBy('popular');
  };

  const toggleSpiceLevel = (level: number) => {
    if (selectedSpiceLevels.includes(level)) {
      setSelectedSpiceLevels(selectedSpiceLevels.filter(l => l !== level));
    } else {
      setSelectedSpiceLevels([...selectedSpiceLevels, level]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-[#24140E]/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 md:p-6 animate-in fade-in duration-200">
      <div className="w-full max-w-6xl bg-[#FAF7F2] rounded-2xl shadow-2xl border border-[#DFCBB9] h-[94vh] flex flex-col overflow-hidden">
        
        {/* Top Search Input Header */}
        <div className="p-4 sm:p-6 border-b border-[#E8DFD3] bg-[#FAF7F2] space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-[#8C6D58] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search masalas, whole spices, origins (e.g., Salem, Garam, Saffron)..."
                className="w-full pl-11 pr-10 py-3 bg-white border border-[#DFCBB9] rounded-xl text-sm text-[#2C1810] focus:outline-none focus:border-[#8C3A24] shadow-xs"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8C6D58] hover:text-[#2C1810]"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              onClick={() => setShowFiltersMobile(!showFiltersMobile)}
              className="lg:hidden p-3 bg-[#F5EDE4] border border-[#DFCBB9] text-[#5B2113] rounded-xl flex items-center gap-1.5 text-xs font-semibold"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filters</span>
            </button>

            <button
              onClick={onClose}
              className="p-2.5 text-[#55382B] hover:text-[#2C1810] hover:bg-[#F5EDE4] rounded-full transition-colors"
              aria-label="Close search"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Quick Keyword Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
            <span className="text-[11px] font-bold text-[#8C6D58] uppercase tracking-wider shrink-0 mr-1">
              Popular:
            </span>
            {quickSearchKeywords.map((kw) => (
              <button
                key={kw}
                onClick={() => setSearchQuery(kw)}
                className="px-2.5 py-1 bg-[#F5EDE4] hover:bg-[#EFE4D6] text-[#55382B] rounded-full border border-[#DFCBB9] whitespace-nowrap transition-colors"
              >
                {kw}
              </button>
            ))}
          </div>
        </div>

        {/* Main Content Area: Sidebar Filters + Results Grid */}
        <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
          
          {/* Left Filter Sidebar */}
          <div className={`w-full lg:w-72 bg-[#F5EDE4] border-r border-[#DFCBB9] p-5 overflow-y-auto space-y-6 shrink-0 ${
            showFiltersMobile ? 'block' : 'hidden lg:block'
          }`}>
            <div className="flex items-center justify-between pb-3 border-b border-[#DFCBB9]">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#8C3A24]" />
                <span className="font-display font-bold text-base text-[#2C1810]">Filters</span>
              </div>
              <button
                onClick={handleResetFilters}
                className="text-xs text-[#8C3A24] hover:underline flex items-center gap-1 font-semibold"
              >
                <RotateCcw className="w-3 h-3" /> Reset All
              </button>
            </div>

            {/* Category Filter */}
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#8C6D58] block mb-2.5">
                Collection
              </span>
              <div className="space-y-1.5 text-xs">
                {[
                  { id: 'all', label: 'All Collections' },
                  { id: 'masalas', label: 'Artisanal Masalas' },
                  { id: 'whole-spices', label: 'Whole Spices' },
                  { id: 'ground-spices', label: 'Ground Powders' },
                  { id: 'regional-blends', label: 'Regional Blends' },
                  { id: 'combos', label: 'Combos & Bundles' },
                  { id: 'gift-boxes', label: 'Gift Chests' },
                ].map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedCategory(c.id as ProductCategory)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between transition-colors ${
                      selectedCategory === c.id
                        ? 'bg-[#5B2113] text-white font-semibold'
                        : 'text-[#55382B] hover:bg-[#FAF7F2]'
                    }`}
                  >
                    <span>{c.label}</span>
                    {selectedCategory === c.id && <Check className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Spice Level */}
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#8C6D58] block mb-2.5">
                Heat / Spice Intensity
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { lvl: 1, label: 'Mild (1)' },
                  { lvl: 2, label: 'Medium (2)' },
                  { lvl: 3, label: 'Warm (3)' },
                  { lvl: 4, label: 'Hot (4)' },
                  { lvl: 5, label: 'Fiery (5)' },
                ].map((item) => {
                  const isSelected = selectedSpiceLevels.includes(item.lvl);
                  return (
                    <button
                      key={item.lvl}
                      onClick={() => toggleSpiceLevel(item.lvl)}
                      className={`px-2.5 py-1 text-xs rounded-md border flex items-center gap-1 transition-colors ${
                        isSelected
                          ? 'bg-[#8C3A24] text-white border-[#8C3A24]'
                          : 'bg-white text-[#55382B] border-[#DFCBB9] hover:border-[#8C6D58]'
                      }`}
                    >
                      <Flame className={`w-3 h-3 ${isSelected ? 'text-amber-200 fill-amber-200' : 'text-[#E58C36]'}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Max Price Range Slider */}
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-[#8C6D58] mb-1">
                <span>Max Price:</span>
                <span className="text-[#2C1810]">₹{maxPrice}</span>
              </div>
              <input
                type="range"
                min={150}
                max={3500}
                step={50}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-[#8C3A24]"
              />
              <div className="flex justify-between text-[10px] text-[#8C6D58] mt-1">
                <span>₹150</span>
                <span>₹3,500</span>
              </div>
            </div>

            {/* Minimum Rating */}
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#8C6D58] block mb-2">
                Minimum Rating
              </span>
              <div className="space-y-1 text-xs">
                {[4.8, 4.5, 4.0, 0].map((rating) => (
                  <button
                    key={rating}
                    onClick={() => setMinRating(rating)}
                    className={`w-full text-left px-2.5 py-1 rounded-md flex items-center justify-between ${
                      minRating === rating ? 'bg-[#5B2113] text-white font-semibold' : 'text-[#55382B] hover:bg-[#FAF7F2]'
                    }`}
                  >
                    <span>{rating === 0 ? 'All Ratings' : `${rating}★ & Above`}</span>
                    {minRating === rating && <Check className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Right Results Grid */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            
            {/* Top Results Bar */}
            <div className="flex items-center justify-between pb-3 border-b border-[#DFCBB9]/70 text-xs">
              <span className="text-[#55382B]">
                Showing <strong>{filteredProducts.length}</strong> matching spices
              </span>

              <div className="flex items-center gap-2">
                <span className="text-[#8C6D58] hidden sm:inline">Sort By:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-white border border-[#DFCBB9] text-[#2C1810] text-xs font-medium rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#8C3A24]"
                >
                  <option value="popular">Most Popular</option>
                  <option value="bestselling">Signature Bestsellers</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>
            </div>

            {/* Products Grid or Zero State */}
            {filteredProducts.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <div className="w-14 h-14 rounded-full bg-[#F5EDE4] flex items-center justify-center mx-auto text-[#8C3A24]">
                  <Search className="w-6 h-6" />
                </div>
                <h4 className="font-display text-lg font-bold text-[#2C1810]">
                  No matching spices found
                </h4>
                <p className="text-xs text-[#8C6D58] max-w-sm mx-auto">
                  Try searching for a simpler term like "garam", "biryani", or reset the price and category filters.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="mt-2 px-4 py-2 bg-[#5B2113] text-white text-xs font-semibold rounded-lg"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredProducts.map((prod) => (
                  <ProductCard
                    key={prod.id}
                    product={prod}
                    cart={cart}
                    onAddToCart={onAddToCart}
                    onUpdateQuantity={onUpdateQuantity}
                    onQuickView={onQuickView}
                    onToggleWishlist={onToggleWishlist}
                    isWishlisted={wishlistIds.includes(prod.id)}
                  />
                ))}
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
};
