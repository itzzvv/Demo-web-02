import React from 'react';
import { ShieldCheck, Flame, Sun, Droplets, MapPin, Award, CheckCircle2 } from 'lucide-react';

export const BrandStorySection: React.FC = () => {
  const pillars = [
    {
      icon: MapPin,
      title: 'Direct Single-Origin Sourcing',
      desc: 'We bypass multi-tier broker chains, sourcing directly from 40+ generational estate growers in Kerala, Tamil Nadu, Kashmir, and Rajasthan.'
    },
    {
      icon: Sun,
      title: 'Solar Cured on Cotton Mats',
      desc: 'Our whole botanical rhizomes and pods are sun-dried under natural daylight, never force-baked in high-temperature commercial dehydrators.'
    },
    {
      icon: Flame,
      title: 'Cold-Milling Stone Chakki',
      desc: 'Spices are slow-ground at sub-45°C temperatures so that essential volatile aromatic oils remain intact rather than burning away.'
    },
    {
      icon: ShieldCheck,
      title: 'NABL Certified Purity',
      desc: 'Every single batch undergoes rigorous lab testing for zero adulterants, zero starch fillers, and 100% natural organic purity.'
    }
  ];

  return (
    <section id="brand-story-section" className="py-12 sm:py-16 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Container Card (Layer 3 Depth) */}
        <div className="rounded-3xl bg-cream-surface border border-[#E3D4C1] shadow-spice-lg p-6 sm:p-10 lg:p-12">
          
          {/* Top Header */}
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-[#8C3A24] bg-[#F5EDE4] px-3.5 py-1.5 rounded-full border border-[#DFCBB9] shadow-xs">
              THE ZAIKA HERITAGE PROMISE
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#2C1810]">
              From Our Kitchen to Yours
            </h2>
            <p className="text-sm sm:text-base text-[#55382B] leading-relaxed">
              Indian cooking is an ancient alchemy of aromas. For generations, grandmothers never used factory-blended spice packets with anti-caking chemicals. We brought that pure, stone-ground soul back.
            </p>
          </div>

          {/* 2-Column Story Showcase */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            {/* Left Column: Handcrafted Imagery Grid */}
            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="rounded-2xl overflow-hidden shadow-spice-sm border border-[#DFCBB9] bg-[#F5EDE4] aspect-4/5">
                  <img
                    src="https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80"
                    alt="Traditional stone grinding of Indian spices"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 rounded-xl bg-[#F5EDE4] border border-[#DFCBB9] text-xs space-y-1">
                  <span className="font-bold text-[#8C3A24] block">48°C Cold Milling</span>
                  <p className="text-[#55382B]">Protects volatile cineole, piperine, and curcumin resins.</p>
                </div>
              </div>

              <div className="space-y-4 pt-6">
                <div className="p-4 rounded-xl bg-[#5B2113] text-[#FAF7F2] text-xs space-y-1 border border-[#422412] shadow-xs">
                  <span className="font-bold text-[#E58C36] block">Estate Traceability</span>
                  <p className="text-[#D8C7B8]">Direct QR code on every tin tracking the exact farm origin.</p>
                </div>
                <div className="rounded-2xl overflow-hidden shadow-spice-sm border border-[#DFCBB9] bg-[#F5EDE4] aspect-4/5">
                  <img
                    src="https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=800&q=80"
                    alt="Sun-dried whole peppercorns and cardamoms"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Right Column: 4 Pillars */}
            <div className="lg:col-span-6 space-y-6 text-left">
              <div className="space-y-2">
                <h3 className="font-display text-2xl font-bold text-[#2C1810]">
                  Preserving India's Living Culinary Heritage
                </h3>
                <p className="text-xs sm:text-sm text-[#55382B] leading-relaxed">
                  When spices are machine-ground at high industrial velocities, friction generates temperatures over 90°C, scorching the delicate volatile aromatic oils. By returning to slow stone chakkis and natural solar curing, Zaika spices deliver the fragrance your ancestors knew.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {pillars.map((p, idx) => {
                  const Icon = p.icon;
                  return (
                    <div key={idx} className="p-4 rounded-xl bg-[#FAF7F2] border border-[#DFCBB9] shadow-xs space-y-2 hover:border-[#8C3A24] transition-colors">
                      <div className="w-8 h-8 rounded-lg bg-[#F5EDE4] flex items-center justify-center text-[#8C3A24]">
                        <Icon className="w-4 h-4" />
                      </div>
                      <h4 className="font-bold text-xs text-[#2C1810]">{p.title}</h4>
                      <p className="text-[11px] text-[#6B4F3F] leading-relaxed">{p.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
