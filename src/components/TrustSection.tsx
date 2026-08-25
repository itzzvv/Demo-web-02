import React from 'react';
import { ShieldCheck, Truck, RotateCcw, Award, Leaf, HeartHandshake } from 'lucide-react';

interface TrustSectionProps {
  freeDeliveryThreshold?: number;
}

export const TrustSection: React.FC<TrustSectionProps> = ({
  freeDeliveryThreshold = 499
}) => {
  const trustFeatures = [
    {
      icon: Leaf,
      title: '100% Single-Origin Pure',
      desc: 'No artificial coloring, no sawdust fillers, no MSG. Pure unadulterated botanicals only.'
    },
    {
      icon: Award,
      title: 'Stone-Ground Under 45°C',
      desc: 'Slow traditional chakki milling preserves volatile cineole, piperine, and curcumin aromatics.'
    },
    {
      icon: Truck,
      title: 'Free Express Shipping',
      desc: `Complimentary priority delivery across India on all pantry orders above ₹${freeDeliveryThreshold}.`
    },
    {
      icon: HeartHandshake,
      title: 'Direct Farmer Prosperity',
      desc: 'Fair-trade compensation directly to generational cultivators in Wayanad, Salem & Kashmir.'
    }
  ];

  return (
    <section className="py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-cream-surface border border-[#E3D4C1] shadow-spice-lg p-6 sm:p-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {trustFeatures.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="flex items-start gap-3.5 p-4 rounded-xl bg-[#FAF7F2] border border-[#DFCBB9] shadow-spice-sm hover:border-[#8C3A24] transition-colors">
                  <div className="w-10 h-10 rounded-lg bg-[#EFE4D6] flex items-center justify-center text-[#8C3A24] shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-sm text-[#2C1810]">
                      {item.title}
                    </h4>
                    <p className="text-xs text-[#6B4F3F] mt-0.5 leading-relaxed">
                      {item.desc}
                    </p>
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
