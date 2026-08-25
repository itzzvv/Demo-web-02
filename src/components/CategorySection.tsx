import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { CATEGORIES } from '../data/products';
import { ProductCategory } from '../types';

interface CategorySectionProps {
  activeCategory: ProductCategory;
  onSelectCategory: (category: ProductCategory) => void;
}

export const CategorySection: React.FC<CategorySectionProps> = ({
  activeCategory,
  onSelectCategory,
}) => {
  // Filter out 'all' for the showcase cards, or display all primary collections
  const displayCategories = CATEGORIES.filter(cat => cat.id !== 'all');

  return (
    <section className="py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Container Card (Layer 3 Depth) */}
        <div className="rounded-3xl bg-cream-surface border border-[#E3D4C1] shadow-spice-lg p-6 sm:p-10">
          
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-[#DFCBB9]/70">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#8C3A24] mb-1">
                <Sparkles className="w-4 h-4 text-[#E58C36]" />
                <span>ESTATE HARVESTS & CRAFTED BLENDS</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#2C1810]">
                Explore by Collection
              </h2>
            </div>
            <p className="text-sm text-[#55382B] max-w-md mt-2 md:mt-0 font-normal">
              From single-origin whole botanicals from high-altitude plantations to slow-roasted regional masala formulas.
            </p>
          </div>

          {/* Category Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayCategories.map((cat) => {
              const isSelected = activeCategory === cat.id;

              return (
                <div
                  key={cat.id}
                  id={`category-card-${cat.id}`}
                  onClick={() => onSelectCategory(cat.id as ProductCategory)}
                  className={`group cursor-pointer rounded-2xl overflow-hidden bg-[#FAF7F2] border transition-all duration-300 flex flex-col justify-between ${
                    isSelected
                      ? 'border-[#8C3A24] ring-2 ring-[#8C3A24]/30 shadow-spice-md scale-[1.01]'
                      : 'border-[#DFCBB9] hover:border-[#8C3A24] shadow-spice-sm hover:shadow-spice-md'
                  }`}
                >
                  {/* Image Container with Subtle Zoom */}
                  <div className="relative h-48 overflow-hidden bg-[#F5EDE4]">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#2C1810]/75 via-[#2C1810]/15 to-transparent" />
                    
                    {/* Category Pill on Image */}
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#FAF7F2]/90 backdrop-blur-xs text-[#5B2113] border border-[#DFCBB9] shadow-xs">
                        {cat.itemCount} Varieties
                      </span>
                    </div>

                    {/* Hindi Title Bottom Badge */}
                    <div className="absolute bottom-3 left-3">
                      <span className="text-xs font-serif text-[#F5EDE4] font-medium tracking-wide">
                        {cat.hindiName}
                      </span>
                    </div>
                  </div>

                  {/* Card Content Area */}
                  <div className="p-5 flex-1 flex flex-col justify-between bg-[#FAF7F2]">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <h3 className="font-display text-xl font-bold text-[#2C1810] group-hover:text-[#8C3A24] transition-colors">
                          {cat.name}
                        </h3>
                      </div>
                      <p className="text-xs text-[#55382B] leading-relaxed line-clamp-2">
                        {cat.description}
                      </p>
                    </div>

                    {/* Footer Link Action */}
                    <div className="pt-4 mt-4 border-t border-[#EFE4D6] flex items-center justify-between text-xs font-semibold text-[#8C3A24] group-hover:text-[#5B2113]">
                      <span>Browse Collection</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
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
