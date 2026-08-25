import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Package, 
  Layers, 
  Image as ImageIcon, 
  Flame, 
  Sparkles, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  AlertCircle, 
  Loader2,
  Info,
  DollarSign,
  Heart,
  HelpCircle,
  ChefHat,
  Tag,
  MapPin,
  Calendar,
  ShieldCheck,
  Award,
  ChevronRight,
  Eye,
  Sliders,
  Utensils
} from 'lucide-react';
import { 
  AdminProductRow, 
  AdminCategoryRow,
  createAdminProduct, 
  updateAdminProduct,
  fetchAdminProductById
} from '../../lib/adminCatalog';
import { useAdminReadOnly } from './AdminReadOnlyContext';

interface AdminProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
  product: AdminProductRow | null; // If null => Add mode; else Edit mode
  categories: AdminCategoryRow[];
}

type SectionKey = 'basic' | 'origin' | 'images' | 'content' | 'settings' | 'variants';

interface VariantFormItem {
  id?: string;
  weight: string;
  price: number | '';
  mrp: number | '';
  unit: string;
  sku: string;
  is_active: boolean;
  initial_stock?: number | '';
  low_stock_threshold?: number | '';
  has_inventory_record?: boolean;
}

interface CookingTipItem {
  stepTitle: string;
  instruction: string;
}

interface FaqItem {
  question: string;
  answer: string;
}

interface CustomNutritionField {
  id: string;
  key: string;
  value: string;
}

interface NutritionFormState {
  servingSize: string;
  calories: string;
  totalFat: string;
  saturatedFat: string;
  sodium: string;
  totalCarbohydrates: string;
  dietaryFiber: string;
  protein: string;
  curcuminContent: string;
  essentialOils: string;
}

export const AdminProductModal: React.FC<AdminProductModalProps> = ({
  isOpen,
  onClose,
  onSaved,
  product,
  categories,
}) => {
  const { isReadOnlyPreview, notifyReadOnlyAction } = useAdminReadOnly();
  const isEditing = Boolean(product);
  const [activeSection, setActiveSection] = useState<SectionKey>('basic');

  // Section A: Basic Info
  const [id, setId] = useState('');
  const [name, setName] = useState('');
  const [hindiName, setHindiName] = useState('');
  const [tagline, setTagline] = useState('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [description, setDescription] = useState('');

  // Section B: Origin & Product Details
  const [originRegion, setOriginRegion] = useState('');
  const [harvestSeason, setHarvestSeason] = useState('');
  const [aromaProfile, setAromaProfile] = useState('');
  const [spiceLevel, setSpiceLevel] = useState<number>(1);
  const [badge, setBadge] = useState('');
  const [detailedStory, setDetailedStory] = useState('');

  // Section C: Images
  const [imageMain, setImageMain] = useState('');
  const [imagePackaging, setImagePackaging] = useState('');
  const [imageRawSpice, setImageRawSpice] = useState('');
  const [imageCulinary, setImageCulinary] = useState('');

  // Section D: Product Content & Nutrition
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [ingredientInput, setIngredientInput] = useState('');
  const [bestFor, setBestFor] = useState<string[]>([]);
  const [bestForInput, setBestForInput] = useState('');
  const [storageInstructions, setStorageInstructions] = useState('');
  const [shelfLife, setShelfLife] = useState('12 Months');
  const [nutrition, setNutrition] = useState<NutritionFormState>({
    servingSize: '10g (approx. 1 tbsp)',
    calories: '35',
    totalFat: '1.2g',
    saturatedFat: '0.2g',
    sodium: '15mg',
    totalCarbohydrates: '5.4g',
    dietaryFiber: '2.8g',
    protein: '1.4g',
    curcuminContent: '',
    essentialOils: '3.5% Volatile Oils',
  });
  const [customNutritionFields, setCustomNutritionFields] = useState<CustomNutritionField[]>([]);
  const [cookingTips, setCookingTips] = useState<CookingTipItem[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);

  // Section E: Storefront Settings
  const [isBestseller, setIsBestseller] = useState(false);
  const [isFeatured, setIsFeatured] = useState(true);
  const [isActive, setIsActive] = useState(true);

  // Section F: Product Variants
  const [variants, setVariants] = useState<VariantFormItem[]>([]);

  // State Feedback
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const formContainerRef = useRef<HTMLFormElement>(null);
  const errorBannerRef = useRef<HTMLDivElement>(null);

  const triggerError = (msg: string) => {
    setValidationError(msg);
    setTimeout(() => {
      if (errorBannerRef.current) {
        errorBannerRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (formContainerRef.current) {
        formContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 40);
  };

  // Populate state on open / product change
  useEffect(() => {
    if (product) {
      setId(product.id || '');
      setName(product.name || '');
      setHindiName(product.hindi_name || '');
      setTagline(product.tagline || '');
      setCategoryId(product.category_id || (categories[0]?.id || ''));
      setDescription(product.description || '');

      setOriginRegion(product.origin_region || '');
      setHarvestSeason(product.harvest_season || '');
      setAromaProfile(product.aroma_profile || '');
      setSpiceLevel(product.spice_level || 1);
      setBadge(product.badge || '');
      setDetailedStory(product.detailed_story || '');

      setImageMain(product.images?.main || '');
      setImagePackaging(product.images?.packaging || '');
      setImageRawSpice(product.images?.rawSpice || '');
      setImageCulinary(product.images?.culinary || '');

      setIngredients(product.ingredients || []);
      setBestFor(product.best_for || []);
      setStorageInstructions(product.storage_instructions || '');
      setShelfLife(product.shelf_life || '12 Months');

      const rawNut = product.nutrition || {};
      setNutrition({
        servingSize: rawNut.servingSize || '',
        calories: rawNut.calories !== undefined ? String(rawNut.calories) : '',
        totalFat: rawNut.totalFat || '',
        saturatedFat: rawNut.saturatedFat || '',
        sodium: rawNut.sodium || '',
        totalCarbohydrates: rawNut.totalCarbohydrates || '',
        dietaryFiber: rawNut.dietaryFiber || '',
        protein: rawNut.protein || '',
        curcuminContent: rawNut.curcuminContent || '',
        essentialOils: rawNut.essentialOils || '',
      });

      const standardKeys = new Set([
        'servingsize',
        'calories',
        'totalfat',
        'saturatedfat',
        'sodium',
        'totalcarbohydrates',
        'dietaryfiber',
        'protein',
        'curcumincontent',
        'essentialoils',
      ]);

      const customFields: CustomNutritionField[] = [];
      if (rawNut && typeof rawNut === 'object') {
        Object.entries(rawNut).forEach(([k, v]) => {
          const norm = k.toLowerCase().replace(/[\s_-]/g, '');
          if (!standardKeys.has(norm) && v !== null && v !== undefined && String(v).trim() !== '') {
            customFields.push({
              id: Math.random().toString(36).substring(2, 9),
              key: k,
              value: String(v),
            });
          }
        });
      }
      setCustomNutritionFields(customFields);

      setCookingTips(product.cooking_tips || []);
      setFaqs(product.faqs || []);

      setIsBestseller(product.is_bestseller ?? false);
      setIsFeatured(product.is_featured ?? true);
      setIsActive(product.is_active ?? true);

      const dbVariants = (product.product_variants || []).map((v) => ({
        id: v.id,
        weight: v.weight,
        price: Number(v.price),
        mrp: Number(v.mrp),
        unit: v.unit || 'pack',
        sku: v.sku || '',
        is_active: v.is_active ?? true,
        has_inventory_record: (v as any).has_inventory_record ?? false,
        initial_stock: typeof (v as any).initial_stock === 'number' ? (v as any).initial_stock : '',
        low_stock_threshold: typeof (v as any).low_stock_threshold === 'number' ? (v as any).low_stock_threshold : 10,
      }));

      setVariants(
        dbVariants.length > 0
          ? dbVariants
          : [{ weight: '100g Pouch', price: 199, mrp: 249, unit: 'pouch', sku: '', is_active: true, initial_stock: 20, low_stock_threshold: 10 }]
      );

      // Asynchronously fetch fresh variant inventory records
      if (product.id) {
        fetchAdminProductById(product.id).then((res) => {
          if (res.data && res.data.product_variants) {
            const freshVariants = res.data.product_variants.map((v) => ({
              id: v.id,
              weight: v.weight,
              price: Number(v.price),
              mrp: Number(v.mrp),
              unit: v.unit || 'pack',
              sku: v.sku || '',
              is_active: v.is_active ?? true,
              has_inventory_record: (v as any).has_inventory_record ?? false,
              initial_stock: typeof (v as any).initial_stock === 'number' ? (v as any).initial_stock : '',
              low_stock_threshold: typeof (v as any).low_stock_threshold === 'number' ? (v as any).low_stock_threshold : 10,
            }));
            setVariants(freshVariants);
          }
        });
      }
    } else {
      // Defaults for brand new product
      setId('');
      setName('');
      setHindiName('');
      setTagline('');
      setCategoryId(categories[0]?.id || '');
      setDescription('');

      setOriginRegion('Wayanad, Kerala');
      setHarvestSeason('Winter 2025 Reserve');
      setAromaProfile('Warm, woody, rich volatile aromatics');
      setSpiceLevel(1);
      setBadge('Single Origin');
      setDetailedStory('');

      setImageMain('https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80');
      setImagePackaging('https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=1000&q=80');
      setImageRawSpice('https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=1000&q=80');
      setImageCulinary('https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1000&q=80');

      setIngredients(['Pure Whole Spices']);
      setBestFor(['Biryani', 'Curries', 'Gravies']);
      setStorageInstructions('Store in an airtight jar in a cool, dark and dry place away from direct heat.');
      setShelfLife('12 Months');

      setNutrition({
        servingSize: '10g (approx. 1 tbsp)',
        calories: '35',
        totalFat: '1.2g',
        saturatedFat: '0.2g',
        sodium: '15mg',
        totalCarbohydrates: '5.4g',
        dietaryFiber: '2.8g',
        protein: '1.4g',
        curcuminContent: '',
        essentialOils: '3.5% Volatile Oils',
      });

      setCookingTips([
        { stepTitle: 'Aroma Retention', instruction: 'Add in the final 3-5 minutes of simmering or into the warm ghee tadka to unlock full essential oils.' }
      ]);
      setFaqs([
        { question: 'Is this spice blend 100% natural?', answer: 'Yes, 100% pure whole spice botanicals cold stone-ground with zero added starch, fillers, preservatives, or artificial colors.' }
      ]);

      setIsBestseller(false);
      setIsFeatured(true);
      setIsActive(true);

      setVariants([
        { weight: '100g Pouch', price: 199, mrp: 249, unit: 'pouch', sku: '', is_active: true, initial_stock: 20, low_stock_threshold: 10 },
        { weight: '250g Tin Jar', price: 449, mrp: 549, unit: 'tin', sku: '', is_active: true, initial_stock: 20, low_stock_threshold: 10 }
      ]);
    }

    setActiveSection('basic');
    setValidationError(null);
  }, [product, isOpen, categories]);

  if (!isOpen) return null;

  // Auto-slug helper
  const handleNameChange = (val: string) => {
    setName(val);
    if (!isEditing && (!id || id === name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''))) {
      const generatedSlug = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      setId(generatedSlug);
    }
  };

  // Tag Helpers
  const handleAddIngredient = () => {
    const val = ingredientInput.trim();
    if (val && !ingredients.includes(val)) {
      setIngredients((prev) => [...prev, val]);
      setIngredientInput('');
    }
  };

  const handleRemoveIngredient = (index: number) => {
    setIngredients((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddBestFor = () => {
    const val = bestForInput.trim();
    if (val && !bestFor.includes(val)) {
      setBestFor((prev) => [...prev, val]);
      setBestForInput('');
    }
  };

  const handleRemoveBestFor = (index: number) => {
    setBestFor((prev) => prev.filter((_, i) => i !== index));
  };

  // Variant Helpers
  const handleAddVariant = () => {
    const defaultWeight = variants.length === 0 ? '100g Pouch' : variants.length === 1 ? '250g Tin Jar' : '500g Value Pack';
    setVariants((prev) => [
      ...prev,
      { weight: defaultWeight, price: 299, mrp: 349, unit: 'pack', sku: '', is_active: true, initial_stock: 20, low_stock_threshold: 10 }
    ]);
  };

  const handleRemoveVariant = (index: number) => {
    if (variants.length <= 1) {
      setValidationError('At least one packaging variant is required.');
      return;
    }
    setVariants((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateVariant = (index: number, field: keyof VariantFormItem, val: any) => {
    setVariants((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: val } : item))
    );
  };

  // Cooking Tips & FAQs
  const handleAddCookingTip = () => {
    setCookingTips((prev) => [...prev, { stepTitle: '', instruction: '' }]);
  };

  const handleRemoveCookingTip = (index: number) => {
    setCookingTips((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddFaq = () => {
    setFaqs((prev) => [...prev, { question: '', answer: '' }]);
  };

  const handleRemoveFaq = (index: number) => {
    setFaqs((prev) => prev.filter((_, i) => i !== index));
  };

  // Submission & Validation
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnlyPreview) {
      notifyReadOnlyAction('Saving or creating products');
      return;
    }
    setValidationError(null);

    // Section A Validations
    if (!name.trim()) {
      setActiveSection('basic');
      triggerError('Product Title (English) is required.');
      return;
    }

    const cleanSlug = id.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-');
    if (!cleanSlug) {
      setActiveSection('basic');
      triggerError('Product Slug / Unique ID is required (letters, numbers, hyphens only).');
      return;
    }

    if (!description.trim()) {
      setActiveSection('basic');
      triggerError('Product Overview Description is required.');
      return;
    }

    // Section B Validations
    if (!originRegion.trim()) {
      setActiveSection('origin');
      triggerError('Origin Region (e.g. Wayanad, Kerala) is required.');
      return;
    }

    if (!harvestSeason.trim()) {
      setActiveSection('origin');
      triggerError('Harvest Season & Batch is required.');
      return;
    }

    // Section C Validations
    if (!imageMain.trim()) {
      setActiveSection('images');
      triggerError('Main Product Image URL is required.');
      return;
    }

    // Section F Validations
    if (variants.length === 0) {
      setActiveSection('variants');
      triggerError('At least one packaging variant is required.');
      return;
    }

    const weightSet = new Set<string>();
    for (let i = 0; i < variants.length; i++) {
      const v = variants[i];
      const trimWeight = v.weight.trim();

      if (!trimWeight) {
        setActiveSection('variants');
        triggerError(`Variant #${i + 1} must have a valid packaging weight label (e.g. "100g Pouch").`);
        return;
      }

      if (weightSet.has(trimWeight.toLowerCase())) {
        setActiveSection('variants');
        triggerError(`Duplicate packaging weight "${trimWeight}" detected. Each packaging variant must have a unique weight.`);
        return;
      }
      weightSet.add(trimWeight.toLowerCase());

      const numPrice = Number(v.price);
      const numMrp = Number(v.mrp);

      if (isNaN(numPrice) || numPrice < 0) {
        setActiveSection('variants');
        triggerError(`Variant "${trimWeight}" price must be a valid number of 0 or higher.`);
        return;
      }

      if (isNaN(numMrp) || numMrp < numPrice) {
        setActiveSection('variants');
        triggerError(`Variant "${trimWeight}" MRP (₹${numMrp}) cannot be less than its selling price (₹${numPrice}).`);
        return;
      }
    }

    // Prepare Payload
    const structuredNutrition: Record<string, any> = {};
    if (nutrition.servingSize.trim()) structuredNutrition.servingSize = nutrition.servingSize.trim();
    if (nutrition.calories.trim()) {
      const numCal = Number(nutrition.calories);
      structuredNutrition.calories = isNaN(numCal) ? nutrition.calories.trim() : numCal;
    }
    if (nutrition.totalFat.trim()) structuredNutrition.totalFat = nutrition.totalFat.trim();
    if (nutrition.saturatedFat.trim()) structuredNutrition.saturatedFat = nutrition.saturatedFat.trim();
    if (nutrition.sodium.trim()) structuredNutrition.sodium = nutrition.sodium.trim();
    if (nutrition.totalCarbohydrates.trim()) structuredNutrition.totalCarbohydrates = nutrition.totalCarbohydrates.trim();
    if (nutrition.dietaryFiber.trim()) structuredNutrition.dietaryFiber = nutrition.dietaryFiber.trim();
    if (nutrition.protein.trim()) structuredNutrition.protein = nutrition.protein.trim();
    if (nutrition.curcuminContent.trim()) structuredNutrition.curcuminContent = nutrition.curcuminContent.trim();
    if (nutrition.essentialOils.trim()) structuredNutrition.essentialOils = nutrition.essentialOils.trim();

    customNutritionFields.forEach((field) => {
      const trimmedKey = field.key.trim();
      const trimmedVal = field.value.trim();
      if (trimmedKey && trimmedVal) {
        structuredNutrition[trimmedKey] = trimmedVal;
      }
    });

    const productPayload = {
      name: name.trim(),
      hindi_name: hindiName.trim() || null,
      tagline: tagline.trim() || null,
      category_id: categoryId || null,
      description: description.trim(),
      detailed_story: detailedStory.trim() || null,
      origin_region: originRegion.trim(),
      harvest_season: harvestSeason.trim(),
      aroma_profile: aromaProfile.trim() || null,
      spice_level: Number(spiceLevel) || 1,
      badge: badge.trim() || null,
      is_bestseller: isBestseller,
      is_featured: isFeatured,
      is_active: isActive,
      storage_instructions: storageInstructions.trim() || null,
      shelf_life: shelfLife.trim() || '12 Months',
      images: {
        main: imageMain.trim(),
        packaging: imagePackaging.trim() || imageMain.trim(),
        rawSpice: imageRawSpice.trim() || imageMain.trim(),
        culinary: imageCulinary.trim() || imageMain.trim(),
      },
      nutrition: structuredNutrition,
      ingredients: ingredients.length > 0 ? ingredients : ['Pure Whole Spices'],
      best_for: bestFor.length > 0 ? bestFor : [],
      cooking_tips: cookingTips.filter((t) => t.stepTitle.trim() && t.instruction.trim()),
      faqs: faqs.filter((f) => f.question.trim() && f.answer.trim()),
    };

    const variantsPayload = variants.map((v) => ({
      id: v.id,
      weight: v.weight.trim(),
      price: Number(v.price),
      mrp: Number(v.mrp),
      unit: v.unit.trim() || 'pack',
      sku: v.sku.trim() || null,
      is_active: v.is_active,
      initial_stock: typeof v.initial_stock === 'number' ? v.initial_stock : (v.initial_stock === '' ? 0 : Number(v.initial_stock) || 0),
      low_stock_threshold: typeof v.low_stock_threshold === 'number' ? v.low_stock_threshold : (v.low_stock_threshold === '' ? 10 : Number(v.low_stock_threshold) || 10),
    }));

    setIsSubmitting(true);
    try {
      if (isEditing && product) {
        const res = await updateAdminProduct(product.id, productPayload, variantsPayload);
        if (res.error) throw new Error(res.error);
        if (!res.data) throw new Error('Database returned empty response after update.');
      } else {
        const res = await createAdminProduct(
          {
            id: cleanSlug,
            ...productPayload,
          },
          variantsPayload
        );
        if (res.error) throw new Error(res.error);
        if (!res.data) throw new Error('Database returned empty response after creation.');
      }

      onSaved();
      window.dispatchEvent(new CustomEvent('catalog_updated'));
      onClose();
    } catch (err: any) {
      triggerError(err.message || 'Failed to save product. Please check the inputs.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const sections: Array<{ id: SectionKey; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'basic', label: 'A. Basic Information', icon: Info },
    { id: 'origin', label: 'B. Origin & Terroir', icon: MapPin },
    { id: 'images', label: 'C. Images & Gallery', icon: ImageIcon },
    { id: 'content', label: 'D. Content & Nutrition', icon: ChefHat },
    { id: 'settings', label: 'E. Storefront Settings', icon: Sliders },
    { id: 'variants', label: `F. Packaging & Pricing (${variants.length})`, icon: DollarSign },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div 
        className="bg-white border border-slate-200 rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden my-4 flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 font-serif">
                {isEditing ? `Edit Product: ${product?.name}` : 'Add New Spice Catalog Item'}
              </h2>
              <p className="text-xs text-slate-500">
                {isEditing ? `ID: ${product?.id}` : 'Create a single-origin whole spice or heritage cold-ground blend'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Section Navigation Tabs */}
        <div className="px-4 sm:px-6 pt-3 bg-slate-50 border-b border-slate-200 flex gap-1.5 overflow-x-auto shrink-0 scrollbar-none">
          {sections.map((sec) => {
            const Icon = sec.icon;
            const isActiveTab = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveSection(sec.id)}
                className={`px-3.5 py-2 rounded-t-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  isActiveTab
                    ? 'bg-white text-amber-700 border-t-2 border-amber-500 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{sec.label}</span>
              </button>
            );
          })}
        </div>

        {/* Form Body */}
        <form ref={formContainerRef} onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6 bg-white">
          {/* Error Banner - High Visibility across all sections */}
          {validationError && (
            <div 
              ref={errorBannerRef}
              className="sticky top-0 z-20 p-4 bg-rose-50 border-2 border-rose-300 rounded-xl text-xs text-rose-800 shadow-lg backdrop-blur-md flex items-start justify-between gap-3 animate-in fade-in slide-in-from-top-2 duration-200"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-rose-900 text-xs tracking-wide uppercase mb-1">
                    Action Required / Save Failed
                  </h4>
                  <p className="text-rose-700 leading-relaxed break-words font-medium">
                    {validationError}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setValidationError(null)}
                className="p-1 rounded-md text-rose-500 hover:text-rose-800 hover:bg-rose-100 transition-colors shrink-0 cursor-pointer"
                title="Dismiss message"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* ========================================================================= */}
          {/* SECTION A: BASIC INFORMATION */}
          {/* ========================================================================= */}
          {activeSection === 'basic' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Product Title (English) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="e.g. Royal Shahi Garam Masala"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Hindi Vernacular Title (Optional)
                  </label>
                  <input
                    type="text"
                    value={hindiName}
                    onChange={(e) => setHindiName(e.target.value)}
                    placeholder="e.g. शाही गरम मसाला"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden font-serif transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Product URL Slug / Unique ID <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    disabled={isEditing}
                    value={id}
                    onChange={(e) => setId(e.target.value)}
                    placeholder="e.g. royal-shahi-garam-masala"
                    className={`w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden transition-colors ${
                      isEditing ? 'opacity-60 cursor-not-allowed font-mono text-xs' : ''
                    }`}
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    {isEditing ? 'Unique product slug cannot be renamed after creation.' : 'Auto-generated from title. Used in product URL paths.'}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Category <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 rounded-xl text-sm text-slate-900 focus:outline-hidden transition-colors"
                  >
                    {categories.length === 0 ? (
                      <option value="">No categories available (Create one first)</option>
                    ) : (
                      categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} {c.hindi_name ? `(${c.hindi_name})` : ''} [{c.id}]
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Sub-heading Tagline (Optional)
                </label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="e.g. 16 Hand-Roasted Spices, Cold Stone-Ground for Royal Dum Cooking"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Overview Description <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Our crown jewel blend of whole Tellicherry pepper, green cardamom, mace, cinnamon and roasted cloves..."
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden resize-none transition-colors"
                />
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* SECTION B: ORIGIN & PRODUCT DETAILS */}
          {/* ========================================================================= */}
          {activeSection === 'origin' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Estate Origin Region <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={originRegion}
                    onChange={(e) => setOriginRegion(e.target.value)}
                    placeholder="e.g. Wayanad, Kerala & Pampore, Kashmir"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Harvest Season & Batch <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={harvestSeason}
                    onChange={(e) => setHarvestSeason(e.target.value)}
                    placeholder="e.g. Winter 2025 Reserve (Nov – Jan)"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Aroma Profile & Essential Oil Notes
                  </label>
                  <input
                    type="text"
                    value={aromaProfile}
                    onChange={(e) => setAromaProfile(e.target.value)}
                    placeholder="e.g. Deep woody warmth, sweet floral cardamom, citrus pine"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Badge Tag (Optional)
                  </label>
                  <input
                    type="text"
                    value={badge}
                    onChange={(e) => setBadge(e.target.value)}
                    placeholder="e.g. Single Origin, GI Tagged, Cold Ground"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Spice Heat Level (1: Mild to 5: Fiery)
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {[
                    { lvl: 1, label: '1 - Very Mild' },
                    { lvl: 2, label: '2 - Gentle Mild' },
                    { lvl: 3, label: '3 - Medium Warm' },
                    { lvl: 4, label: '4 - Hot Bold' },
                    { lvl: 5, label: '5 - Fiery Pure' },
                  ].map(({ lvl, label }) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setSpiceLevel(lvl)}
                      className={`py-2 px-1 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                        spiceLevel === lvl
                          ? 'bg-amber-500 text-white border-amber-600 shadow-xs font-bold'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-0.5">
                        <Flame className={`w-3.5 h-3.5 ${spiceLevel >= lvl ? 'text-white fill-current' : 'text-slate-400'}`} />
                        <span>{lvl}</span>
                      </div>
                      <span className="text-[10px] truncate max-w-full">{label.split(' - ')[1]}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Detailed Heritage Story & Provenance Narrative
                </label>
                <textarea
                  rows={4}
                  value={detailedStory}
                  onChange={(e) => setDetailedStory(e.target.value)}
                  placeholder="Passed down through three generations of master blenders in Old Lucknow, this recipe balances aromatic top notes with deep warming spices..."
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden resize-none transition-colors"
                />
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* SECTION C: IMAGES */}
          {/* ========================================================================= */}
          {activeSection === 'images' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Main Hero Packaging Image URL <span className="text-rose-500">*</span>
                </label>
                <input
                  type="url"
                  required
                  value={imageMain}
                  onChange={(e) => setImageMain(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Tin / Packaging Angle Image URL
                  </label>
                  <input
                    type="url"
                    value={imagePackaging}
                    onChange={(e) => setImagePackaging(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Raw Whole Spice Botanical Image URL
                  </label>
                  <input
                    type="url"
                    value={imageRawSpice}
                    onChange={(e) => setImageRawSpice(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Cooked Culinary Plating Image URL
                  </label>
                  <input
                    type="url"
                    value={imageCulinary}
                    onChange={(e) => setImageCulinary(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden transition-colors"
                  />
                </div>
              </div>

              {/* Live Image Previews */}
              <div className="pt-3 border-t border-slate-200">
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Live Image Previews (4 Catalog Angles)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Main Hero', url: imageMain },
                    { label: 'Packaging', url: imagePackaging || imageMain },
                    { label: 'Raw Botanical', url: imageRawSpice || imageMain },
                    { label: 'Cooked Plating', url: imageCulinary || imageMain },
                  ].map((item, idx) => (
                    <div key={idx} className="space-y-1">
                      <span className="text-[11px] font-medium text-slate-500">{item.label}</span>
                      <div className="h-28 bg-slate-100 border border-slate-200 rounded-xl overflow-hidden relative">
                        {item.url ? (
                          <img
                            src={item.url}
                            alt={item.label}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=300&q=80';
                            }}
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 text-xs">
                            <ImageIcon className="w-5 h-5 opacity-40 mb-1" />
                            <span>No URL</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* SECTION D: PRODUCT CONTENT & NUTRITION */}
          {/* ========================================================================= */}
          {activeSection === 'content' && (
            <div className="space-y-6">
              {/* Ingredients & Best For Tags */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Ingredients Tag Manager */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <label className="block text-xs font-semibold text-slate-900">
                    Botanical Ingredients ({ingredients.length})
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={ingredientInput}
                      onChange={(e) => setIngredientInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddIngredient();
                        }
                      }}
                      placeholder="Type ingredient & press Enter..."
                      className="flex-1 px-3 py-1.5 bg-white border border-slate-200 focus:border-amber-500 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden transition-colors"
                    />
                    <button
                      type="button"
                      onClick={handleAddIngredient}
                      className="px-3 py-1.5 bg-white hover:bg-slate-100 text-amber-700 border border-slate-200 rounded-lg text-xs font-semibold cursor-pointer transition-colors shadow-2xs"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1 max-h-24 overflow-y-auto">
                    {ingredients.map((ing, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] text-slate-800 flex items-center gap-1 shadow-2xs"
                      >
                        <span>{ing}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveIngredient(i)}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          &times;
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Best For Dish Pairing Manager */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <label className="block text-xs font-semibold text-slate-900">
                    Recommended Dishes & Pairings ({bestFor.length})
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={bestForInput}
                      onChange={(e) => setBestForInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddBestFor();
                        }
                      }}
                      placeholder="Type dish & press Enter..."
                      className="flex-1 px-3 py-1.5 bg-white border border-slate-200 focus:border-amber-500 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden transition-colors"
                    />
                    <button
                      type="button"
                      onClick={handleAddBestFor}
                      className="px-3 py-1.5 bg-white hover:bg-slate-100 text-amber-700 border border-slate-200 rounded-lg text-xs font-semibold cursor-pointer transition-colors shadow-2xs"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1 max-h-24 overflow-y-auto">
                    {bestFor.map((dish, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] text-amber-800 flex items-center gap-1 shadow-2xs"
                      >
                        <span>{dish}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveBestFor(i)}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          &times;
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Shelf Life & Storage */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Shelf Life Duration
                  </label>
                  <input
                    type="text"
                    value={shelfLife}
                    onChange={(e) => setShelfLife(e.target.value)}
                    placeholder="e.g. 12 Months"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Storage Instructions
                  </label>
                  <input
                    type="text"
                    value={storageInstructions}
                    onChange={(e) => setStorageInstructions(e.target.value)}
                    placeholder="Store in an airtight container away from direct sunlight."
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden transition-colors"
                  />
                </div>
              </div>

              {/* Structured Nutritional Information */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <h4 className="text-xs font-bold text-slate-900 font-serif uppercase tracking-wider flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-amber-600" />
                    <span>Nutritional Information Breakdown</span>
                  </h4>
                  <span className="text-[11px] text-slate-500">Values per Serving</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase font-semibold text-slate-500 mb-1">Serving Size</label>
                    <input
                      type="text"
                      value={nutrition.servingSize}
                      onChange={(e) => setNutrition({ ...nutrition, servingSize: e.target.value })}
                      placeholder="10g (1 tbsp)"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 focus:border-amber-500 rounded-lg text-xs text-slate-900 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-semibold text-slate-500 mb-1">Calories (kcal)</label>
                    <input
                      type="number"
                      value={nutrition.calories}
                      onChange={(e) => setNutrition({ ...nutrition, calories: e.target.value })}
                      placeholder="35"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 focus:border-amber-500 rounded-lg text-xs text-slate-900 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-semibold text-slate-500 mb-1">Protein</label>
                    <input
                      type="text"
                      value={nutrition.protein}
                      onChange={(e) => setNutrition({ ...nutrition, protein: e.target.value })}
                      placeholder="1.4g"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 focus:border-amber-500 rounded-lg text-xs text-slate-900 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-semibold text-slate-500 mb-1">Total Fat</label>
                    <input
                      type="text"
                      value={nutrition.totalFat}
                      onChange={(e) => setNutrition({ ...nutrition, totalFat: e.target.value })}
                      placeholder="1.2g"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 focus:border-amber-500 rounded-lg text-xs text-slate-900 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-semibold text-slate-500 mb-1">Carbohydrates</label>
                    <input
                      type="text"
                      value={nutrition.totalCarbohydrates}
                      onChange={(e) => setNutrition({ ...nutrition, totalCarbohydrates: e.target.value })}
                      placeholder="5.4g"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 focus:border-amber-500 rounded-lg text-xs text-slate-900 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-semibold text-slate-500 mb-1">Dietary Fiber</label>
                    <input
                      type="text"
                      value={nutrition.dietaryFiber}
                      onChange={(e) => setNutrition({ ...nutrition, dietaryFiber: e.target.value })}
                      placeholder="2.8g"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 focus:border-amber-500 rounded-lg text-xs text-slate-900 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-semibold text-slate-500 mb-1">Sodium</label>
                    <input
                      type="text"
                      value={nutrition.sodium}
                      onChange={(e) => setNutrition({ ...nutrition, sodium: e.target.value })}
                      placeholder="15mg"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 focus:border-amber-500 rounded-lg text-xs text-slate-900 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-semibold text-slate-500 mb-1">Volatile Oils / Curcumin</label>
                    <input
                      type="text"
                      value={nutrition.essentialOils || nutrition.curcuminContent}
                      onChange={(e) => setNutrition({ ...nutrition, essentialOils: e.target.value })}
                      placeholder="3.5% Volatile Oils"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 focus:border-amber-500 rounded-lg text-xs text-slate-900 focus:outline-hidden"
                    />
                  </div>
                </div>

                {/* Additional / Custom Nutrition Fields */}
                <div className="pt-3 border-t border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-semibold text-slate-800">
                        Custom / Additional Nutrition Fields ({customNutritionFields.length})
                      </span>
                      <p className="text-[10px] text-slate-500">
                        Add any specific botanical, mineral, or custom nutrition metrics (e.g. Iron, Piperine, Calcium)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCustomNutritionFields([
                          ...customNutritionFields,
                          { id: Math.random().toString(36).substring(2, 9), key: '', value: '' },
                        ]);
                      }}
                      className="px-2.5 py-1 bg-white hover:bg-slate-100 text-amber-700 rounded-lg text-xs font-medium border border-slate-200 flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Nutrition Field</span>
                    </button>
                  </div>

                  {customNutritionFields.length > 0 && (
                    <div className="space-y-2">
                      {customNutritionFields.map((field, idx) => (
                        <div key={field.id} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={field.key}
                            onChange={(e) => {
                              const updated = [...customNutritionFields];
                              updated[idx].key = e.target.value;
                              setCustomNutritionFields(updated);
                            }}
                            placeholder="Field Name (e.g. Iron, Vitamin C)"
                            className="flex-1 px-2.5 py-1.5 bg-white border border-slate-200 focus:border-amber-500 rounded-lg text-xs text-slate-900 focus:outline-hidden"
                          />
                          <input
                            type="text"
                            value={field.value}
                            onChange={(e) => {
                              const updated = [...customNutritionFields];
                              updated[idx].value = e.target.value;
                              setCustomNutritionFields(updated);
                            }}
                            placeholder="Value (e.g. 2.4mg, 15% DV)"
                            className="flex-1 px-2.5 py-1.5 bg-white border border-slate-200 focus:border-amber-500 rounded-lg text-xs text-slate-900 focus:outline-hidden"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setCustomNutritionFields(customNutritionFields.filter((_, i) => i !== idx));
                            }}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer transition-colors"
                            title="Remove field"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Cooking Tips Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-900 font-serif uppercase tracking-wider flex items-center gap-1.5">
                    <ChefHat className="w-3.5 h-3.5 text-amber-600" />
                    <span>Master Chef Cooking Tips ({cookingTips.length})</span>
                  </h4>
                  <button
                    type="button"
                    onClick={handleAddCookingTip}
                    className="px-2.5 py-1 bg-white hover:bg-slate-100 text-amber-700 rounded-lg text-xs font-medium border border-slate-200 flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Tip</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {cookingTips.map((tip, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={tip.stepTitle}
                          onChange={(e) => {
                            const val = e.target.value;
                            setCookingTips((prev) =>
                              prev.map((t, i) => (i === idx ? { ...t, stepTitle: val } : t))
                            );
                          }}
                          placeholder="Tip Title (e.g. Final Simmer Infusion)"
                          className="flex-1 px-3 py-1.5 bg-white border border-slate-200 focus:border-amber-500 rounded-lg text-xs text-slate-900 focus:outline-hidden"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveCookingTip(idx)}
                          className="p-1 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={tip.instruction}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCookingTips((prev) =>
                            prev.map((t, i) => (i === idx ? { ...t, instruction: val } : t))
                          );
                        }}
                        placeholder="Detailed culinary guidance..."
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 focus:border-amber-500 rounded-lg text-xs text-slate-900 focus:outline-hidden resize-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* FAQs Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-900 font-serif uppercase tracking-wider flex items-center gap-1.5">
                    <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
                    <span>Frequently Asked Questions ({faqs.length})</span>
                  </h4>
                  <button
                    type="button"
                    onClick={handleAddFaq}
                    className="px-2.5 py-1 bg-white hover:bg-slate-100 text-amber-700 rounded-lg text-xs font-medium border border-slate-200 flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add FAQ</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {faqs.map((faq, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={faq.question}
                          onChange={(e) => {
                            const val = e.target.value;
                            setFaqs((prev) =>
                              prev.map((f, i) => (i === idx ? { ...f, question: val } : f))
                            );
                          }}
                          placeholder="Question (e.g. Is this gluten-free?)"
                          className="flex-1 px-3 py-1.5 bg-white border border-slate-200 focus:border-amber-500 rounded-lg text-xs text-slate-900 focus:outline-hidden"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveFaq(idx)}
                          className="p-1 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={faq.answer}
                        onChange={(e) => {
                          const val = e.target.value;
                          setFaqs((prev) =>
                            prev.map((f, i) => (i === idx ? { ...f, answer: val } : f))
                          );
                        }}
                        placeholder="Detailed answer..."
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 focus:border-amber-500 rounded-lg text-xs text-slate-900 focus:outline-hidden resize-none"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* SECTION E: STOREFRONT SETTINGS */}
          {/* ========================================================================= */}
          {activeSection === 'settings' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-4">
                <h3 className="text-sm font-bold text-slate-900 font-serif">Catalog Visibility & Highlights</h3>
                
                <div className="space-y-3 divide-y divide-slate-200">
                  <div className="flex items-center justify-between pt-2">
                    <div>
                      <span className="text-sm font-semibold text-slate-900 block">Active Catalog Item</span>
                      <span className="text-xs text-slate-500">When disabled, this spice is hidden from the public storefront.</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="w-5 h-5 accent-amber-500 cursor-pointer"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-3">
                    <div>
                      <span className="text-sm font-semibold text-slate-900 block">Featured Spice</span>
                      <span className="text-xs text-slate-500">Highlighted on homepage curation and top recommendations.</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                      className="w-5 h-5 accent-amber-500 cursor-pointer"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-3">
                    <div>
                      <span className="text-sm font-semibold text-slate-900 block">Bestseller Spotlight</span>
                      <span className="text-xs text-slate-500">Displays the gold "Bestseller" ribbon badge on product cards.</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={isBestseller}
                      onChange={(e) => setIsBestseller(e.target.checked)}
                      className="w-5 h-5 accent-amber-500 cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* SECTION F: PRODUCT VARIANTS */}
          {/* ========================================================================= */}
          {activeSection === 'variants' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 font-serif">Packaging Variants & Pricing</h3>
                  <p className="text-xs text-slate-500">Configure pouch sizes, tin jars, selling price (₹), and MRP (₹).</p>
                </div>
                <button
                  type="button"
                  onClick={handleAddVariant}
                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Packaging Variant</span>
                </button>
              </div>

              <div className="space-y-3">
                {variants.map((v, idx) => {
                  const numPrice = Number(v.price) || 0;
                  const numMrp = Number(v.mrp) || 0;
                  const discount = numMrp > numPrice ? Math.round(((numMrp - numPrice) / numMrp) * 100) : 0;

                  return (
                    <div
                      key={idx}
                      className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                        {/* Weight */}
                        <div className="sm:col-span-3">
                          <label className="block text-[10px] uppercase font-semibold text-slate-500 mb-1">
                            Weight / Pack <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={v.weight}
                            onChange={(e) => handleUpdateVariant(idx, 'weight', e.target.value)}
                            placeholder="e.g. 100g Pouch"
                            className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-amber-500 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden"
                          />
                        </div>

                        {/* Selling Price */}
                        <div className="sm:col-span-2">
                          <label className="block text-[10px] uppercase font-semibold text-slate-500 mb-1">
                            Price (₹) <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="number"
                            required
                            min="0"
                            value={v.price}
                            onChange={(e) => handleUpdateVariant(idx, 'price', e.target.value === '' ? '' : parseFloat(e.target.value))}
                            className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-amber-500 rounded-lg text-xs text-slate-900 focus:outline-hidden"
                          />
                        </div>

                        {/* MRP */}
                        <div className="sm:col-span-2">
                          <label className="block text-[10px] uppercase font-semibold text-slate-500 mb-1">
                            MRP (₹) <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="number"
                            required
                            min="0"
                            value={v.mrp}
                            onChange={(e) => handleUpdateVariant(idx, 'mrp', e.target.value === '' ? '' : parseFloat(e.target.value))}
                            className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-amber-500 rounded-lg text-xs text-slate-900 focus:outline-hidden"
                          />
                        </div>

                        {/* Unit */}
                        <div className="sm:col-span-2">
                          <label className="block text-[10px] uppercase font-semibold text-slate-500 mb-1">
                            Unit Type
                          </label>
                          <select
                            value={v.unit}
                            onChange={(e) => handleUpdateVariant(idx, 'unit', e.target.value)}
                            className="w-full px-2 py-2 bg-white border border-slate-200 focus:border-amber-500 rounded-lg text-xs text-slate-900 focus:outline-hidden"
                          >
                            <option value="pouch">pouch</option>
                            <option value="tin">tin jar</option>
                            <option value="pack">pack</option>
                            <option value="jar">glass jar</option>
                            <option value="box">gift box</option>
                            <option value="bundle">bundle</option>
                          </select>
                        </div>

                        {/* SKU */}
                        <div className="sm:col-span-2">
                          <label className="block text-[10px] uppercase font-semibold text-slate-500 mb-1">
                            SKU (Optional)
                          </label>
                          <input
                            type="text"
                            value={v.sku}
                            onChange={(e) => handleUpdateVariant(idx, 'sku', e.target.value)}
                            placeholder="ZH-100G"
                            className="w-full px-2.5 py-2 bg-white border border-slate-200 focus:border-amber-500 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden font-mono"
                          />
                        </div>

                        {/* Actions & Discount Info */}
                        <div className="sm:col-span-1 flex items-center justify-end gap-1.5 pt-2 sm:pt-4">
                          {discount > 0 && (
                            <span className="hidden sm:inline px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                              -{discount}%
                            </span>
                          )}
                          <button
                            type="button"
                            disabled={variants.length <= 1}
                            onClick={() => handleRemoveVariant(idx)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                            title={variants.length <= 1 ? 'Minimum one variant required' : 'Remove variant'}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Stock & Warehouse Inventory Initialization */}
                      <div className="pt-2 border-t border-slate-200 space-y-2">
                        {v.id && v.has_inventory_record === false && (
                          <div className="p-2 rounded-lg bg-amber-50 border border-amber-300 text-amber-900 text-[11px] flex items-start gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                            <div>
                              <span className="font-semibold text-amber-900">Missing Warehouse Inventory Record:</span> This variant is missing its row in <code className="font-mono text-slate-800 bg-amber-100 px-1 rounded">public.inventory</code>. Please enter the actual physical stock quantity below to initialize it.
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white p-2.5 rounded-lg border border-slate-200">
                          <div>
                            <label className="block text-[10px] uppercase font-semibold text-slate-600 mb-1 flex items-center justify-between">
                              <span>Stock Quantity (Units) <span className="text-amber-600">*</span></span>
                              <span className="text-[9px] text-slate-400 font-normal">Warehouse inventory</span>
                            </label>
                            <input
                              type="number"
                              min="0"
                              value={v.initial_stock !== undefined ? v.initial_stock : ''}
                              onChange={(e) => handleUpdateVariant(idx, 'initial_stock', e.target.value === '' ? '' : Math.max(0, parseInt(e.target.value, 10)))}
                              placeholder="Enter actual shelf quantity (e.g. 20, 100)"
                              className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] uppercase font-semibold text-slate-600 mb-1 flex items-center justify-between">
                              <span>Low Stock Alert Threshold</span>
                              <span className="text-[9px] text-slate-400 font-normal">Default: 10</span>
                            </label>
                            <input
                              type="number"
                              min="0"
                              value={v.low_stock_threshold !== undefined ? v.low_stock_threshold : ''}
                              onChange={(e) => handleUpdateVariant(idx, 'low_stock_threshold', e.target.value === '' ? '' : Math.max(0, parseInt(e.target.value, 10)))}
                              placeholder="10"
                              className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-amber-500 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Modal Footer Controls */}
          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
            <div className="text-xs text-slate-500">
              {activeSection === 'basic' && 'Section 1 of 6 • Core Identity'}
              {activeSection === 'origin' && 'Section 2 of 6 • Terroir & Heat Meter'}
              {activeSection === 'images' && 'Section 3 of 6 • Visual Media'}
              {activeSection === 'content' && 'Section 4 of 6 • Content & Nutrition'}
              {activeSection === 'settings' && 'Section 5 of 6 • Storefront Visibility'}
              {activeSection === 'variants' && `Section 6 of 6 • ${variants.length} Packaging Variant(s)`}
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-medium transition-colors cursor-pointer border border-slate-200"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-xs flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 shadow-xs"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving to Database...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isEditing ? 'Save Product Changes' : 'Create Product Catalog Item'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
