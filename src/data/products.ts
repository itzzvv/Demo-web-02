import { Product } from '../types';

export const CATEGORIES = [
  {
    id: 'all',
    name: 'All Harvests',
    hindiName: 'सभी उत्पाद',
    description: 'Explore our complete pantry of stone-ground masalas and single-origin whole spices.',
    image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80',
    itemCount: 16
  },
  {
    id: 'masalas',
    name: 'Artisanal Masalas',
    hindiName: 'कारीगरी मसाले',
    description: 'Slow-roasted, stone-ground traditional blends crafted with heritage recipes.',
    image: 'https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=800&q=80',
    itemCount: 6
  },
  {
    id: 'whole-spices',
    name: 'Single-Origin Whole Spices',
    hindiName: 'खड़े मसाले',
    description: 'Directly sourced from estate plantations in Wayanad, Idukki, Kashmir, and Guntur.',
    image: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=800&q=80',
    itemCount: 4
  },
  {
    id: 'ground-spices',
    name: 'Stone-Ground Powders',
    hindiName: 'पिसे मसाले',
    description: 'Cold-milled to retain 100% natural volatile essential oils and vibrant pigments.',
    image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=800&q=80',
    itemCount: 3
  },
  {
    id: 'regional-blends',
    name: 'Regional Specialties',
    hindiName: 'क्षेत्रीय मिश्रण',
    description: 'Historic secret formulations from Chettinad, Old Delhi, Amritsar, and Bengal.',
    image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80',
    itemCount: 3
  },
  {
    id: 'combos',
    name: 'Kitchen Combos & Bundles',
    hindiName: 'किचन कॉम्बो',
    description: 'Curated spice bundles for daily cooking, biryani masters, and gourmet chefs with 15-25% savings.',
    image: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=800&q=80',
    itemCount: 3
  },
  {
    id: 'gift-boxes',
    name: 'Heritage Gift Chests',
    hindiName: 'उपहार संदूक',
    description: 'Handcrafted luxury brass-embossed keepsake boxes for festive gifting and culinary connoisseurs.',
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80',
    itemCount: 2
  }
];

export const PRODUCTS: Product[] = [
  {
    id: 'royal-shahi-garam-masala',
    name: 'Royal Shahi Garam Masala',
    hindiName: 'शाही गरम मसाला',
    tagline: '16 Slow-Roasted Spices, Cold Stone-Ground',
    category: 'masalas',
    description: 'Our crown jewel masala blend. Formulated with 16 estate-sourced spices including green cardamom, mace, cinnamon, and black pepper, dry-roasted on low flame and stone ground for unparalleled aroma.',
    detailedStory: 'Passed down through three generations of master blenders in Old Lucknow, this Shahi blend is balanced so that no single spice overpowers the dish. The spices are roasted on traditional cast-iron pans at 48°C before being stone-ground under cold-milling technology.',
    origin: 'Wayanad, Kerala & Pampore, Kashmir',
    harvestSeason: 'Winter 2025 Reserve',
    aromaProfile: 'Deep woody sweetness, warm cloves, citrus eucalyptus undertones',
    spiceLevel: 3,
    bestFor: ['Mughlai Curries', 'Paneer Butter Masala', 'Mutton Korma', 'Dal Makhani'],
    ingredients: [
      'Green Cardamom (Idukki Extra Bold)',
      'Black Cardamom',
      'Tellicherry Black Pepper',
      'Royal Mace (Javitri)',
      'Nutmeg (Jaiphal)',
      'Ceylon Cinnamon Bark',
      'Cloves',
      'Star Anise',
      'Shahi Jeera (Caraway)',
      'Coriander Seeds',
      'Bay Leaf (Tejpatta)',
      'Dagad Phool (Stone Flower)'
    ],
    storageInstructions: 'Store in an airtight container away from direct sunlight. Do not use a wet spoon.',
    badge: 'Signature Bestseller',
    isBestseller: true,
    images: {
      main: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80',
      packaging: 'https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=1000&q=80',
      rawSpice: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=1000&q=80',
      culinary: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1000&q=80'
    },
    variants: [
      { weight: '100g Pouch', price: 185, mrp: 220, inStock: true, unit: 'pouch' },
      { weight: '250g Tin Jar', price: 420, mrp: 499, inStock: true, unit: 'tin' },
      { weight: '500g Value Pack', price: 790, mrp: 950, inStock: true, unit: 'pack' },
      { weight: '1kg Chef Reserve', price: 1490, mrp: 1800, inStock: true, unit: 'pack' }
    ],
    nutrition: {
      servingSize: '5g (1 tsp)',
      calories: 18,
      totalFat: '0.7g',
      sodium: '4mg',
      totalCarbohydrates: '2.4g',
      dietaryFiber: '1.2g',
      protein: '0.6g',
      essentialOils: '3.4% v/w'
    },
    cookingTips: [
      { stepTitle: 'The Finishing Touch', instruction: 'Always add 1/2 teaspoon during the final 3 minutes of cooking to lock in the volatile floral aromas.' },
      { stepTitle: 'Tadka Infusion', instruction: 'For lentils and dals, sprinkle directly into smoking desi ghee with cumin just before pouring.' }
    ],
    faqs: [
      { question: 'Does this contain any added salt, starch, or preservatives?', answer: 'No. Our Shahi Garam Masala is 100% whole spices only, with zero fillers, artificial colors, preservatives, or MSG.' },
      { question: 'What is the shelf life of this stone-ground blend?', answer: '12 months from the packaging date. Kept in our nitrogen-flushed tin, the aroma remains intensely fresh.' }
    ],
    reviews: [
      {
        id: 'rev-1',
        author: 'Ananya Deshmukh',
        location: 'Pune, Maharashtra',
        rating: 5,
        date: '2 days ago',
        verified: true,
        title: 'Brought restaurant-quality richness to my home curries!',
        comment: 'You can immediately smell the difference the moment you open the lid. The mace and green cardamom notes are intoxicating. A tiny pinch transforms simple dal and paneer dishes.',
        dishCooked: 'Paneer Lababdar',
        helpfulCount: 42
      },
      {
        id: 'rev-2',
        author: 'Chef Raghuveer Nair',
        location: 'Bengaluru, Karnataka',
        rating: 5,
        date: '1 week ago',
        verified: true,
        title: 'Authentic stone ground texture with pristine balance.',
        comment: 'As someone who runs a boutique cloud kitchen, authentic spice balance is everything. Zaika Shahi Masala hits every floral and warm spicy note without bitterness.',
        dishCooked: 'Dum Gosht',
        helpfulCount: 29
      }
    ],
    rating: 4.9,
    totalReviews: 428
  },
  {
    id: 'salem-sun-dried-turmeric',
    name: 'Salem Sun-Dried Haldi Powder',
    hindiName: 'सलेम हल्दी पाउडर',
    tagline: 'High Curcumin (5.2%), Salem GI Certified',
    category: 'ground-spices',
    description: 'Pure golden turmeric with an extraordinary 5.2% natural curcumin level. Harvested from heirloom rhizomes in Salem, sun-dried on organic mats, and stone-crushed for rich, medicinal vibrancy.',
    detailedStory: 'Salem turmeric is globally renowned for its deep golden hue and high therapeutic curcumin content. Grown in mineral-rich red soil without synthetic pesticides, our rhizomes are boiled in traditional copper vessels and sun-cured for 14 days.',
    origin: 'Salem District, Tamil Nadu',
    harvestSeason: 'Spring 2025 Fresh Crop',
    aromaProfile: 'Earthy, peppery warmth, woody musk with a bright golden hue',
    spiceLevel: 1,
    bestFor: ['Golden Milk (Haldi Doodh)', 'Daily Sabzi & Dal', 'Immunity Elixirs', 'Curry Bases'],
    ingredients: ['100% Single-Origin Salem Turmeric Rhizomes (Curcuma longa)'],
    storageInstructions: 'Keep in an airtight jar in a cool, dark cabinet to protect the curcumin compounds.',
    badge: 'GI Tagged • 5.2% Curcumin',
    isBestseller: true,
    images: {
      main: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=1000&q=80',
      packaging: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80',
      rawSpice: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=1000&q=80',
      culinary: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=80'
    },
    variants: [
      { weight: '200g Pouch', price: 140, mrp: 175, inStock: true, unit: 'pouch' },
      { weight: '500g Jar', price: 310, mrp: 380, inStock: true, unit: 'jar' },
      { weight: '1kg Value Pack', price: 580, mrp: 720, inStock: true, unit: 'pack' }
    ],
    nutrition: {
      servingSize: '5g (1 tsp)',
      calories: 16,
      totalFat: '0.2g',
      sodium: '2mg',
      totalCarbohydrates: '3.2g',
      dietaryFiber: '1.1g',
      protein: '0.4g',
      curcuminContent: '5.2% Certified'
    },
    cookingTips: [
      { stepTitle: 'Boost Bioavailability', instruction: 'Always pair turmeric with a crack of Tellicherry Black Pepper and healthy fats (ghee or coconut oil) to enhance curcumin absorption by up to 2000%.' },
      { stepTitle: 'Golden Milk Elixir', instruction: 'Simmer 1/2 tsp in 200ml warm milk with cardamom and raw honey for a soothing bedtime tonic.' }
    ],
    faqs: [
      { question: 'How do I know this is free of lead chromate or artificial coloring?', answer: 'Every batch is third-party NABL lab-tested for heavy metals and purity. We provide direct batch test certificates upon request.' }
    ],
    reviews: [
      {
        id: 'rev-3',
        author: 'Dr. Meera Swaminathan',
        location: 'Chennai, Tamil Nadu',
        rating: 5,
        date: '3 days ago',
        verified: true,
        title: 'Stunning natural color and pure earthy aroma.',
        comment: 'You can immediately tell the high curcumin content by its deep mustard-amber color and absence of powdery artificial dye. Perfect for haldi doodh and daily rasam.',
        dishCooked: 'Mysore Rasam & Haldi Latte',
        helpfulCount: 31
      }
    ],
    rating: 4.95,
    totalReviews: 310
  },
  {
    id: 'guntur-teja-chilli-powder',
    name: 'Guntur Teja Saffron Red Chilli Powder',
    hindiName: 'गुंटूर तेजा लाल मिर्च',
    tagline: 'Bold Heat, Natural Crimson Red, Stem-Free',
    category: 'ground-spices',
    description: 'Crisp, fiery red chillies handpicked from the sundrenched fields of Guntur, Andhra Pradesh. Destemmed by hand and stone-ground with seed-to-flesh ratio calibrated for vibrant red color and rich, lingering warmth.',
    detailedStory: 'The fertile black cotton soils of Guntur produce India’s most prized chillies. We select only Grade-A Teja pods dried naturally under the hot Andhra sun, avoiding machine-heat curing that destroys capsaicin and essential oils.',
    origin: 'Guntur District, Andhra Pradesh',
    harvestSeason: 'Spring 2025 Fresh Harvest',
    aromaProfile: 'Pungent, smoky-fruity, intense fiery warmth with lingering complexity',
    spiceLevel: 5,
    bestFor: ['Andhra Chicken Curry', 'Kolhapuri Gravies', 'Spicy Biryani Marinades', 'Pickles & Chutneys'],
    ingredients: ['100% Destemmed Guntur Teja Red Chillies (Capsicum annuum)'],
    storageInstructions: 'Store in a sealed, dry jar in a cool place. Avoid touching eyes after handling.',
    badge: 'Fiery Heat • Pure Crimson',
    isBestseller: true,
    images: {
      main: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=1000&q=80',
      packaging: 'https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=1000&q=80',
      rawSpice: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=1000&q=80',
      culinary: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1000&q=80'
    },
    variants: [
      { weight: '200g Pouch', price: 160, mrp: 195, inStock: true, unit: 'pouch' },
      { weight: '500g Pouch', price: 340, mrp: 410, inStock: true, unit: 'pouch' },
      { weight: '1kg Value Pack', price: 640, mrp: 780, inStock: true, unit: 'pack' }
    ],
    nutrition: {
      servingSize: '5g (1 tsp)',
      calories: 15,
      totalFat: '0.6g',
      sodium: '3mg',
      totalCarbohydrates: '2.8g',
      dietaryFiber: '1.4g',
      protein: '0.6g',
      essentialOils: 'SHU 65,000-75,000'
    },
    cookingTips: [
      { stepTitle: 'Oil Bloom', instruction: 'Add chilli powder directly to warm oil/ghee for 10 seconds before adding onions to release deep crimson color without burning.' }
    ],
    faqs: [
      { question: 'Is this blended with Kashmiri chilli or pure Guntur?', answer: 'This is 100% unadulterated Guntur Teja. If you prefer milder heat with deep ruby color, explore our Kashmiri Lal Mirch variant.' }
    ],
    reviews: [
      {
        id: 'rev-4',
        author: 'Kalyan Chakravarthy',
        location: 'Hyderabad, Telangana',
        rating: 5,
        date: '5 days ago',
        verified: true,
        title: 'True Andhra spice level! Absolutely uncompromised.',
        comment: 'Most store-bought chilli powders are diluted with sawdust or coloring. This has the true pungency and crisp aroma of authentic Andhra kitchens. Superb quality.',
        dishCooked: 'Gongura Mutton',
        helpfulCount: 19
      }
    ],
    rating: 4.88,
    totalReviews: 245
  },
  {
    id: 'lucknowi-biryani-potli-masala',
    name: 'Lucknowi Dum Biryani Potli Masala',
    hindiName: 'लखनवी दम बिरयानी मसाला',
    tagline: 'Royal Awadhi Spice Bouquet with Rose Petals & Star Anise',
    category: 'masalas',
    description: 'An authentic Nawabi secret formulation for royal dum biryani. Packed with wild star anise, dried Kashmiri rose petals, green cardamom, mace, and royal caraway, designed for deep fragrant steam infusion.',
    detailedStory: 'Recreated from royal Awadhi dawat recipes, this masala focuses on delicate floral perfumes and deep umami sweetness rather than harsh heat, ensuring every grain of basmati rice absorbs heavenly fragrance.',
    origin: 'Lucknow & Kashmir Valley',
    harvestSeason: 'Autumn 2025 Reserve',
    aromaProfile: 'Exotic floral rose, sweet mace, aromatic black cardamom, star anise',
    spiceLevel: 2,
    bestFor: ['Awadhi Dum Biryani', 'Kolkata Mutton Biryani', 'Yakhni Pulao', 'Hyderabadi Veg Biryani'],
    ingredients: [
      'Kashmiri Dried Rose Petals',
      'Royal Mace (Javitri)',
      'Star Anise',
      'Black Cardamom',
      'Idukki Green Cardamom',
      'Nutmeg',
      'Shahi Jeera',
      'Cubeb Pepper (Kabab Chini)',
      'Fennel Seeds (Saunf)',
      'Cinnamon Bark'
    ],
    storageInstructions: 'Keep in the airtight glass tin away from steam and humidity.',
    badge: 'Royal Awadhi Recipe',
    isBestseller: true,
    images: {
      main: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1000&q=80',
      packaging: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80',
      rawSpice: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=1000&q=80',
      culinary: 'https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=1000&q=80'
    },
    variants: [
      { weight: '100g Pouch', price: 195, mrp: 240, inStock: true, unit: 'pouch' },
      { weight: '250g Artisanal Tin', price: 445, mrp: 530, inStock: true, unit: 'tin' },
      { weight: '500g Value Pack', price: 820, mrp: 980, inStock: true, unit: 'pack' }
    ],
    nutrition: {
      servingSize: '5g (1 tsp)',
      calories: 19,
      totalFat: '0.8g',
      sodium: '3mg',
      totalCarbohydrates: '2.5g',
      dietaryFiber: '1.3g',
      protein: '0.5g'
    },
    cookingTips: [
      { stepTitle: 'Dum Pot Sealing', instruction: 'Sprinkle 1 tbsp over the meat and rice layers along with saffron-infused milk and desi ghee just before sealing the handi with dough.' }
    ],
    faqs: [
      { question: 'Is this suitable for vegetarian biryanis and pulaos?', answer: 'Yes! It creates an ethereal aroma with jackfruit (kathal), mushroom, or paneer dum biryanis.' }
    ],
    reviews: [
      {
        id: 'rev-5',
        author: 'Farhan Zaidi',
        location: 'New Delhi',
        rating: 5,
        date: '1 week ago',
        verified: true,
        title: 'Fragrance filled the whole house during dum cooking.',
        comment: 'The rose petals and kabab chini make all the difference. Reminds me of the biryani we used to eat at old Aminabad wedding feasts.',
        dishCooked: 'Dum Gosht Biryani',
        helpfulCount: 54
      }
    ],
    rating: 4.92,
    totalReviews: 388
  },
  {
    id: 'tellicherry-black-peppercorns',
    name: 'Wayanad Malabar Tellicherry Black Peppercorns (550g/l)',
    hindiName: 'वायनाड काली मिर्च',
    tagline: 'Bold 550g/L Density, Sun-Ripened Whole Berries',
    category: 'whole-spices',
    description: 'The King of Spices. Hand-harvested from high-altitude rain forests of Wayanad, Kerala. Vine-ripened until fully plump, naturally sun-cured to lock in rich piperine and citrus-pine resins.',
    detailedStory: 'Tellicherry Extra Bold (TGSEB) is the most sought-after black pepper grade on earth. Harvested from the highest vines only when the peppercorn berries begin to blush orange, providing deep fruitiness before fiery kick.',
    origin: 'Wayanad High Ranges, Kerala',
    harvestSeason: 'Winter 2025 Reserve',
    aromaProfile: 'Bold citrus, crushed cedar, fresh pine, lingering complex warmth',
    spiceLevel: 4,
    bestFor: ['Fresh Grinding', 'Steaks & Kebabs', 'Pepper Rasam', 'South Indian Pepper Chicken'],
    ingredients: ['100% Tellicherry Garbled Extra Bold Black Peppercorns (Piper nigrum)'],
    storageInstructions: 'Keep whole in a ceramic grinder or glass jar. Grind fresh for maximum flavour.',
    badge: 'Estate Reserve • Grade TGSEB',
    isBestseller: true,
    images: {
      main: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=1000&q=80',
      packaging: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80',
      rawSpice: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=1000&q=80',
      culinary: 'https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=1000&q=80'
    },
    variants: [
      { weight: '150g Glass Grinder Jar', price: 280, mrp: 340, inStock: true, unit: 'jar' },
      { weight: '250g Pouch', price: 390, mrp: 480, inStock: true, unit: 'pouch' },
      { weight: '500g Value Pack', price: 720, mrp: 890, inStock: true, unit: 'pack' }
    ],
    nutrition: {
      servingSize: '2g',
      calories: 6,
      totalFat: '0.1g',
      sodium: '1mg',
      totalCarbohydrates: '1.3g',
      dietaryFiber: '0.6g',
      protein: '0.2g',
      essentialOils: '3.8% Piperine'
    },
    cookingTips: [
      { stepTitle: 'Coarse vs Fine', instruction: 'Coarse crush in a stone mortar for South Indian Kozhi Milagu roast; fine grind for European stocks and gravies.' }
    ],
    faqs: [
      { question: 'Why is Tellicherry pepper considered superior?', answer: 'Because berries are left on the vine longer to mature, resulting in larger, more complex essential-oil-dense peppercorns.' }
    ],
    reviews: [
      {
        id: 'rev-6',
        author: 'Vikram Sethi',
        location: 'Mumbai, Maharashtra',
        rating: 5,
        date: '2 weeks ago',
        verified: true,
        title: 'Huge peppercorns with incredible citrus bite.',
        comment: 'Freshly cracked on hot pasta, eggs, and Indian curries, the fragrance is unbelievable. Nothing like supermarket black pepper.',
        dishCooked: 'Black Pepper Chicken Curry',
        helpfulCount: 22
      }
    ],
    rating: 4.94,
    totalReviews: 198
  },
  {
    id: 'idukki-green-cardamom-bold',
    name: 'Idukki Green Cardamom Pods (8mm+ Extra Bold)',
    hindiName: 'इदुक्की हरी इलायची',
    tagline: '8mm+ Giant Pods, Sweet Eucalyptus & Pine Fragrance',
    category: 'whole-spices',
    description: 'The undisputed Queen of Spices. Selected exclusively from 8mm+ graded green pods in the misty Cardamom Hills of Idukki. Plump, full of glistening black aromatic seeds packed with cineole oil.',
    detailedStory: 'Grown under the natural canopy of evergreen rainforests in the Western Ghats at 1,100m altitude. Harvested by hand during peak ripeness and cured in wood-fired drying chambers to preserve their natural verdant green color.',
    origin: 'Idukki Cardamom Hills, Kerala',
    harvestSeason: 'Winter 2025 Harvest',
    aromaProfile: 'Sweet floral camphor, minty eucalyptus, fresh honeyed citrus',
    spiceLevel: 1,
    bestFor: ['Masala Chai', 'Kheer & Phirni', 'Biryani & Pulao Tadka', 'Indian Sweets'],
    ingredients: ['100% Hand-Graded 8mm+ Green Cardamom Pods (Elettaria cardamomum)'],
    storageInstructions: 'Keep in an airtight container away from heat. Shell pods just before using.',
    badge: 'Queen of Spices • 8mm+ Graded',
    isBestseller: true,
    images: {
      main: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=80',
      packaging: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=1000&q=80',
      rawSpice: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80',
      culinary: 'https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=1000&q=80'
    },
    variants: [
      { weight: '100g Airtight Tin', price: 420, mrp: 520, inStock: true, unit: 'tin' },
      { weight: '250g Jar Pack', price: 980, mrp: 1200, inStock: true, unit: 'jar' },
      { weight: '500g Connoisseur Pack', price: 1890, mrp: 2350, inStock: true, unit: 'pack' }
    ],
    nutrition: {
      servingSize: '2g',
      calories: 6,
      totalFat: '0.1g',
      sodium: '0mg',
      totalCarbohydrates: '1.4g',
      dietaryFiber: '0.6g',
      protein: '0.2g',
      essentialOils: '8.5% Cineole Volatile Oil'
    },
    cookingTips: [
      { stepTitle: 'Chai Infusion', instruction: 'Lightly crush 2 pods in mortar and pestle and boil with ginger and tea leaves for 3 minutes for blissful morning chai.' }
    ],
    faqs: [
      { question: 'Are these chemically bleached to stay green?', answer: 'Never. Our pods retain their natural green tint through precision low-heat wood curing only.' }
    ],
    reviews: [
      {
        id: 'rev-7',
        author: 'Pooja Agarwal',
        location: 'Jaipur, Rajasthan',
        rating: 5,
        date: '1 week ago',
        verified: true,
        title: 'Huge pods full of sticky aromatic seeds!',
        comment: 'Every single pod is fat and packed with seeds. My morning chai has reached a completely different level of fragrance.',
        dishCooked: 'Adrak Elaichi Chai & Badam Halwa',
        helpfulCount: 38
      }
    ],
    rating: 4.96,
    totalReviews: 289
  },
  {
    id: 'kashmir-mogra-saffron-lacha',
    name: 'Kashmir Mogra Saffron (Grade A1 Lacha)',
    hindiName: 'कश्मीरी मोगरा केसर',
    tagline: '100% Pure Pampore Valley Saffron, Deep Crimson Filaments',
    category: 'whole-spices',
    description: 'The golden jewel of Kashmir. Authentic Grade-A1 Mogra saffron hand-plucked from purple Crocus sativus blossoms in the high-altitude plateau of Pampore. Characterized by thick, crimson stigmas with high crocin content.',
    detailedStory: 'Pampore’s unique Karewa soil and cool Himalayan air create the world’s most potent saffron. Each gram requires roughly 150 hand-plucked flowers harvested before sunrise and dried gently over willow embers.',
    origin: 'Pampore Valley, Kashmir',
    harvestSeason: 'Autumn 2025 Fresh Harvest',
    aromaProfile: 'Sweet honeyed hay, metallic earthiness, noble golden perfume',
    spiceLevel: 1,
    bestFor: ['Shahi Biryani', 'Kesar Phirni & Rasmalai', 'Saffron Milk', 'Ayurvedic Skin Formulations'],
    ingredients: ['100% Grade A1 Kashmiri Saffron Stigmas (Crocus sativus)'],
    storageInstructions: 'Store in the supplied airtight acrylic gold jar in a dry, cool cabinet.',
    badge: 'GI Tagged • Grade A1 Pampore',
    isBestseller: true,
    images: {
      main: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=1000&q=80',
      packaging: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=80',
      rawSpice: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=1000&q=80',
      culinary: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1000&q=80'
    },
    variants: [
      { weight: '1 Gram Pure Box', price: 495, mrp: 600, inStock: true, unit: 'box' },
      { weight: '2 Grams Royal Tin', price: 950, mrp: 1150, inStock: true, unit: 'tin' },
      { weight: '5 Grams Collector Jar', price: 2250, mrp: 2750, inStock: true, unit: 'jar' }
    ],
    nutrition: {
      servingSize: '10-15 strands',
      calories: 2,
      totalFat: '0g',
      sodium: '0mg',
      totalCarbohydrates: '0.4g',
      dietaryFiber: '0.1g',
      protein: '0.1g',
      essentialOils: 'Crocin > 240 (Grade A1)'
    },
    cookingTips: [
      { stepTitle: 'Bloom in Warm Milk', instruction: 'Steep 8-10 strands in 2 tablespoons of lukewarm milk or water for 20 minutes before folding into desserts or biryani.' }
    ],
    faqs: [
      { question: 'How can I test saffron purity at home?', answer: 'Pure saffron releases golden-yellow color slowly in water and retains its red thread structure without turning pale white or shedding synthetic dyes.' }
    ],
    reviews: [
      {
        id: 'rev-8',
        author: 'Sunita Singhania',
        location: 'Kolkata, West Bengal',
        rating: 5,
        date: '3 weeks ago',
        verified: true,
        title: 'Breathtaking quality. Just 5 strands dyed my dessert brilliant gold.',
        comment: 'We used it for Diwali sweets and Kesar Pista Kulfi. The aroma is pure heavenly Kashmiri saffron.',
        dishCooked: 'Kesar Phirni',
        helpfulCount: 45
      }
    ],
    rating: 4.98,
    totalReviews: 215
  },
  {
    id: 'old-delhi-chatpata-chaat-masala',
    name: 'Old Delhi Street Chatpata Chaat Masala',
    hindiName: 'पुरानी दिल्ली चाट मसाला',
    tagline: 'Tangy Amchur, Himalayan Kala Namak & Roasted Cumin',
    category: 'masalas',
    description: 'The irresistible soul of Chandni Chowk street food. Handcrafted with sun-dried unpasteurized amchur (green mango powder), volcanic black salt, hing (asafoetida), roasted cumin, and black pepper for the ultimate sweet-sour-tangy punch.',
    detailedStory: 'Crafted following secret ratios from Old Delhi spice traders. We slow-toast cumin seeds on clay griddles before blending with rock salt and hand-pounded amchur, creating an instant burst of nostalgia.',
    origin: 'Chandni Chowk, Old Delhi',
    harvestSeason: 'Year-Round Blend',
    aromaProfile: 'Tangy green mango, pungent mineral black salt, smoky cumin zest',
    spiceLevel: 3,
    bestFor: ['Fruit Chaat', 'Aloo Tikki', 'Dahi Vada', 'Crispy Fries & Popcorn', 'Salads'],
    ingredients: [
      'Raw Amchur (Dry Green Mango Powder)',
      'Himalayan Black Salt (Kala Namak)',
      'Slow-Roasted Cumin',
      'Tellicherry Black Pepper',
      'Kabuli Hing (Compounded Asafoetida)',
      'Dry Ginger (Sonth)',
      'Ajwain',
      'Mint Leaves'
    ],
    storageInstructions: 'Store tightly closed; natural fruit sugars can absorb humidity if left open.',
    badge: 'Street Food Legend',
    isBestseller: true,
    images: {
      main: 'https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=1000&q=80',
      packaging: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80',
      rawSpice: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=1000&q=80',
      culinary: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1000&q=80'
    },
    variants: [
      { weight: '150g Shaker Tin', price: 165, mrp: 200, inStock: true, unit: 'tin' },
      { weight: '300g Value Pouch', price: 290, mrp: 350, inStock: true, unit: 'pouch' },
      { weight: '1kg Bulk Jar', price: 790, mrp: 990, inStock: true, unit: 'jar' }
    ],
    nutrition: {
      servingSize: '3g',
      calories: 8,
      totalFat: '0.2g',
      sodium: '280mg',
      totalCarbohydrates: '1.6g',
      dietaryFiber: '0.5g',
      protein: '0.3g'
    },
    cookingTips: [
      { stepTitle: 'Instant Snack Magic', instruction: 'Dust liberally over sliced guavas, cucumbers, boiled eggs, or hot roasted peanuts.' }
    ],
    faqs: [
      { question: 'Why does it smell sulfurous initially?', answer: 'That is the authentic mineral signature of natural Himalayan Black Salt (Kala Namak), which gives street chaat its distinct savory punch.' }
    ],
    reviews: [
      {
        id: 'rev-9',
        author: 'Rishi Kapoor',
        location: 'Gurugram, Haryana',
        rating: 5,
        date: '4 days ago',
        verified: true,
        title: 'Literally tastes like Delhi street dahi bhalla stalls!',
        comment: 'The balance between amchur tang and roasted cumin is phenomenal. I sprinkle it on everything from fruit bowls to toast.',
        dishCooked: 'Papdi Chaat & Masala Peanuts',
        helpfulCount: 33
      }
    ],
    rating: 4.89,
    totalReviews: 320
  },
  {
    id: 'amritsari-pindi-chole-masala',
    name: 'Amritsari Pindi Chole Khada Masala',
    hindiName: 'अमृतसरी पिंडी छोले मसाला',
    tagline: 'Anardana (Wild Pomegranate), Dry Ginger & Dark Tea Roast',
    category: 'regional-blends',
    description: 'The secret to dark, tangy, rustic Punjabi chole. Infused with sun-dried Himalayan wild anardana (pomegranate seeds), crushed dry ginger, black pepper, and roasted spices for authentic Dhaba-style chickpea curries.',
    detailedStory: 'Traditional Amritsari Pindi Chole derives its iconic dark mahogany hue and signature lip-smacking sourness from wild anardana and black cardamom rather than artificial coloring.',
    origin: 'Amritsar & Himalayan Foothills',
    harvestSeason: 'Autumn 2025 Reserve',
    aromaProfile: 'Tart wild pomegranate, smoky cloves, dry ginger heat, earthy coriander',
    spiceLevel: 3,
    bestFor: ['Amritsari Kulcha Chole', 'Pindi Chana', 'Bhatura Curry', 'Black Chickpea Tadka'],
    ingredients: [
      'Wild Himalayan Anardana',
      'Kashmiri Dry Ginger (Sonth)',
      'Black Cardamom',
      'Coriander Seeds',
      'Cloves',
      'Kasuri Methi (Nagaur)',
      'Black Pepper',
      'Cumin Seeds',
      'Cinnamon Bark'
    ],
    storageInstructions: 'Store in an airtight jar in a cool pantry.',
    badge: 'Punjab Heritage Blend',
    images: {
      main: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=80',
      packaging: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80',
      rawSpice: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=1000&q=80',
      culinary: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1000&q=80'
    },
    variants: [
      { weight: '150g Pouch', price: 175, mrp: 210, inStock: true, unit: 'pouch' },
      { weight: '300g Jar', price: 320, mrp: 390, inStock: true, unit: 'jar' },
      { weight: '1kg Pack', price: 890, mrp: 1100, inStock: true, unit: 'pack' }
    ],
    nutrition: {
      servingSize: '5g (1 tsp)',
      calories: 17,
      totalFat: '0.6g',
      sodium: '5mg',
      totalCarbohydrates: '2.5g',
      dietaryFiber: '1.2g',
      protein: '0.5g'
    },
    cookingTips: [
      { stepTitle: 'The Dhaba Trick', instruction: 'Boil chickpeas with a small tea bag for dark color, then simmer with 2 tbsp of this masala in desi ghee without onions for authentic dry Pindi style.' }
    ],
    faqs: [
      { question: 'Do I need to add separate amchur or tamarind?', answer: 'No! The high concentration of wild Himalayan anardana provides all the natural tartness needed.' }
    ],
    reviews: [
      {
        id: 'rev-10',
        author: 'Jasmeet Kaur',
        location: 'Chandigarh',
        rating: 5,
        date: '1 week ago',
        verified: true,
        title: 'Tastes just like Amritsar Bharawan Da Dhaba!',
        comment: 'The anardana crunch and sourness is so genuine. Made bhature chole on Sunday and the whole family was thrilled.',
        dishCooked: 'Amritsari Pindi Chole & Bhature',
        helpfulCount: 28
      }
    ],
    rating: 4.87,
    totalReviews: 174
  },
  {
    id: 'bengal-panch-phoron-blend',
    name: 'Bengal Heritage Panch Phoron 5-Spice Whole Blend',
    hindiName: 'पांच फोड़न साबुत मसाला',
    tagline: 'Equal-Part Whole Seed Blend (Cumin, Brown Mustard, Fenugreek, Fennel, Nigella)',
    category: 'regional-blends',
    description: 'The soul of Eastern Indian cuisine. An equal-ratio harmonious blend of five whole seeds: Cumin (Jeera), Brown Mustard (Rai), Fenugreek (Methi), Sweet Fennel (Saunf), and Black Nigella (Kalonji).',
    detailedStory: 'Used exclusively as a whole-seed tempering (tadka) in hot mustard oil, where the five distinct botanical seeds release a symphony of bittersweet, nutty, and licorice-like aromatics.',
    origin: 'West Bengal & Odisha',
    harvestSeason: 'Spring 2025 Fresh Crop',
    aromaProfile: 'Nutty mustard, bittersweet fenugreek, anise sweetness, herbaceous nigella',
    spiceLevel: 2,
    bestFor: ['Bengali Sukto & Dal', 'Aloo Posto', 'Fish Mustard Curry (Macher Jhol)', 'Tomato Khejur Chutney'],
    ingredients: [
      'Cumin Seeds (Jeera)',
      'Brown Mustard Seeds (Rai)',
      'Fenugreek Seeds (Methi)',
      'Fennel Seeds (Mouri/Saunf)',
      'Nigella Seeds (Kalonji)'
    ],
    storageInstructions: 'Store whole in a cool, dry spice jar.',
    badge: 'Eastern India Classic',
    images: {
      main: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=1000&q=80',
      packaging: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80',
      rawSpice: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=1000&q=80',
      culinary: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=80'
    },
    variants: [
      { weight: '150g Pouch', price: 130, mrp: 160, inStock: true, unit: 'pouch' },
      { weight: '300g Tin', price: 240, mrp: 299, inStock: true, unit: 'tin' },
      { weight: '1kg Pantry Sack', price: 650, mrp: 800, inStock: true, unit: 'sack' }
    ],
    nutrition: {
      servingSize: '3g',
      calories: 12,
      totalFat: '0.5g',
      sodium: '2mg',
      totalCarbohydrates: '1.8g',
      dietaryFiber: '0.9g',
      protein: '0.5g'
    },
    cookingTips: [
      { stepTitle: 'Spluttering Technique', instruction: 'Heat pure mustard oil until lightly smoking, reduce flame, and drop 1 tsp of Panch Phoron for 15 seconds until seeds crackle and release their aroma.' }
    ],
    faqs: [
      { question: 'Should this be ground into powder?', answer: 'Traditionally no. Panch Phoron is meant to be tempered as whole seeds in hot oil or ghee to impart subtle crunch and distinct aromatic layers.' }
    ],
    reviews: [
      {
        id: 'rev-11',
        author: 'Debolina Mukherjee',
        location: 'Kolkata, West Bengal',
        rating: 5,
        date: '2 weeks ago',
        verified: true,
        title: 'Freshly harvested clean seeds with zero dirt or dust.',
        comment: 'The fennel is sweet, the kalonji is fragrant, and the ratio is spot on. Perfect for my Sunday Macher Jhol.',
        dishCooked: 'Macher Jhol & Labra',
        helpfulCount: 20
      }
    ],
    rating: 4.85,
    totalReviews: 142
  },
  {
    id: 'chettinad-pepper-roast-masala',
    name: 'Chettinad Heritage Pepper Curry Roast Masala',
    hindiName: 'चेट्टीनाड काली मिर्च मसाला',
    tagline: 'Dry-Roasted Spices with Star Anise, Stone Flower & Curry Leaves',
    category: 'regional-blends',
    description: 'The fiery, complex heart of Tamil Nadu’s Chettiar culinary dynasty. Roasted whole spices blended with Tellicherry black pepper, Marathi Moggu (kapok buds), Dagad Phool (stone flower), and crisp curry leaves.',
    detailedStory: 'The seafaring Chettiar merchants traveled the spice routes of Southeast Asia and Ceylon, blending local South Indian herbs with exotic spices to create one of India’s most aromatic curry traditions.',
    origin: 'Chettinad Region, Tamil Nadu',
    harvestSeason: 'Winter 2025 Reserve',
    aromaProfile: 'Crushed black pepper, roasted coconut, stone flower musk, toasted coriander',
    spiceLevel: 4,
    bestFor: ['Chettinad Chicken Pepper Fry', 'Mushroom Chukka', 'Chettinad Egg Roast', 'Prawn Masala'],
    ingredients: [
      'Tellicherry Black Pepper',
      'Dagad Phool (Stone Flower)',
      'Marathi Moggu (Kapok Buds)',
      'Star Anise',
      'Dry Roasted Coriander',
      'Fennel Seeds',
      'Cumin Seeds',
      'Curry Leaves (Karuveppilai)',
      'Red Chillies'
    ],
    storageInstructions: 'Store in an airtight jar in a cool, dry place.',
    badge: 'Chettiar Legacy',
    images: {
      main: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1000&q=80',
      packaging: 'https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=1000&q=80',
      rawSpice: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=1000&q=80',
      culinary: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80'
    },
    variants: [
      { weight: '100g Pouch', price: 180, mrp: 220, inStock: true, unit: 'pouch' },
      { weight: '250g Jar', price: 410, mrp: 490, inStock: true, unit: 'jar' },
      { weight: '500g Pack', price: 760, mrp: 920, inStock: true, unit: 'pack' }
    ],
    nutrition: {
      servingSize: '5g (1 tsp)',
      calories: 18,
      totalFat: '0.7g',
      sodium: '4mg',
      totalCarbohydrates: '2.6g',
      dietaryFiber: '1.3g',
      protein: '0.6g'
    },
    cookingTips: [
      { stepTitle: 'Shallow Roast', instruction: 'Coat parboiled mushrooms or chicken in ginger-garlic paste and 2 tsp of Chettinad masala; pan-roast in coconut oil with fresh curry leaves till caramelized.' }
    ],
    faqs: [
      { question: 'Is this very spicy?', answer: 'It is robust and peppery rather than burning hot, with stone flower and fennel tempering the black pepper warmth.' }
    ],
    reviews: [
      {
        id: 'rev-12',
        author: 'Siddharth Natarajan',
        location: 'Coimbatore, Tamil Nadu',
        rating: 5,
        date: '1 week ago',
        verified: true,
        title: 'Authentic stone flower and marathi moggu flavors!',
        comment: 'Most commercial brands omit stone flower because it is expensive. Zaika includes the real deal. Chicken chukka came out restaurant level.',
        dishCooked: 'Chettinad Kozhi Chukka',
        helpfulCount: 36
      }
    ],
    rating: 4.91,
    totalReviews: 210
  },
  {
    id: 'tandoori-tikka-smoky-marinade',
    name: 'Tandoori Tikka Smoky Marinade Masala',
    hindiName: 'तंदूरी टिक्का स्मोकी मसाला',
    tagline: 'Smoked Kashmiri Chillies, Kasoori Methi & Mustard Oil Infusion',
    category: 'masalas',
    description: 'Restaurant-grade smoky tandoori marinade powder. Crafted with vibrant non-pungent Kashmiri mirch for natural ruby red color, roasted Kasuri methi from Nagaur, and crushed black cardamom for authentic charcoal grill aroma.',
    detailedStory: 'Formulated to adhere perfectly to paneer, chicken, tofu, and vegetables when whisked with hung curd and cold-pressed mustard oil, producing a charred, succulent crust in standard home ovens or air fryers.',
    origin: 'Nagaur, Rajasthan & Kashmir',
    harvestSeason: 'Autumn 2025 Reserve',
    aromaProfile: 'Charred smoke, dried fenugreek herb, sweet pepper, warm ginger-garlic',
    spiceLevel: 3,
    bestFor: ['Paneer Tikka', 'Tandoori Chicken', 'Soya Chaap Tikka', 'Roasted Cauliflower'],
    ingredients: [
      'Kashmiri Degi Mirch (Color & Mild Heat)',
      'Nagauri Kasuri Methi (Crushed)',
      'Black Cardamom',
      'Dry Ginger (Sonth)',
      'Garlic Powder',
      'Black Salt',
      'Roasted Cumin',
      'Coriander'
    ],
    storageInstructions: 'Store in an airtight container away from heat.',
    badge: 'Charcoal Smoke Notes',
    images: {
      main: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=1000&q=80',
      packaging: 'https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=1000&q=80',
      rawSpice: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=1000&q=80',
      culinary: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1000&q=80'
    },
    variants: [
      { weight: '150g Pouch', price: 170, mrp: 210, inStock: true, unit: 'pouch' },
      { weight: '300g Tin', price: 320, mrp: 395, inStock: true, unit: 'tin' },
      { weight: '1kg Catering Pack', price: 850, mrp: 1050, inStock: true, unit: 'pack' }
    ],
    nutrition: {
      servingSize: '5g (1 tsp)',
      calories: 16,
      totalFat: '0.5g',
      sodium: '110mg',
      totalCarbohydrates: '2.4g',
      dietaryFiber: '1.1g',
      protein: '0.6g'
    },
    cookingTips: [
      { stepTitle: 'Master Marinade', instruction: 'Whisk 2 tbsp masala with 1/2 cup hung Greek yogurt, 1 tbsp raw mustard oil, and 1 tsp lemon juice. Marinate for 1 hour before grilling at 220°C.' }
    ],
    faqs: [
      { question: 'Does this contain synthetic red dye #40?', answer: 'Absolutely not. The deep crimson color is 100% natural from high-capsanthin Kashmiri red chilli.' }
    ],
    reviews: [
      {
        id: 'rev-13',
        author: 'Arjun Mehra',
        location: 'Delhi NCR',
        rating: 5,
        date: '5 days ago',
        verified: true,
        title: 'Air fryer paneer tikka tasted like an authentic dhaba!',
        comment: 'The kasuri methi fragrance when this bakes is unreal. No red food dye all over your fingers, just pure clean spices.',
        dishCooked: 'Air Fryer Paneer Tikka',
        helpfulCount: 26
      }
    ],
    rating: 4.88,
    totalReviews: 185
  },
  {
    id: 'kitchen-king-everyday-masala',
    name: 'Kitchen King Heritage Everyday Curry Masala',
    hindiName: 'किचन किंग सर्वगुण मसाला',
    tagline: 'Master Blend of 21 Botanicals for Homestyle Gravies',
    category: 'masalas',
    description: 'The versatile all-purpose kitchen hero. Balanced with 21 whole herbs and spices including roasted coriander, cumin, dry ginger, turmeric, cardamom, and fenugreek to elevate any everyday vegetable or lentil preparation.',
    detailedStory: 'Designed for effortless daily cooking. One spoonful adds balanced depth, golden color, and rich homestyle aroma without needing five different individual spice jars.',
    origin: 'Rajasthan & Gujarat Farms',
    harvestSeason: 'Year-Round Fresh Milling',
    aromaProfile: 'Balanced coriander zest, warm turmeric, sweet fennel, subtle cumin',
    spiceLevel: 2,
    bestFor: ['Mixed Vegetable Curry', 'Aloo Gobi', 'Dal Tadka', 'Paneer Bhurji', 'Matar Mushroom'],
    ingredients: [
      'Coriander',
      'Cumin',
      'Turmeric',
      'Black Pepper',
      'Dry Mango (Amchur)',
      'Kasuri Methi',
      'Dry Ginger',
      'Fennel Seeds',
      'Green Cardamom',
      'Nutmeg',
      'Cinnamon',
      'Cloves'
    ],
    storageInstructions: 'Store in an airtight container.',
    badge: 'Daily Kitchen Hero',
    isBestseller: true,
    images: {
      main: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80',
      packaging: 'https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=1000&q=80',
      rawSpice: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=1000&q=80',
      culinary: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1000&q=80'
    },
    variants: [
      { weight: '150g Pouch', price: 145, mrp: 180, inStock: true, unit: 'pouch' },
      { weight: '500g Jar', price: 390, mrp: 480, inStock: true, unit: 'jar' },
      { weight: '1kg Value Pack', price: 720, mrp: 890, inStock: true, unit: 'pack' }
    ],
    nutrition: {
      servingSize: '5g (1 tsp)',
      calories: 16,
      totalFat: '0.5g',
      sodium: '3mg',
      totalCarbohydrates: '2.5g',
      dietaryFiber: '1.2g',
      protein: '0.5g'
    },
    cookingTips: [
      { stepTitle: 'Daily Gravy Rule', instruction: 'Add 1 heaped teaspoon with pureed tomatoes and onions while sautéing to build a fragrant base for any vegetable.' }
    ],
    faqs: [
      { question: 'Is this spicy enough for children?', answer: 'Yes, it is mildly spiced and very aromatic, ideal for family cooking.' }
    ],
    reviews: [
      {
        id: 'rev-14',
        author: 'Shalini Verma',
        location: 'Indore, Madhya Pradesh',
        rating: 5,
        date: '2 weeks ago',
        verified: true,
        title: 'The only all-rounder masala our family uses now.',
        comment: 'Takes away all the guesswork. My everyday aloo matar and paneer bhurji taste like my mother cooked them.',
        dishCooked: 'Aloo Matar & Paneer Bhurji',
        helpfulCount: 31
      }
    ],
    rating: 4.86,
    totalReviews: 290
  },
  {
    id: 'daily-tadka-trio-bundle',
    name: 'The Daily Tadka Trio Essential Bundle',
    hindiName: 'दैनिक तड़का त्रिमूर्ति पैक',
    tagline: 'Cumin (Jeera) + Brown Mustard (Rai) + Kashmiri Mirch (Save 20%)',
    category: 'combos',
    description: 'The foundation of every great Indian home kitchen. Includes 250g Malabar Cumin Seeds, 250g Rajasthan Small Mustard Seeds, and 200g Kashmiri Mild Red Chilli Powder in resealable stay-fresh pouches.',
    detailedStory: 'We bundled the three daily essentials every culinary home uses twice a day, sourced from single-origin growers and tested for maximum essential oil freshness at a special bundle discount.',
    origin: 'Rajasthan, Gujarat & Kashmir',
    harvestSeason: 'Spring 2025 Fresh Harvest',
    aromaProfile: 'Toasty cumin, pungent mustard crackle, sweet ruby pepper',
    spiceLevel: 2,
    bestFor: ['Daily Dal Tadka', 'Jeera Rice', 'Vegetable Sabzi', 'Tempered Raita'],
    ingredients: [
      'Whole Cumin Seeds (250g)',
      'Whole Small Mustard Seeds (250g)',
      'Stone-Ground Kashmiri Red Chilli Powder (200g)'
    ],
    storageInstructions: 'Store in airtight jars.',
    badge: 'Save 20% • Trio Pack',
    isBestseller: true,
    images: {
      main: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=1000&q=80',
      packaging: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80',
      rawSpice: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=1000&q=80',
      culinary: 'https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=1000&q=80'
    },
    variants: [
      { weight: 'Standard Trio (700g Total)', price: 440, mrp: 550, inStock: true, unit: 'bundle' },
      { weight: 'Family Reserve (1.4kg Total)', price: 820, mrp: 1050, inStock: true, unit: 'bundle' }
    ],
    nutrition: {
      servingSize: '5g',
      calories: 16,
      totalFat: '0.6g',
      sodium: '3mg',
      totalCarbohydrates: '2.2g',
      dietaryFiber: '1.1g',
      protein: '0.6g'
    },
    cookingTips: [
      { stepTitle: 'Tadka Order', instruction: 'Heat ghee -> Add mustard seeds until they pop -> Add cumin seeds -> Add Kashmiri mirch at the very end before quenching with dal.' }
    ],
    faqs: [
      { question: 'What is included in the package?', answer: 'Three separate 250g/200g nitrogen-sealed pouches packed in our kraft gift sleeve.' }
    ],
    reviews: [
      {
        id: 'rev-15',
        author: 'Nandita Rao',
        location: 'Mysuru, Karnataka',
        rating: 5,
        date: '1 week ago',
        verified: true,
        title: 'Such high quality daily staples!',
        comment: 'The jeera has an intense earthy aroma when it hits ghee. Great savings on the combo.',
        dishCooked: 'Tadka Dal & Jeera Pulao',
        helpfulCount: 17
      }
    ],
    rating: 4.93,
    totalReviews: 162
  },
  {
    id: 'master-biryani-curry-combo',
    name: 'Master Biryani & Royal Curry Connoisseur Bundle',
    hindiName: 'शाही बिरयानी एवं करी कॉम्बो',
    tagline: 'Lucknowi Biryani Masala + Shahi Garam Masala + 1g Pure Saffron (Save 25%)',
    category: 'combos',
    description: 'The ultimate royal feast creator. Includes 250g Lucknowi Dum Biryani Masala, 250g Royal Shahi Garam Masala, and 1g Grade-A1 Pampore Kashmir Mogra Saffron in our collector brass tin.',
    detailedStory: 'Everything you need to host unforgettable festive dinners and Awadhi banquets at home. Includes our signature recipe book with step-by-step master chef techniques.',
    origin: 'Kashmir, Kerala & Lucknow',
    harvestSeason: 'Autumn 2025 Reserve',
    aromaProfile: 'Royal saffron, fragrant rose, toasted cloves, sweet mace',
    spiceLevel: 3,
    bestFor: ['Festive Dum Biryani', 'Shahi Paneer', 'Mutton Rogan Josh', 'Dawat Dinners'],
    ingredients: [
      'Lucknowi Dum Biryani Masala (250g Tin)',
      'Royal Shahi Garam Masala (250g Tin)',
      'Kashmir Mogra Saffron (1g Acrylic Jar)',
      'Master Chef Recipe Booklet'
    ],
    storageInstructions: 'Store in a cool, dry place.',
    badge: 'Save 25% • Connoisseur Pack',
    isBestseller: true,
    images: {
      main: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1000&q=80',
      packaging: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=80',
      rawSpice: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=1000&q=80',
      culinary: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=1000&q=80'
    },
    variants: [
      { weight: 'Complete Master Set (500g + 1g)', price: 1020, mrp: 1360, inStock: true, unit: 'bundle' }
    ],
    nutrition: {
      servingSize: '5g',
      calories: 18,
      totalFat: '0.7g',
      sodium: '4mg',
      totalCarbohydrates: '2.4g',
      dietaryFiber: '1.2g',
      protein: '0.6g'
    },
    cookingTips: [
      { stepTitle: 'Royal Dum Technique', instruction: 'Follow our included recipe card for the 4-layer dum infusion ratio.' }
    ],
    faqs: [
      { question: 'Does this come with recipe instructions?', answer: 'Yes! An embossed physical culinary guide booklet is included inside every bundle.' }
    ],
    reviews: [
      {
        id: 'rev-16',
        author: 'Sameer Trivedi',
        location: 'Ahmedabad, Gujarat',
        rating: 5,
        date: '4 days ago',
        verified: true,
        title: 'Cooked for 12 guests and everyone was in awe.',
        comment: 'The aroma of the saffron and Lucknowi masala together during the dum steam opening was pure magic.',
        dishCooked: 'Awadhi Veg Biryani & Paneer Korma',
        helpfulCount: 41
      }
    ],
    rating: 4.97,
    totalReviews: 188
  },
  {
    id: 'royal-rajwada-spice-gift-chest',
    name: 'The Rajwada Royal Spice Keepsake Chest (Set of 6)',
    hindiName: 'राजवाड़ा शाही उपहार संदूक',
    tagline: 'Handcrafted Brass-Accented Wooden Chest with 6 Reserve Spices & Brass Spoon',
    category: 'gift-boxes',
    description: 'A tribute to the royal culinary vaults of India. A solid sheesham wooden chest with handcrafted brass latches containing 6 artisanal spice glass jars: Royal Shahi Garam Masala, Salem Turmeric, Tellicherry Black Pepper, Idukki Green Cardamom, Guntur Red Chilli, and Kashmiri Mogra Saffron (1g), accompanied by a hand-carved vintage brass spice measuring spoon.',
    detailedStory: 'Designed for wedding celebrations, corporate milestone gifts, housewarmings, and discerning home chefs who appreciate the pinnacle of Indian culinary heritage.',
    origin: 'Pan-India Artisanal Collectible',
    harvestSeason: 'Limited Edition Heritage Release',
    aromaProfile: 'The complete royal aromatic spectrum of India',
    spiceLevel: 3,
    bestFor: ['Luxury Gifting', 'Wedding Favors', 'Gourmet Kitchen Keepsake', 'Festive Celebrations'],
    ingredients: [
      'Royal Shahi Garam Masala (100g Jar)',
      'Salem High-Curcumin Turmeric (120g Jar)',
      'Tellicherry Black Pepper (120g Jar)',
      'Idukki 8mm+ Green Cardamom (80g Jar)',
      'Guntur Teja Saffron Chilli (100g Jar)',
      'Kashmiri Mogra Saffron (1g Gold Jar)',
      'Handcrafted Brass Spice Spoon',
      'Velvet-Lined Keepsake Wooden Chest'
    ],
    storageInstructions: 'Keep in the wooden chest.',
    badge: 'Luxury Collector Edition',
    isBestseller: true,
    images: {
      main: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=80',
      packaging: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80',
      rawSpice: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=1000&q=80',
      culinary: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1000&q=80'
    },
    variants: [
      { weight: 'Standard Royal Chest (6 Spices + Brass Spoon)', price: 2190, mrp: 2850, inStock: true, unit: 'chest' },
      { weight: 'Grand Imperial Chest (8 Spices + Brass Masala Dabba)', price: 3490, mrp: 4400, inStock: true, unit: 'chest' }
    ],
    nutrition: {
      servingSize: 'Assorted',
      calories: 15,
      totalFat: '0.5g',
      sodium: '3mg',
      totalCarbohydrates: '2.5g',
      dietaryFiber: '1.2g',
      protein: '0.5g'
    },
    cookingTips: [
      { stepTitle: 'Keepsake Utility', instruction: 'The brass jars and hand-carved spoon are designed to be reused for generations as your everyday spice sanctuary.' }
    ],
    faqs: [
      { question: 'Can you include a personalized gift note?', answer: 'Yes! During checkout, simply write your custom greeting in the gift note box and we will handwrite it on gold-embossed paper.' }
    ],
    reviews: [
      {
        id: 'rev-17',
        author: 'Sanjana Oberoi',
        location: 'Mumbai, Maharashtra',
        rating: 5,
        date: '3 days ago',
        verified: true,
        title: 'Ordered 15 sets for Diwali corporate gifts—simply breathtaking!',
        comment: 'The wooden box craftsmanship, the brass spoon, and the heavenly fragrance when opening the lid impressed every single recipient.',
        helpfulCount: 52
      }
    ],
    rating: 4.99,
    totalReviews: 124
  }
];
