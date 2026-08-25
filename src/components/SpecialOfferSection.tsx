import React from 'react';
import { Sparkles, ArrowRight, Check, Flame, Gift, Percent, ShieldCheck, Ban } from 'lucide-react';
import { Product, WeightVariant } from '../types';

interface SpecialOfferSectionProps {
  comboProducts: Product[];
  onAddToCart: (product: Product, variant: WeightVariant, quantity: number) => void;
  onQuickView: (product: Product) => void;
}

export const SpecialOfferSection: React.FC<SpecialOfferSectionProps> = ({
  comboProducts,
  onAddToCart,
  onQuickView,
}) => {
  return (
    <section className="py-12 sm:py-16 relative overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute -top-24 right-0 w-80 h-80 bg-[#E58C36]/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 left-0 w-80 h-80 bg-[#8C3A24]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Container Card in Warm Parchment / Cream Canvas */}
        <div className="rounded-3xl bg-cream-surface border border-[#E3D4C1] shadow-spice-lg p-6 sm:p-10">
          
          {/* Section Title Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-4 border-b border-[#DFCBB9]/70">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#8C3A24] mb-1">
                <Gift className="w-4 h-4 text-[#E58C36]" />
                <span>CURATED VALUE BUNDLES</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#2C1810]">
                Spice Up Your Kitchen
              </h2>
            </div>
            <p className="text-sm text-[#55382B] max-w-md mt-2 md:mt-0 font-normal">
              Handcrafted combo boxes and connoisseur sets bundled with substantial savings. Freshly stone-packed in limited batches.
            </p>
          </div>

          {/* Combos Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {comboProducts.map((combo) => {
              const variant = combo.variants[0];
              const savingsAmount = variant.mrp - variant.price;
              const savingsPercent = Math.round((savingsAmount / variant.mrp) * 100);

              return (
                <div
                  key={combo.id}
                  id={`combo-deal-${combo.id}`}
                  className="rounded-2xl bg-[#FAF7F2] border border-[#DFCBB9] hover:border-[#8C3A24] shadow-spice-md hover:shadow-spice-hover transition-all duration-300 flex flex-col justify-between overflow-hidden group"
                >
                  {/* Visual Area */}
                  <div 
                    className="relative h-56 overflow-hidden bg-[#EFE4D6] cursor-pointer"
                    onClick={() => onQuickView(combo)}
                  >
                    <img
                      src={combo.images.main}
                      alt={combo.name}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#2C1810]/80 via-transparent to-transparent" />

                    {/* Discount Badge */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1 bg-[#8C3A24] text-white rounded-full text-xs font-bold shadow-md">
                      <Percent className="w-3.5 h-3.5" />
                      <span>SAVE ₹{savingsAmount} ({savingsPercent}% OFF)</span>
                    </div>

                    {/* Batch Tag */}
                    <div className="absolute bottom-3 left-3 right-3 text-[#FAF7F2] text-xs">
                      <span className="font-serif italic text-amber-200 block text-xs">
                        {combo.tagline}
                      </span>
                    </div>
                  </div>

                  {/* Content Area */}
                  <div className="p-6 flex-1 flex flex-col justify-between bg-[#FAF7F2]">
                    <div>
                      <h3 
                        onClick={() => onQuickView(combo)}
                        className="font-display text-xl font-bold text-[#2C1810] hover:text-[#8C3A24] cursor-pointer transition-colors leading-snug"
                      >
                        {combo.name}
                      </h3>
                      <p className="text-xs text-[#55382B] mt-2 mb-4 leading-relaxed line-clamp-2">
                        {combo.description}
                      </p>

                      {/* What's Inside Checklist */}
                      <div className="bg-[#F5EDE4] p-3 rounded-xl border border-[#DFCBB9] mb-5">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#8C3A24] block mb-2">
                          Bundle Contents:
                        </span>
                        <ul className="space-y-1 text-xs text-[#55382B]">
                          {combo.ingredients.slice(0, 3).map((item, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <Check className="w-3.5 h-3.5 text-[#2E6F40] shrink-0 mt-0.5" />
                              <span className="truncate">{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Pricing and Action */}
                    <div className="pt-4 border-t border-[#EFE4D6]">
                      <div className="flex items-baseline justify-between mb-4">
                        <div>
                          <span className="text-2xl font-bold text-[#2C1810]">
                            ₹{variant.price}
                          </span>
                          <span className="text-sm text-[#8C6D58] line-through ml-2">
                            ₹{variant.mrp}
                          </span>
                        </div>
                        {variant.inStock ? (
                          <span className="text-xs font-semibold text-[#2E6F40] bg-[#2E6F40]/10 px-2.5 py-1 rounded-full">
                            Free Express Shipping
                          </span>
                        ) : (
                          <span className="text-xs font-semibold text-amber-900 bg-amber-100 px-2.5 py-1 rounded-full border border-amber-300">
                            Currently Unavailable
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => onQuickView(combo)}
                          className="py-2.5 px-3 bg-[#FAF7F2] hover:bg-[#F2E8DC] text-[#55382B] border border-[#DFCBB9] rounded-xl text-xs font-semibold transition-colors text-center"
                        >
                          View Details
                        </button>

                        {variant.inStock ? (
                          <button
                            onClick={() => onAddToCart(combo, variant, 1)}
                            className="py-2.5 px-3 bg-[#5B2113] hover:bg-[#43160B] text-[#FAF7F2] rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-xs"
                          >
                            <span>Add Bundle</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <button
                            disabled
                            className="py-2.5 px-3 bg-[#EFE4D6] text-[#8C6D58] border border-[#DFCBB9] rounded-xl text-xs font-semibold flex items-center justify-center gap-1 cursor-not-allowed"
                          >
                            <Ban className="w-3.5 h-3.5" />
                            <span>Unavailable</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>

        </div>

      </div>
    </section>
  );
};
