import React from 'react';
import { AlertCircle, Clock, Sparkles, Wrench, Calendar } from 'lucide-react';
import { PublicStoreSettings, getStoreClosureNotice } from '../lib/storeSettings';

interface StoreClosureBannerProps {
  storeSettings?: PublicStoreSettings;
}

export const StoreClosureBanner: React.FC<StoreClosureBannerProps> = ({ storeSettings }) => {
  if (!storeSettings || storeSettings.is_store_open) {
    return null;
  }

  const { badge, headline, message, reopeningText, mode } = getStoreClosureNotice(storeSettings);

  const getModeIcon = () => {
    switch (mode) {
      case 'holiday':
        return <Sparkles className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />;
      case 'maintenance':
        return <Wrench className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />;
      case 'temporary':
      case 'closed':
      default:
        return <Clock className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />;
    }
  };

  return (
    <div 
      role="region" 
      aria-label="Store Operational Status Notice"
      className="bg-[#5B2113] border-b border-[#8C3A24] text-[#FAF7F2] relative shadow-sm"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-[#42160C] border border-[#7A2E1C] shrink-0">
              {getModeIcon()}
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-400/20 text-amber-300 border border-amber-400/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                  {badge}
                </span>
                <span className="text-xs sm:text-sm font-serif font-bold text-white">
                  {headline}
                </span>
              </div>
              <p className="text-xs text-[#E3D4C1] leading-relaxed max-w-3xl">
                {message}
              </p>
            </div>
          </div>

          {reopeningText && (
            <div className="w-full sm:w-auto shrink-0 mt-1 sm:mt-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#7A2E1C]">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#42160C] border border-[#7A2E1C] text-xs text-amber-200">
                <Calendar className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-1.5">
                  <span className="text-[10px] uppercase font-semibold text-[#B9987E]">Expected Reopening:</span>
                  <span className="font-semibold text-white">{reopeningText}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
