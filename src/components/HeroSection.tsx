import React from 'react';
import { ArrowRight, Star, ShieldCheck, Sparkles, Award, Flame, Leaf } from 'lucide-react';
import { ProductCategory } from '../types';

interface HeroSectionProps {
  onShopMasalas: () => void;
  onExploreBestsellers: () => void;
  onOpenQuiz: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onShopMasalas,
  onExploreBestsellers,
  onOpenQuiz,
}) => {
  return (
    <section className="relative overflow-hidden py-10 sm:py-14 lg:py-18">
      {/* Background Decorative Ambient Radial Glow */}
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-[#E58C36]/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-80 h-80 bg-[#8C3A24]/20 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Main Hero Container Card (Layer 3 Depth) */}
        <div className="relative rounded-3xl bg-cream-surface border border-[#E3D4C1] shadow-spice-lg p-6 sm:p-10 lg:p-12 overflow-hidden">
          
          {/* Subtle Corner Brass Ornaments */}
          <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-[#8C3A24]/40 rounded-tl-3xl pointer-events-none m-2" />
          <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-[#8C3A24]/40 rounded-tr-3xl pointer-events-none m-2" />
          <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-[#8C3A24]/40 rounded-bl-3xl pointer-events-none m-2" />
          <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-[#8C3A24]/40 rounded-br-3xl pointer-events-none m-2" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            
            {/* Left Column - Editorial Content */}
            <div className="lg:col-span-7 space-y-6 text-left">
              
              {/* Heritage Stamp Pill */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F5EDE4] border border-[#DFCBB9] shadow-xs text-xs font-semibold text-[#5B2113]">
                <span className="w-2 h-2 rounded-full bg-[#E58C36] animate-pulse" />
                <span>Cold Stone-Ground & Single-Origin Harvests</span>
                <span className="text-[#8C6D58] hidden sm:inline">•</span>
                <span className="text-[#8C6D58] hidden sm:inline">100% Pure Indian Botanicals</span>
              </div>

              {/* Main Headline */}
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#2C1810] leading-[1.12]">
                Bring the Taste of <br className="hidden sm:inline" />
                <span className="italic font-normal text-[#8C3A24]">India Home.</span>
              </h1>

              {/* Subtext */}
              <p className="text-base sm:text-lg text-[#55382B] max-w-2xl leading-relaxed font-normal">
                Authentic stone-ground masalas, single-origin whole spices, and handcrafted royal blends sourced directly from generational estate farms across Wayanad, Kashmir, Guntur, and Salem.
              </p>

              {/* Action CTAs */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  id="hero-shop-masalas-btn"
                  onClick={onShopMasalas}
                  className="px-7 py-3.5 bg-[#5B2113] hover:bg-[#43160B] text-[#FAF7F2] text-sm font-semibold rounded-full shadow-spice-md hover:shadow-spice-hover transition-all duration-200 flex items-center gap-2 group active:scale-95 border border-[#3E160A]"
                >
                  <span>Shop Masalas</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform text-[#E58C36]" />
                </button>

                <button
                  id="hero-explore-bestsellers-btn"
                  onClick={onExploreBestsellers}
                  className="px-7 py-3.5 bg-[#FAF7F2] hover:bg-[#F2E8DC] text-[#2C1810] text-sm font-semibold rounded-full border border-[#D8C7B8] hover:border-[#8C6D58] shadow-xs transition-all duration-200"
                >
                  Explore Best Sellers
                </button>
              </div>

              {/* Value Indicators Bar */}
              <div className="pt-8 border-t border-[#DFCBB9]/70 grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1 text-[#2C1810] font-bold text-sm">
                    <Leaf className="w-4 h-4 text-[#2E6F40]" /> Single Origin
                  </div>
                  <p className="text-xs text-[#8C6D58]">No mixed cheap fillers</p>
                </div>

                <div className="space-y-0.5">
                  <div className="flex items-center gap-1 text-[#2C1810] font-bold text-sm">
                    <ShieldCheck className="w-4 h-4 text-[#8C3A24]" /> 100% Pure
                  </div>
                  <p className="text-xs text-[#8C6D58]">Zero artificial colors</p>
                </div>

                <div className="space-y-0.5">
                  <div className="flex items-center gap-1 text-[#2C1810] font-bold text-sm">
                    <Flame className="w-4 h-4 text-[#E58C36]" /> Stone Ground
                  </div>
                  <p className="text-xs text-[#8C6D58]">Retains volatile oils</p>
                </div>

                <div className="space-y-0.5">
                  <div className="flex items-center gap-1 text-[#2C1810] font-bold text-sm">
                    <Star className="w-4 h-4 fill-[#E58C36] text-[#E58C36]" /> 4.9 / 5.0
                  </div>
                  <p className="text-xs text-[#8C6D58]">From 18,000+ homes</p>
                </div>
              </div>
            </div>

            {/* Right Column - Premium Visual Product Showcase */}
            <div className="lg:col-span-5 relative">
              
              {/* Visual Frame Container */}
              <div className="relative mx-auto max-w-md lg:max-w-none">
                
                {/* Main Visual Image Card */}
                <div className="relative rounded-2xl overflow-hidden shadow-spice-lg border border-[#DFCBB9] bg-[#FAF7F2]">
                  <img
                    src="https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=85"
                    alt="Assorted authentic Indian whole spices and stone ground masalas in traditional brass bowls"
                    className="w-full h-[380px] sm:h-[440px] object-cover object-center transform hover:scale-102 transition-transform duration-700"
                  />

                  {/* Subtle Gradient Shade at bottom */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#24140E]/85 via-[#24140E]/25 to-transparent" />

                  {/* Bottom Card Caption */}
                  <div className="absolute bottom-4 left-4 right-4 p-4 rounded-xl bg-[#FAF7F2]/95 backdrop-blur-md border border-[#DFCBB9] text-[#2C1810] flex items-center justify-between shadow-spice-md">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#2E6F40]" />
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#8C3A24]">
                          Harvest Batch 2025
                        </span>
                      </div>
                      <p className="font-display font-bold text-base text-[#2C1810] leading-tight mt-0.5">
                        Royal Shahi Garam Masala
                      </p>
                      <p className="text-xs text-[#8C6D58]">16 Slow-Roasted Estate Spices</p>
                    </div>

                    <div className="text-right">
                      <span className="text-xs text-[#8C6D58] line-through block">₹220</span>
                      <span className="font-bold text-[#5B2113] text-lg">₹185</span>
                    </div>
                  </div>
                </div>

                {/* Floating Trust Badge */}
                <div className="absolute -top-4 -left-4 bg-[#FAF7F2] border border-[#DFCBB9] rounded-xl p-3 shadow-spice-md hidden sm:flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#EFE4D6] flex items-center justify-center text-[#5B2113]">
                    <Award className="w-5 h-5 text-[#8C3A24]" />
                  </div>
                  <div>
                    <div className="flex text-[#E58C36]">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-current" />
                      ))}
                    </div>
                    <p className="text-[11px] font-semibold text-[#2C1810]">
                      GI Tag Certified Origins
                    </p>
                  </div>
                </div>

                {/* Floating Single Origin Tag */}
                <div className="absolute -bottom-4 -right-4 bg-[#2C1810] text-[#FAF7F2] rounded-xl p-3 shadow-spice-md hidden sm:flex items-center gap-2.5 border border-[#422412]">
                  <div className="w-8 h-8 rounded-full bg-[#5B2113] flex items-center justify-center text-[#E58C36]">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <p className="text-[11px] font-bold text-[#E58C36]">Zero Artificial Starch</p>
                    <p className="text-[10px] text-[#D8C7B8]">100% Whole Spice Integrity</p>
                  </div>
                </div>

              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
