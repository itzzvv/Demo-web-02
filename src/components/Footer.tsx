import React, { useState } from 'react';
import { 
  Send, 
  Check, 
  ShieldCheck, 
  MapPin, 
  Phone, 
  Mail, 
  Instagram, 
  Facebook, 
  Twitter, 
  Youtube,
  Award,
  Sparkles,
  MessageCircle,
  FileText
} from 'lucide-react';
import { ProductCategory } from '../types';
import { PublicStoreSettings } from '../lib/storeSettings';
import { AdminPreviewButton } from './demo/AdminPreviewButton';

interface FooterProps {
  onSelectCategory: (cat: ProductCategory) => void;
  onOpenStory: () => void;
  onOpenQuiz: () => void;
  onOpenAdmin?: () => void;
  onOpenDemoPreview?: () => void;
  storeSettings?: PublicStoreSettings;
}

export const Footer: React.FC<FooterProps> = ({
  onSelectCategory,
  onOpenStory,
  onOpenQuiz,
  onOpenAdmin,
  onOpenDemoPreview,
  storeSettings,
}) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const storeName = storeSettings?.store_name || 'Zaika Heritage';
  const logoUrl = storeSettings?.logo_url;
  const contactEmail = storeSettings?.contact_email || 'namaste@zaikaheritage.com';
  const contactPhone = storeSettings?.contact_phone || '+91 (011) 2389-4400 (Mon-Sat)';
  const whatsappNumber = storeSettings?.whatsapp_number;
  const legalBusinessName = storeSettings?.legal_business_name;
  const gstin = storeSettings?.gstin;
  const fssaiLicenseNumber = storeSettings?.fssai_license_number;
  const socialLinks = storeSettings?.social_links;

  const hasSocialLinks = Boolean(
    socialLinks?.instagram?.trim() ||
    socialLinks?.facebook?.trim() ||
    socialLinks?.youtube?.trim() ||
    socialLinks?.twitter?.trim()
  );

  // Format business address nicely
  const addr = storeSettings?.business_address;
  const formattedAddress = addr
    ? [
        addr.street,
        addr.city,
        addr.state ? (addr.pincode ? `${addr.state} - ${addr.pincode}` : addr.state) : addr.pincode
      ].filter(Boolean).join(', ')
    : 'Spice Mills, Civil Lines, Delhi - 110054';

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-[#24140E] text-[#E8DFD3] pt-16 pb-12 border-t border-[#422412]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Top Newsletter & Brand Banner */}
        <div className="p-6 sm:p-8 rounded-2xl bg-[#2C1810] border border-[#5B331A] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-2 text-left">
            <span className="text-xs font-bold uppercase tracking-widest text-[#E58C36] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              <span>THE HERITAGE SPICE CLUB</span>
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Get ₹100 Off Your First Harvest Order
            </h3>
            <p className="text-xs text-[#D8C7B8] max-w-md leading-relaxed">
              Subscribe to receive secret regional recipes, seasonal single-origin harvest drops, and exclusive festival gift offers.
            </p>
          </div>

          <div className="lg:col-span-6">
            {subscribed ? (
              <div className="p-3.5 bg-[#2E6F40]/20 border border-[#2E6F40] rounded-xl text-xs text-green-300 flex items-center gap-2">
                <Check className="w-4 h-4" />
                <span>Welcome to Zaika! Use coupon code <strong>ZAIKA100</strong> at checkout for ₹100 off.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  required
                  placeholder="Enter your email address..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 px-4 py-3 bg-[#1A0D08] border border-[#5B331A] text-xs text-white rounded-xl focus:outline-none focus:border-[#E58C36]"
                />
                <button
                  type="submit"
                  className="px-6 py-3 bg-[#E58C36] hover:bg-[#D47E28] text-[#2C1810] font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors shrink-0"
                >
                  <span>Join Club</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* 4-Column Navigation Links */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 text-left text-xs">
          
          {/* Col 1: Brand & Contact */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt={storeName}
                  className="w-8 h-8 rounded-full object-cover border border-[#8C3A24]"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-[#5B2113] text-[#FAF7F2] flex items-center justify-center font-display font-bold text-lg border border-[#8C3A24]">
                  ज़
                </div>
              )}
              <span className="font-display text-xl font-bold tracking-tight text-white">
                {storeName.toLowerCase().trim() === 'zaika heritage' ? (
                  <>ZAIKA <span className="font-normal italic text-[#E58C36]">Heritage</span></>
                ) : (
                  storeName
                )}
              </span>
            </div>
            <p className="text-[#B9987E] leading-relaxed text-[11px]">
              Artisanal Indian masalas, stone-ground powders, and single-origin whole spices crafted for connoisseur kitchens.
            </p>
            <div className="space-y-2 text-[#D8C7B8] text-[11px]">
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#E58C36] shrink-0" /> <span>{formattedAddress}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#E58C36] shrink-0" /> <span>{contactEmail}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#E58C36] shrink-0" /> <span>{contactPhone}</span>
              </p>
              {whatsappNumber && (
                <a
                  href={`https://wa.me/${whatsappNumber.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-[#25D366] hover:underline transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#25D366] shrink-0" />
                  <span>WhatsApp: {whatsappNumber}</span>
                </a>
              )}
            </div>

            {/* Social Media Links */}
            {hasSocialLinks && (
              <div className="pt-2 space-y-1.5">
                <span className="text-[10px] uppercase font-bold tracking-wider text-[#A68875] block">
                  Connect With Us
                </span>
                <div className="flex items-center gap-2 flex-wrap">
                  {socialLinks?.instagram && (
                    <a
                      href={socialLinks.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-lg bg-[#2C1810] border border-[#5B331A] hover:border-[#E58C36] hover:text-white text-[#B9987E] transition-colors"
                      aria-label="Instagram Profile"
                    >
                      <Instagram className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {socialLinks?.facebook && (
                    <a
                      href={socialLinks.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-lg bg-[#2C1810] border border-[#5B331A] hover:border-[#E58C36] hover:text-white text-[#B9987E] transition-colors"
                      aria-label="Facebook Page"
                    >
                      <Facebook className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {socialLinks?.youtube && (
                    <a
                      href={socialLinks.youtube}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-lg bg-[#2C1810] border border-[#5B331A] hover:border-[#E58C36] hover:text-white text-[#B9987E] transition-colors"
                      aria-label="YouTube Channel"
                    >
                      <Youtube className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {socialLinks?.twitter && (
                    <a
                      href={socialLinks.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-lg bg-[#2C1810] border border-[#5B331A] hover:border-[#E58C36] hover:text-white text-[#B9987E] transition-colors"
                      aria-label="X Twitter Profile"
                    >
                      <Twitter className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Col 2: Shop Collections */}
          <div className="space-y-3">
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Shop Harvests
            </h4>
            <ul className="space-y-2 text-[#B9987E]">
              <li>
                <button onClick={() => onSelectCategory('masalas')} className="hover:text-white transition-colors">
                  Artisanal Masalas
                </button>
              </li>
              <li>
                <button onClick={() => onSelectCategory('whole-spices')} className="hover:text-white transition-colors">
                  Single-Origin Whole Spices
                </button>
              </li>
              <li>
                <button onClick={() => onSelectCategory('ground-spices')} className="hover:text-white transition-colors">
                  Stone-Ground Pure Powders
                </button>
              </li>
              <li>
                <button onClick={() => onSelectCategory('regional-blends')} className="hover:text-white transition-colors">
                  Regional Secret Blends
                </button>
              </li>
              <li>
                <button onClick={() => onSelectCategory('combos')} className="hover:text-white transition-colors">
                  Daily Kitchen Combos (Save 20%)
                </button>
              </li>
              <li>
                <button onClick={() => onSelectCategory('gift-boxes')} className="hover:text-white transition-colors">
                  Brass Keepsake Gift Chests
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Customer Care */}
          <div className="space-y-3">
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Customer Sanctuary
            </h4>
            <ul className="space-y-2 text-[#B9987E]">
              <li>
                <button onClick={onOpenQuiz} className="hover:text-white transition-colors flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-[#E58C36]" />
                  <span>Spice Matcher Quiz</span>
                </button>
              </li>
              <li>
                <a href="#brand-story-section" onClick={onOpenStory} className="hover:text-white transition-colors">
                  Our Sourcing & Stone Chakki
                </a>
              </li>
              <li>
                <span className="hover:text-white cursor-pointer transition-colors" onClick={() => alert('Orders are packed in nitrogen-flushed tins and dispatched via BlueDart/Delhivery within 24 hours.')}>
                  Shipping & Pan-India Delivery
                </span>
              </li>
              <li>
                <span className="hover:text-white cursor-pointer transition-colors" onClick={() => alert('100% Satisfaction: If our spice aroma doesn’t enchant your dish, we refund immediately.')}>
                  7-Day Freshness Guarantee
                </span>
              </li>
              <li>
                <span className="hover:text-white cursor-pointer transition-colors" onClick={() => alert('For wholesale, hotel, and corporate gifting bulk inquiries: bulk@zaikaheritage.com')}>
                  Corporate & Wedding Gifting
                </span>
              </li>
            </ul>
          </div>

          {/* Col 4: Certifications & Quality */}
          <div className="space-y-3">
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Purity Credentials
            </h4>
            <div className="space-y-2.5 text-[#B9987E]">
              <div className="p-3 rounded-xl bg-[#2C1810] border border-[#5B331A] space-y-1">
                <div className="flex items-center gap-1.5 text-white font-semibold">
                  <Award className="w-4 h-4 text-[#E58C36]" />
                  <span>{fssaiLicenseNumber ? `FSSAI Lic. #${fssaiLicenseNumber}` : 'FSSAI Certified Standards'}</span>
                </div>
                <p className="text-[10px] text-[#A68875]">Government of India Food Safety Compliance</p>
              </div>

              {gstin && (
                <div className="p-3 rounded-xl bg-[#2C1810] border border-[#5B331A] space-y-1">
                  <div className="flex items-center gap-1.5 text-white font-semibold">
                    <FileText className="w-4 h-4 text-[#E58C36]" />
                    <span>GST Registered Entity</span>
                  </div>
                  <p className="text-[10px] text-[#A68875] font-mono">GSTIN: {gstin}</p>
                </div>
              )}

              <div className="p-3 rounded-xl bg-[#2C1810] border border-[#5B331A] space-y-1">
                <div className="flex items-center gap-1.5 text-white font-semibold">
                  <ShieldCheck className="w-4 h-4 text-[#2E6F40]" /> Spices Board of India Registered
                </div>
                <p className="text-[10px] text-[#A68875]">GI-Tagged Export Grade Standards</p>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Copyright & Disclaimer */}
        <div className="pt-8 border-t border-[#422412] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8C6D58]">
          <p>© {new Date().getFullYear()} {legalBusinessName || (storeName.toLowerCase().includes('zaika') ? `${storeName} Spices Pvt. Ltd.` : storeName)}. All rights reserved.</p>
          <div className="flex items-center gap-4 text-[11px]">
            <span className="hover:text-white cursor-pointer">Privacy Policy</span>
            <span>•</span>
            <span className="hover:text-white cursor-pointer">Terms of Service</span>
            <span>•</span>
            <span className="hover:text-white cursor-pointer">Lab Test Certificates</span>
            {onOpenAdmin && (
              <>
                <span>•</span>
                <button
                  onClick={onOpenAdmin}
                  className="hover:text-[#E58C36] font-semibold cursor-pointer transition-colors text-[#A88B77]"
                >
                  Admin Portal
                </button>
              </>
            )}
            {onOpenDemoPreview && (
              <>
                <span>•</span>
                <AdminPreviewButton onClick={onOpenDemoPreview} />
              </>
            )}
          </div>
        </div>

      </div>
    </footer>
  );
};
