import React, { useState, useRef, useEffect } from 'react';
import { 
  ShoppingBag, 
  Search, 
  Sparkles, 
  Menu, 
  X, 
  Heart,
  ChevronRight,
  ShieldCheck,
  Truck,
  Flame,
  User,
  Package,
  LogOut,
  MapPin
} from 'lucide-react';
import { ProductCategory, CustomerProfile } from '../types';
import { PublicStoreSettings } from '../lib/storeSettings';

interface HeaderProps {
  activeCategory: ProductCategory;
  onSelectCategory: (category: ProductCategory) => void;
  onOpenCart: () => void;
  onOpenSearch: () => void;
  onOpenQuiz: () => void;
  onOpenWishlist: () => void;
  cartCount: number;
  wishlistCount: number;
  cartTotal: number;
  onNavigateStory: () => void;
  customerProfile?: CustomerProfile | null;
  onOpenCustomerAuth?: () => void;
  onOpenCustomerAccount?: (initialTab?: 'orders' | 'addresses' | 'profile') => void;
  onCustomerSignOut?: () => void;
  storeSettings?: PublicStoreSettings;
}

export const Header: React.FC<HeaderProps> = ({
  activeCategory,
  onSelectCategory,
  onOpenCart,
  onOpenSearch,
  onOpenQuiz,
  onOpenWishlist,
  cartCount,
  wishlistCount,
  cartTotal,
  onNavigateStory,
  customerProfile,
  onOpenCustomerAuth,
  onOpenCustomerAccount,
  onCustomerSignOut,
  storeSettings,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const userDropdownRef = useRef<HTMLDivElement>(null);

  const freeDeliveryThreshold = storeSettings?.free_delivery_threshold ?? 499;
  const storeName = storeSettings?.store_name || 'Zaika Heritage';
  const logoUrl = storeSettings?.logo_url;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinks: { id: ProductCategory; label: string; hindi?: string }[] = [
    { id: 'all', label: 'All Harvests' },
    { id: 'masalas', label: 'Artisanal Masalas' },
    { id: 'whole-spices', label: 'Whole Spices' },
    { id: 'ground-spices', label: 'Ground Powders' },
    { id: 'regional-blends', label: 'Regional Blends' },
    { id: 'combos', label: 'Kitchen Combos' },
    { id: 'gift-boxes', label: 'Gift Chests' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full transition-all duration-300">
      
      {/* LAYER 1: Top Announcement Bar (Warm Parchment Accent) */}
      {!bannerDismissed && (
        <div className="bg-[#422412] text-[#F5EDE4] text-xs py-2 px-4 border-b border-[#5B331A] shadow-xs w-full overflow-hidden">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 min-w-0 overflow-hidden mx-auto sm:mx-0">
              <span className="inline-flex items-center justify-center bg-[#E58C36] text-[#2C1810] text-[10px] font-bold px-2 py-0.5 rounded-full tracking-wide shrink-0">
                HARVEST 2025
              </span>
              <span className="hidden sm:inline text-[#D8C7B8] truncate">
                Authentic Indian Masalas & Estate Spices
              </span>
              <span className="text-[#F5EDE4] font-medium whitespace-nowrap shrink-0">
                • FREE Express Shipping above ₹{freeDeliveryThreshold}
              </span>
              <span 
                className="hidden md:inline text-[#E58C36] font-semibold underline cursor-pointer ml-1 hover:text-amber-300 transition-colors whitespace-nowrap shrink-0" 
                onClick={() => onSelectCategory('combos')}
              >
                Explore Deals
              </span>
            </div>

            <div className="hidden lg:flex items-center gap-4 text-xs text-[#D8C7B8] shrink-0">
              <span className="flex items-center gap-1 whitespace-nowrap">
                <ShieldCheck className="w-3.5 h-3.5 text-[#E58C36]" /> 100% Pure & Lab Tested
              </span>
              <button 
                onClick={() => setBannerDismissed(true)}
                className="hover:text-white transition-colors p-0.5"
                title="Dismiss"
                aria-label="Dismiss banner"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LAYER 2: Main Navigation Bar in Warm Cream Handmade Paper / Soft Parchment */}
      <div className="relative bg-parchment-header border-b border-[#E3D4C1] w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 gap-2 sm:gap-4">
            
            {/* Left Group: Mobile Menu Button + Brand Logo */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {/* Mobile/Tablet Menu Button (<1280px) */}
              <div className="flex items-center xl:hidden">
                <button
                  id="mobile-menu-btn"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="p-2 text-[#5B2113] hover:text-[#2C1810] hover:bg-[#EFE4D6] rounded-lg transition-colors"
                  aria-label="Toggle navigation menu"
                >
                  {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              </div>

              {/* Brand Logo */}
              <div 
                className="flex flex-col cursor-pointer select-none group py-1 shrink-0 justify-center"
                onClick={() => {
                  onSelectCategory('all');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <div className="flex items-center gap-2.5">
                  {logoUrl ? (
                    <img
                      src={logoUrl}
                      alt={storeName}
                      className="w-9 h-9 rounded-full object-cover shadow-spice-sm border border-[#8C3A24] group-hover:scale-105 transition-transform shrink-0"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-[#5B2113] text-[#FAF7F2] flex items-center justify-center font-display font-bold text-xl shadow-spice-sm border border-[#8C3A24] group-hover:scale-105 transition-transform shrink-0">
                      ज़
                    </div>
                  )}
                  <span className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#2C1810] group-hover:text-[#5B2113] transition-colors leading-tight pt-0.5 whitespace-nowrap">
                    {storeName.toLowerCase().trim() === 'zaika heritage' ? (
                      <>ZAIKA <span className="font-normal italic text-[#8C3A24]">Heritage</span></>
                    ) : (
                      storeName
                    )}
                  </span>
                </div>
                <span className="text-[10px] tracking-[0.22em] uppercase font-semibold text-[#8C6D58] pl-11.5 mt-0.5 hidden sm:block whitespace-nowrap">
                  Artisanal Indian Masalas & Spices
                </span>
              </div>
            </div>

            {/* Desktop Navigation Links (>=1280px full desktop) */}
            <nav className="hidden xl:flex items-center justify-center gap-0.5 2xl:gap-1.5 min-w-0 flex-1 px-2">
              {navLinks.map((link) => {
                const isActive = activeCategory === link.id;
                return (
                  <button
                    key={link.id}
                    id={`nav-link-${link.id}`}
                    onClick={() => onSelectCategory(link.id)}
                    className={`px-2.5 2xl:px-3 py-1.5 text-xs 2xl:text-sm font-medium rounded-lg transition-all whitespace-nowrap ${
                      isActive
                        ? 'text-[#5B2113] bg-[#EAE0D2] font-bold shadow-xs border border-[#DFCBB9]'
                        : 'text-[#55382B] hover:text-[#2C1810] hover:bg-[#F2E8DC]'
                    }`}
                  >
                    {link.label}
                  </button>
                );
              })}
              <button
                id="nav-link-story"
                onClick={onNavigateStory}
                className="px-2.5 2xl:px-3 py-1.5 text-xs 2xl:text-sm font-medium text-[#55382B] hover:text-[#2C1810] hover:bg-[#F2E8DC] rounded-lg transition-all whitespace-nowrap"
              >
                Our Story
              </button>
            </nav>

            {/* Right Action Icons */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              
              {/* Spice Matcher Quiz Button */}
              <button
                id="header-quiz-btn"
                onClick={onOpenQuiz}
                className="hidden md:flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#5B2113] bg-[#F3E9DD] hover:bg-[#EAE0D2] border border-[#D8C7B8] rounded-full transition-all shadow-xs group shrink-0 whitespace-nowrap"
                title="Find your perfect spice blend"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#E58C36] group-hover:rotate-12 transition-transform" />
                <span>Spice Matcher</span>
              </button>

              {/* Search Trigger */}
              <button
                id="header-search-btn"
                onClick={onOpenSearch}
                className="p-2 sm:p-2.5 text-[#55382B] hover:text-[#2C1810] hover:bg-[#EAE0D2] rounded-full transition-colors relative shrink-0"
                title="Search spices and blends (⌘K)"
                aria-label="Search spices"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Customer Account Button / Dropdown */}
              {customerProfile ? (
                <div className="relative shrink-0" ref={userDropdownRef}>
                  <button
                    id="header-user-menu-btn"
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-1.5 p-1.5 sm:px-2.5 sm:py-1.5 bg-[#FAF6EE] hover:bg-[#EAE0D2] border border-[#DFCBB9] text-[#5B2113] rounded-full transition-all cursor-pointer shadow-2xs group"
                    title="Patron Account"
                    aria-label="Customer Account Menu"
                  >
                    <div className="w-6 h-6 rounded-full bg-[#8C3A24] text-white flex items-center justify-center text-xs font-bold shrink-0">
                      {customerProfile?.fullName ? customerProfile.fullName.charAt(0).toUpperCase() : 'P'}
                    </div>
                    <span className="hidden md:inline text-xs font-semibold text-[#5B2113] max-w-[100px] truncate">
                      {(customerProfile?.fullName || 'Patron').split(' ')[0]}
                    </span>
                  </button>

                  {/* Dropdown Menu */}
                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-[#DFCBB9] py-1.5 z-50 text-xs animate-in fade-in zoom-in-95 duration-150">
                      <div className="px-3.5 py-2.5 border-b border-stone-100 bg-[#FAF7F2]">
                        <p className="font-bold text-stone-900 truncate">{customerProfile?.fullName || 'Valued Patron'}</p>
                        <p className="text-[11px] text-stone-500 truncate">{customerProfile?.email}</p>
                      </div>

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          onOpenCustomerAccount?.('orders');
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-stone-50 text-stone-700 flex items-center gap-2.5 font-medium cursor-pointer"
                      >
                        <Package className="w-4 h-4 text-[#8C3A24]" />
                        <span>My Orders & Tracking</span>
                      </button>

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          onOpenCustomerAccount?.('addresses');
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-stone-50 text-stone-700 flex items-center gap-2.5 font-medium cursor-pointer"
                      >
                        <MapPin className="w-4 h-4 text-[#8C3A24]" />
                        <span>Saved Addresses</span>
                      </button>

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          onOpenCustomerAccount?.('profile');
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-stone-50 text-stone-700 flex items-center gap-2.5 font-medium cursor-pointer"
                      >
                        <User className="w-4 h-4 text-[#8C3A24]" />
                        <span>Profile Settings</span>
                      </button>

                      <div className="border-t border-stone-100 my-1" />

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          onCustomerSignOut?.();
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-red-50 text-red-700 flex items-center gap-2.5 font-medium cursor-pointer"
                      >
                        <LogOut className="w-4 h-4 text-red-500" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  id="header-signin-btn"
                  onClick={onOpenCustomerAuth}
                  className="flex items-center gap-1.5 p-2 sm:px-3 sm:py-1.5 text-xs font-semibold text-[#5B2113] hover:text-[#2C1810] bg-[#FAF6EE] hover:bg-[#EAE0D2] border border-[#DFCBB9] rounded-full transition-all shadow-2xs group shrink-0 cursor-pointer"
                  title="Sign In / Create Account"
                  aria-label="Sign In"
                >
                  <User className="w-4 h-4 text-[#8C3A24]" />
                  <span className="hidden sm:inline">Sign In</span>
                </button>
              )}

              {/* Wishlist Trigger */}
              <button
                id="header-wishlist-btn"
                onClick={onOpenWishlist}
                className="p-2 sm:p-2.5 text-[#55382B] hover:text-[#2C1810] hover:bg-[#EAE0D2] rounded-full transition-colors relative hidden sm:flex shrink-0"
                title="Your Saved Spices"
                aria-label="Wishlist"
              >
                <Heart className="w-5 h-5" />
                {wishlistCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-[#8C3A24] text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-xs">
                    {wishlistCount}
                  </span>
                )}
              </button>

              {/* Cart Trigger */}
              <button
                id="header-cart-btn"
                onClick={onOpenCart}
                className="flex items-center gap-2 sm:gap-2.5 py-2 px-3 sm:px-3.5 bg-[#5B2113] hover:bg-[#43160B] text-[#FAF7F2] rounded-full shadow-spice-sm transition-all duration-200 group active:scale-95 border border-[#42170B] shrink-0"
                aria-label="Shopping Cart"
              >
                <div className="relative">
                  <ShoppingBag className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1.5 -right-2 bg-[#E58C36] text-[#2C1810] text-[10px] font-extrabold px-1.5 py-0.2 rounded-full min-w-4 text-center leading-tight shadow-xs">
                      {cartCount}
                    </span>
                  )}
                </div>
                <div className="hidden sm:flex flex-col text-left text-xs leading-none">
                  <span className="text-[10px] text-[#D8C7B8] font-normal">Cart</span>
                  <span className="font-semibold text-white mt-0.5 whitespace-nowrap">₹{cartTotal.toLocaleString('en-IN')}</span>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="xl:hidden border-t border-[#E3D4C1] bg-[#FAF6EE] px-4 pt-3 pb-6 space-y-2 shadow-lg animate-in slide-in-from-top-2 duration-200">
            <div className="grid grid-cols-1 gap-1">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => {
                    onSelectCategory(link.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium flex items-center justify-between transition-colors ${
                    activeCategory === link.id
                      ? 'bg-[#EAE0D2] text-[#5B2113] font-bold'
                      : 'text-[#55382B] hover:bg-[#F2E8DC]'
                  }`}
                >
                  <span>{link.label}</span>
                  <ChevronRight className="w-4 h-4 text-[#8C6D58]" />
                </button>
              ))}
              <button
                onClick={() => {
                  onNavigateStory();
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left px-4 py-3 rounded-lg text-sm font-medium text-[#55382B] hover:bg-[#F2E8DC] flex items-center justify-between"
              >
                <span>Our Heritage & Sourcing</span>
                <ChevronRight className="w-4 h-4 text-[#8C6D58]" />
              </button>
            </div>

            <div className="pt-3 border-t border-[#E3D4C1] flex flex-col gap-2">
              {customerProfile ? (
                <div className="p-3 bg-[#FAF6EE] border border-[#DFCBB9] rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-stone-900">{customerProfile?.fullName || 'Valued Patron'}</p>
                      <p className="text-[11px] text-stone-500">{customerProfile?.email}</p>
                    </div>
                    <span className="px-2 py-0.5 bg-[#8C3A24]/10 text-[#8C3A24] text-[10px] font-bold rounded">
                      Patron
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 pt-1">
                    <button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenCustomerAccount?.('orders');
                      }}
                      className="py-2 px-3 bg-white hover:bg-stone-50 border border-stone-200 rounded-lg text-xs font-semibold text-stone-800 flex items-center justify-center gap-1.5"
                    >
                      <Package className="w-3.5 h-3.5 text-[#8C3A24]" />
                      My Orders
                    </button>
                    <button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenCustomerAccount?.('addresses');
                      }}
                      className="py-2 px-3 bg-white hover:bg-stone-50 border border-stone-200 rounded-lg text-xs font-semibold text-stone-800 flex items-center justify-center gap-1.5"
                    >
                      <MapPin className="w-3.5 h-3.5 text-[#8C3A24]" />
                      Addresses
                    </button>
                  </div>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onCustomerSignOut?.();
                    }}
                    className="w-full py-1.5 text-center text-xs font-semibold text-red-600 hover:underline"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenCustomerAuth?.();
                  }}
                  className="w-full py-2.5 px-4 bg-[#8C3A24] hover:bg-[#702E1B] text-white rounded-lg text-sm font-semibold flex items-center justify-center gap-2 shadow-xs"
                >
                  <User className="w-4 h-4" />
                  Sign In / Create Account
                </button>
              )}

              <button
                onClick={() => {
                  onOpenQuiz();
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2.5 px-4 bg-[#F2E8DC] border border-[#DFCBB9] rounded-lg text-sm font-semibold text-[#5B2113] flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-[#E58C36]" />
                Find My Perfect Masala (Quiz)
              </button>
              <button
                onClick={() => {
                  onOpenWishlist();
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2.5 px-4 bg-[#FAF6EE] border border-[#DFCBB9] rounded-lg text-sm font-semibold text-[#55382B] flex items-center justify-center gap-2"
              >
                <Heart className="w-4 h-4 text-[#8C3A24]" />
                Saved Spices ({wishlistCount})
              </button>
            </div>
          </div>
        )}

        {/* ORGANIC TORN PAPER BOTTOM EDGE */}
        <div className="absolute -bottom-3 left-0 right-0 h-3 overflow-hidden pointer-events-none z-20">
          <svg 
            viewBox="0 0 1200 14" 
            preserveAspectRatio="none" 
            className="w-full h-full text-[#FAF6EE] fill-current drop-shadow-[0_4px_4px_rgba(20,9,4,0.45)]"
          >
            <path d="M0,0 L1200,0 L1200,5 Q1180,8 1160,5 T1120,7 T1080,4 T1040,8 T1000,5 T960,7 T920,4 T880,8 T840,5 T800,7 T760,4 T720,8 T680,5 T640,7 T600,4 T560,8 T520,5 T480,7 T440,4 T400,8 T360,5 T320,7 T280,4 T240,8 T200,5 T160,7 T120,4 T80,8 T40,5 T0,7 Z" />
          </svg>
        </div>
      </div>

      {/* SECONDARY NAVIGATION STRIP (Deep Earthy Spice Brown) */}
      <div className="bg-secondary-spice-nav text-[#E8DFD3] text-xs py-2.5 px-4 shadow-spice-md relative z-10">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 overflow-x-auto scrollbar-none">
          {/* Quick Category Chips */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] uppercase tracking-wider text-[#E58C36] font-bold flex items-center gap-1">
              <Flame className="w-3.5 h-3.5" />
              <span>Explore:</span>
            </span>
            {[
              { id: 'masalas' as const, label: 'Masalas' },
              { id: 'whole-spices' as const, label: 'Whole Estate' },
              { id: 'ground-spices' as const, label: 'Stone Ground' },
              { id: 'regional-blends' as const, label: 'Regional' },
              { id: 'combos' as const, label: 'Pantry Bundles' }
            ].map((chip) => (
              <button
                key={chip.id}
                onClick={() => onSelectCategory(chip.id)}
                className={`px-2.5 py-1 rounded-full text-[11px] transition-all whitespace-nowrap ${
                  activeCategory === chip.id
                    ? 'bg-[#E58C36] text-[#2C1810] font-bold shadow-xs'
                    : 'bg-[#210F08] hover:bg-[#3D1E10] text-[#D8C7B8] border border-[#4D2817]'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Sourcing & Trust Highlights */}
          <div className="hidden md:flex items-center gap-5 text-[11px] text-[#C4AC9B] shrink-0">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2E6F40]" />
              GI Tag Certified Origins
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E58C36]" />
              Slow Stone Chakki Ground
            </span>
            <span className="flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-[#E58C36]" />
              Free Dispatch ₹499+
            </span>
          </div>
        </div>
      </div>

    </header>
  );
};
