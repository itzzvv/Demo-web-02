import React, { useState } from 'react';
import { 
  X, 
  Sparkles, 
  Flame, 
  ArrowRight, 
  RotateCcw, 
  Check, 
  ShoppingBag,
  Utensils,
  Heart
} from 'lucide-react';
import { Product, WeightVariant } from '../types';

interface SpiceQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onAddToCart: (product: Product, variant: WeightVariant, quantity: number) => void;
  onQuickView: (product: Product) => void;
}

export const SpiceQuizModal: React.FC<SpiceQuizModalProps> = ({
  isOpen,
  onClose,
  products,
  onAddToCart,
  onQuickView,
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [dishPreference, setDishPreference] = useState('');
  const [heatPreference, setHeatPreference] = useState<number | null>(null);
  const [flavorGoal, setFlavorGoal] = useState('');

  if (!isOpen) return null;

  const questions = [
    {
      step: 1,
      title: 'What do you love cooking the most at home?',
      subtitle: 'Select the culinary style closest to your kitchen routine',
      options: [
        { id: 'curries', label: 'Rich Mughlai & North Indian Curries (Paneer, Korma, Dal Makhani)', icon: '🥘' },
        { id: 'biryani', label: 'Royal Dum Biryanis & Fragrant Saffron Pulaos', icon: '🍚' },
        { id: 'everyday', label: 'Quick Everyday Sabzi, Homestyle Dal & Tadka Rice', icon: '🥬' },
        { id: 'tandoor', label: 'Spicy Tandoori Tikka, Kebabs & Air-Fryer Roasts', icon: '🍢' },
        { id: 'chaat', label: 'Tangy Street Food, Snacks, Fruit Chaat & Masala Peanuts', icon: '🍋' },
      ]
    },
    {
      step: 2,
      title: 'What is your preferred spice & heat tolerance?',
      subtitle: 'We calibrate our stone-ground blends for balance and aroma',
      options: [
        { id: '1', level: 1, label: 'Gentle & Fragrant (Focus on aroma, sweet cardamoms & saffron)', icon: '🌸' },
        { id: '3', level: 3, label: 'Balanced Indian Warmth (Classic restaurant & homestyle depth)', icon: '🔥' },
        { id: '5', level: 5, label: 'Fiery & Bold (Pungent Andhra Teja chillies & black pepper punch)', icon: '🌶️' },
      ]
    },
    {
      step: 3,
      title: 'What matters most in your spice selection?',
      subtitle: 'Helps us tailor single origins vs master formulations',
      options: [
        { id: 'aroma', label: 'Intense Floral & Sweet Aromatic Bouquet', icon: '✨' },
        { id: 'single_origin', label: 'Single-Origin GI Certification & High Curcumin/Piperine', icon: '🌱' },
        { id: 'convenience', label: 'All-in-One Master Blend (No guesswork needed)', icon: '🥣' },
      ]
    }
  ];

  // Match recommendation logic
  const getRecommendation = (): Product => {
    if (dishPreference === 'biryani') {
      return products.find(p => p.id === 'lucknowi-biryani-potli-masala') || products[0];
    }
    if (dishPreference === 'tandoor') {
      return products.find(p => p.id === 'tandoori-tikka-smoky-marinade') || products[0];
    }
    if (dishPreference === 'chaat') {
      return products.find(p => p.id === 'old-delhi-chatpata-chaat-masala') || products[0];
    }
    if (heatPreference === 5) {
      return products.find(p => p.id === 'guntur-teja-chilli-powder') || products[0];
    }
    if (flavorGoal === 'single_origin') {
      return products.find(p => p.id === 'salem-sun-dried-turmeric') || products[0];
    }
    return products.find(p => p.id === 'royal-shahi-garam-masala') || products[0];
  };

  const handleReset = () => {
    setCurrentStep(1);
    setDishPreference('');
    setHeatPreference(null);
    setFlavorGoal('');
  };

  const recommendedProduct = getRecommendation();

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#24140E]/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 md:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-[#FAF7F2] rounded-2xl shadow-2xl border border-[#DFCBB9] overflow-hidden my-auto max-h-[92vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8DFD3] bg-[#FAF7F2]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#E58C36]" />
            <h2 className="font-display text-xl font-bold text-[#2C1810]">
              Spice Matcher Assistant
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-[#55382B] hover:text-[#2C1810] hover:bg-[#F5EDE4] rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          
          {currentStep <= 3 ? (
            <div className="space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between text-xs text-[#8C6D58]">
                <span>Question {currentStep} of 3</span>
                <span className="font-bold text-[#5B2113]">Step {currentStep}/3</span>
              </div>

              {/* Progress bar */}
              <div className="w-full h-1.5 bg-[#DFCBB9] rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[#8C3A24] rounded-full transition-all duration-300"
                  style={{ width: `${(currentStep / 3) * 100}%` }}
                />
              </div>

              <div>
                <h3 className="font-display text-xl font-bold text-[#2C1810]">
                  {questions[currentStep - 1].title}
                </h3>
                <p className="text-xs text-[#6B4F3F] mt-1">
                  {questions[currentStep - 1].subtitle}
                </p>
              </div>

              {/* Options */}
              <div className="space-y-2.5 pt-2">
                {questions[currentStep - 1].options.map((opt: any) => {
                  const isSelected = 
                    (currentStep === 1 && dishPreference === opt.id) ||
                    (currentStep === 2 && heatPreference === opt.level) ||
                    (currentStep === 3 && flavorGoal === opt.id);

                  return (
                    <button
                      key={opt.id}
                      onClick={() => {
                        if (currentStep === 1) setDishPreference(opt.id);
                        if (currentStep === 2) setHeatPreference(opt.level);
                        if (currentStep === 3) setFlavorGoal(opt.id);
                      }}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center gap-3 text-xs font-semibold ${
                        isSelected
                          ? 'border-[#5B2113] bg-[#F5EDE4] text-[#5B2113] ring-2 ring-[#5B2113]/20 shadow-xs'
                          : 'border-[#DFCBB9] bg-white text-[#55382B] hover:border-[#8C6D58]'
                      }`}
                    >
                      <span className="text-xl shrink-0">{opt.icon}</span>
                      <span className="flex-1">{opt.label}</span>
                      {isSelected && <Check className="w-4 h-4 text-[#8C3A24]" />}
                    </button>
                  );
                })}
              </div>

              {/* Navigation CTA */}
              <div className="pt-4 flex justify-between">
                {currentStep > 1 ? (
                  <button
                    onClick={() => setCurrentStep(currentStep - 1)}
                    className="px-4 py-2 text-xs font-semibold text-[#55382B]"
                  >
                    Back
                  </button>
                ) : <div />}

                <button
                  disabled={
                    (currentStep === 1 && !dishPreference) ||
                    (currentStep === 2 && heatPreference === null) ||
                    (currentStep === 3 && !flavorGoal)
                  }
                  onClick={() => setCurrentStep(currentStep + 1)}
                  className="px-6 py-2.5 bg-[#5B2113] hover:bg-[#43160B] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-xs disabled:opacity-50"
                >
                  <span>{currentStep === 3 ? 'Reveal My Match' : 'Next Question'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            /* Result Screen */
            <div className="space-y-5 text-center animate-in zoom-in-95">
              <div className="w-12 h-12 bg-[#2E6F40]/10 rounded-full flex items-center justify-center mx-auto text-[#2E6F40]">
                <Sparkles className="w-6 h-6" />
              </div>

              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#8C3A24] block mb-1">
                  YOUR CHEF-RECOMMENDED SPICE MATCH
                </span>
                <h3 className="font-display text-2xl font-bold text-[#2C1810]">
                  {recommendedProduct.name}
                </h3>
                <p className="text-xs text-[#6B4F3F] mt-1 max-w-sm mx-auto">
                  {recommendedProduct.tagline}
                </p>
              </div>

              {/* Product Card Preview */}
              <div className="p-4 rounded-2xl bg-[#F5EDE4] border border-[#DFCBB9] flex gap-4 items-center text-left">
                <img
                  src={recommendedProduct.images.main}
                  alt={recommendedProduct.name}
                  className="w-20 h-20 rounded-xl object-cover border border-[#DFCBB9] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] uppercase font-bold text-[#8C6D58]">
                    {recommendedProduct.origin}
                  </span>
                  <h4 className="font-display font-bold text-base text-[#2C1810] truncate">
                    {recommendedProduct.name}
                  </h4>
                  <p className="text-xs text-[#55382B] line-clamp-1 mt-0.5">
                    {recommendedProduct.aromaProfile}
                  </p>
                  <span className="font-bold text-[#2C1810] text-sm mt-1 block">
                    ₹{recommendedProduct.variants[0].price} <span className="text-[10px] font-normal text-[#8C6D58]">({recommendedProduct.variants[0].weight})</span>
                  </span>
                </div>
              </div>

              {/* CTAs */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => {
                    onAddToCart(recommendedProduct, recommendedProduct.variants[0], 1);
                    onClose();
                  }}
                  className="py-3 px-4 bg-[#5B2113] hover:bg-[#43160B] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-spice-sm"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>

                <button
                  onClick={() => {
                    onClose();
                    onQuickView(recommendedProduct);
                  }}
                  className="py-3 px-4 bg-white border border-[#DFCBB9] hover:bg-[#FAF7F2] text-[#55382B] text-xs font-bold rounded-xl"
                >
                  View Recipe & Details
                </button>
              </div>

              <button
                onClick={handleReset}
                className="text-xs text-[#8C6D58] hover:text-[#2C1810] underline flex items-center justify-center gap-1 mx-auto"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Retake Quiz
              </button>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
