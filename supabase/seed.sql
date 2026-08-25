-- ==============================================================================
-- ZAIKA HERITAGE - AUTHENTIC PRODUCT SEED DATA
-- 100% Real Estate Spices, Variants & Verified Connoisseur Reviews
-- ==============================================================================

-- Product: Royal Shahi Garam Masala (royal-shahi-garam-masala)
INSERT INTO public.products (
    id, name, hindi_name, tagline, category_id, description, detailed_story,
    origin_region, harvest_season, aroma_profile, spice_level, badge,
    is_bestseller, is_featured, rating, total_reviews, storage_instructions,
    images, nutrition, ingredients, best_for, cooking_tips, faqs
) VALUES (
    'royal-shahi-garam-masala',
    'Royal Shahi Garam Masala',
    'शाही गरम मसाला',
    '16 Slow-Roasted Spices, Cold Stone-Ground',
    'masalas',
    'Our crown jewel masala blend. Formulated with 16 estate-sourced spices including green cardamom, mace, cinnamon, and black pepper, dry-roasted on low flame and stone ground for unparalleled aroma.',
    'Passed down through three generations of master blenders in Old Lucknow, this Shahi blend is balanced so that no single spice overpowers the dish. The spices are roasted on traditional cast-iron pans at 48°C before being stone-ground under cold-milling technology.',
    'Wayanad, Kerala & Pampore, Kashmir',
    'Winter 2025 Reserve',
    'Deep woody sweetness, warm cloves, citrus eucalyptus undertones',
    3,
    'Signature Bestseller',
    true,
    true,
    4.9,
    428,
    'Store in an airtight container away from direct sunlight. Do not use a wet spoon.',
    '{"main":"https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80","packaging":"https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=1000&q=80","rawSpice":"https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=1000&q=80","culinary":"https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1000&q=80"}'::jsonb,
    '{"servingSize":"5g (1 tsp)","calories":18,"totalFat":"0.7g","sodium":"4mg","totalCarbohydrates":"2.4g","dietaryFiber":"1.2g","protein":"0.6g","essentialOils":"3.4% v/w"}'::jsonb,
    '{"Green Cardamom (Idukki Extra Bold)","Black Cardamom","Tellicherry Black Pepper","Royal Mace (Javitri)","Nutmeg (Jaiphal)","Ceylon Cinnamon Bark","Cloves","Star Anise","Shahi Jeera (Caraway)","Coriander Seeds","Bay Leaf (Tejpatta)","Dagad Phool (Stone Flower)"}'::text[],
    '{"Mughlai Curries","Paneer Butter Masala","Mutton Korma","Dal Makhani"}'::text[],
    '[{"stepTitle":"The Finishing Touch","instruction":"Always add 1/2 teaspoon during the final 3 minutes of cooking to lock in the volatile floral aromas."},{"stepTitle":"Tadka Infusion","instruction":"For lentils and dals, sprinkle directly into smoking desi ghee with cumin just before pouring."}]'::jsonb,
    '[{"question":"Does this contain any added salt, starch, or preservatives?","answer":"No. Our Shahi Garam Masala is 100% whole spices only, with zero fillers, artificial colors, preservatives, or MSG."},{"question":"What is the shelf life of this stone-ground blend?","answer":"12 months from the packaging date. Kept in our nitrogen-flushed tin, the aroma remains intensely fresh."}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    hindi_name = EXCLUDED.hindi_name,
    tagline = EXCLUDED.tagline,
    category_id = EXCLUDED.category_id,
    description = EXCLUDED.description,
    detailed_story = EXCLUDED.detailed_story,
    origin_region = EXCLUDED.origin_region,
    harvest_season = EXCLUDED.harvest_season,
    aroma_profile = EXCLUDED.aroma_profile,
    spice_level = EXCLUDED.spice_level,
    badge = EXCLUDED.badge,
    is_bestseller = EXCLUDED.is_bestseller,
    images = EXCLUDED.images,
    nutrition = EXCLUDED.nutrition,
    ingredients = EXCLUDED.ingredients,
    best_for = EXCLUDED.best_for,
    cooking_tips = EXCLUDED.cooking_tips,
    faqs = EXCLUDED.faqs;

INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('royal-shahi-garam-masala', '100g Pouch', 185, 220, true, 'pouch')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;
INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('royal-shahi-garam-masala', '250g Tin Jar', 420, 499, true, 'tin')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;
INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('royal-shahi-garam-masala', '500g Value Pack', 790, 950, true, 'pack')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;
INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('royal-shahi-garam-masala', '1kg Chef Reserve', 1490, 1800, true, 'pack')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;

INSERT INTO public.reviews (product_id, author_name, location, rating, title, comment, dish_cooked, verified, is_approved, helpful_count)
VALUES (
    'royal-shahi-garam-masala',
    'Ananya Deshmukh',
    'Pune, Maharashtra',
    5,
    'Brought restaurant-quality richness to my home curries!',
    'You can immediately smell the difference the moment you open the lid. The mace and green cardamom notes are intoxicating. A tiny pinch transforms simple dal and paneer dishes.',
    'Paneer Lababdar',
    true,
    true,
    42
);
INSERT INTO public.reviews (product_id, author_name, location, rating, title, comment, dish_cooked, verified, is_approved, helpful_count)
VALUES (
    'royal-shahi-garam-masala',
    'Chef Raghuveer Nair',
    'Bengaluru, Karnataka',
    5,
    'Authentic stone ground texture with pristine balance.',
    'As someone who runs a boutique cloud kitchen, authentic spice balance is everything. Zaika Shahi Masala hits every floral and warm spicy note without bitterness.',
    'Dum Gosht',
    true,
    true,
    29
);

-- Product: Salem Sun-Dried Haldi Powder (salem-sun-dried-turmeric)
INSERT INTO public.products (
    id, name, hindi_name, tagline, category_id, description, detailed_story,
    origin_region, harvest_season, aroma_profile, spice_level, badge,
    is_bestseller, is_featured, rating, total_reviews, storage_instructions,
    images, nutrition, ingredients, best_for, cooking_tips, faqs
) VALUES (
    'salem-sun-dried-turmeric',
    'Salem Sun-Dried Haldi Powder',
    'सलेम हल्दी पाउडर',
    'High Curcumin (5.2%), Salem GI Certified',
    'ground-spices',
    'Pure golden turmeric with an extraordinary 5.2% natural curcumin level. Harvested from heirloom rhizomes in Salem, sun-dried on organic mats, and stone-crushed for rich, medicinal vibrancy.',
    'Salem turmeric is globally renowned for its deep golden hue and high therapeutic curcumin content. Grown in mineral-rich red soil without synthetic pesticides, our rhizomes are boiled in traditional copper vessels and sun-cured for 14 days.',
    'Salem District, Tamil Nadu',
    'Spring 2025 Fresh Crop',
    'Earthy, peppery warmth, woody musk with a bright golden hue',
    1,
    'GI Tagged • 5.2% Curcumin',
    true,
    true,
    4.95,
    310,
    'Keep in an airtight jar in a cool, dark cabinet to protect the curcumin compounds.',
    '{"main":"https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=1000&q=80","packaging":"https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80","rawSpice":"https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=1000&q=80","culinary":"https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=80"}'::jsonb,
    '{"servingSize":"5g (1 tsp)","calories":16,"totalFat":"0.2g","sodium":"2mg","totalCarbohydrates":"3.2g","dietaryFiber":"1.1g","protein":"0.4g","curcuminContent":"5.2% Certified"}'::jsonb,
    '{"100% Single-Origin Salem Turmeric Rhizomes (Curcuma longa)"}'::text[],
    '{"Golden Milk (Haldi Doodh)","Daily Sabzi & Dal","Immunity Elixirs","Curry Bases"}'::text[],
    '[{"stepTitle":"Boost Bioavailability","instruction":"Always pair turmeric with a crack of Tellicherry Black Pepper and healthy fats (ghee or coconut oil) to enhance curcumin absorption by up to 2000%."},{"stepTitle":"Golden Milk Elixir","instruction":"Simmer 1/2 tsp in 200ml warm milk with cardamom and raw honey for a soothing bedtime tonic."}]'::jsonb,
    '[{"question":"How do I know this is free of lead chromate or artificial coloring?","answer":"Every batch is third-party NABL lab-tested for heavy metals and purity. We provide direct batch test certificates upon request."}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    hindi_name = EXCLUDED.hindi_name,
    tagline = EXCLUDED.tagline,
    category_id = EXCLUDED.category_id,
    description = EXCLUDED.description,
    detailed_story = EXCLUDED.detailed_story,
    origin_region = EXCLUDED.origin_region,
    harvest_season = EXCLUDED.harvest_season,
    aroma_profile = EXCLUDED.aroma_profile,
    spice_level = EXCLUDED.spice_level,
    badge = EXCLUDED.badge,
    is_bestseller = EXCLUDED.is_bestseller,
    images = EXCLUDED.images,
    nutrition = EXCLUDED.nutrition,
    ingredients = EXCLUDED.ingredients,
    best_for = EXCLUDED.best_for,
    cooking_tips = EXCLUDED.cooking_tips,
    faqs = EXCLUDED.faqs;

INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('salem-sun-dried-turmeric', '200g Pouch', 140, 175, true, 'pouch')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;
INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('salem-sun-dried-turmeric', '500g Jar', 310, 380, true, 'jar')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;
INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('salem-sun-dried-turmeric', '1kg Value Pack', 580, 720, true, 'pack')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;

INSERT INTO public.reviews (product_id, author_name, location, rating, title, comment, dish_cooked, verified, is_approved, helpful_count)
VALUES (
    'salem-sun-dried-turmeric',
    'Dr. Meera Swaminathan',
    'Chennai, Tamil Nadu',
    5,
    'Stunning natural color and pure earthy aroma.',
    'You can immediately tell the high curcumin content by its deep mustard-amber color and absence of powdery artificial dye. Perfect for haldi doodh and daily rasam.',
    'Mysore Rasam & Haldi Latte',
    true,
    true,
    31
);

-- Product: Guntur Teja Saffron Red Chilli Powder (guntur-teja-chilli-powder)
INSERT INTO public.products (
    id, name, hindi_name, tagline, category_id, description, detailed_story,
    origin_region, harvest_season, aroma_profile, spice_level, badge,
    is_bestseller, is_featured, rating, total_reviews, storage_instructions,
    images, nutrition, ingredients, best_for, cooking_tips, faqs
) VALUES (
    'guntur-teja-chilli-powder',
    'Guntur Teja Saffron Red Chilli Powder',
    'गुंटूर तेजा लाल मिर्च',
    'Bold Heat, Natural Crimson Red, Stem-Free',
    'ground-spices',
    'Crisp, fiery red chillies handpicked from the sundrenched fields of Guntur, Andhra Pradesh. Destemmed by hand and stone-ground with seed-to-flesh ratio calibrated for vibrant red color and rich, lingering warmth.',
    'The fertile black cotton soils of Guntur produce India’s most prized chillies. We select only Grade-A Teja pods dried naturally under the hot Andhra sun, avoiding machine-heat curing that destroys capsaicin and essential oils.',
    'Guntur District, Andhra Pradesh',
    'Spring 2025 Fresh Harvest',
    'Pungent, smoky-fruity, intense fiery warmth with lingering complexity',
    5,
    'Fiery Heat • Pure Crimson',
    true,
    true,
    4.88,
    245,
    'Store in a sealed, dry jar in a cool place. Avoid touching eyes after handling.',
    '{"main":"https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=1000&q=80","packaging":"https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=1000&q=80","rawSpice":"https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=1000&q=80","culinary":"https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1000&q=80"}'::jsonb,
    '{"servingSize":"5g (1 tsp)","calories":15,"totalFat":"0.6g","sodium":"3mg","totalCarbohydrates":"2.8g","dietaryFiber":"1.4g","protein":"0.6g","essentialOils":"SHU 65,000-75,000"}'::jsonb,
    '{"100% Destemmed Guntur Teja Red Chillies (Capsicum annuum)"}'::text[],
    '{"Andhra Chicken Curry","Kolhapuri Gravies","Spicy Biryani Marinades","Pickles & Chutneys"}'::text[],
    '[{"stepTitle":"Oil Bloom","instruction":"Add chilli powder directly to warm oil/ghee for 10 seconds before adding onions to release deep crimson color without burning."}]'::jsonb,
    '[{"question":"Is this blended with Kashmiri chilli or pure Guntur?","answer":"This is 100% unadulterated Guntur Teja. If you prefer milder heat with deep ruby color, explore our Kashmiri Lal Mirch variant."}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    hindi_name = EXCLUDED.hindi_name,
    tagline = EXCLUDED.tagline,
    category_id = EXCLUDED.category_id,
    description = EXCLUDED.description,
    detailed_story = EXCLUDED.detailed_story,
    origin_region = EXCLUDED.origin_region,
    harvest_season = EXCLUDED.harvest_season,
    aroma_profile = EXCLUDED.aroma_profile,
    spice_level = EXCLUDED.spice_level,
    badge = EXCLUDED.badge,
    is_bestseller = EXCLUDED.is_bestseller,
    images = EXCLUDED.images,
    nutrition = EXCLUDED.nutrition,
    ingredients = EXCLUDED.ingredients,
    best_for = EXCLUDED.best_for,
    cooking_tips = EXCLUDED.cooking_tips,
    faqs = EXCLUDED.faqs;

INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('guntur-teja-chilli-powder', '200g Pouch', 160, 195, true, 'pouch')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;
INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('guntur-teja-chilli-powder', '500g Pouch', 340, 410, true, 'pouch')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;
INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('guntur-teja-chilli-powder', '1kg Value Pack', 640, 780, true, 'pack')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;

INSERT INTO public.reviews (product_id, author_name, location, rating, title, comment, dish_cooked, verified, is_approved, helpful_count)
VALUES (
    'guntur-teja-chilli-powder',
    'Kalyan Chakravarthy',
    'Hyderabad, Telangana',
    5,
    'True Andhra spice level! Absolutely uncompromised.',
    'Most store-bought chilli powders are diluted with sawdust or coloring. This has the true pungency and crisp aroma of authentic Andhra kitchens. Superb quality.',
    'Gongura Mutton',
    true,
    true,
    19
);

-- Product: Lucknowi Dum Biryani Potli Masala (lucknowi-biryani-potli-masala)
INSERT INTO public.products (
    id, name, hindi_name, tagline, category_id, description, detailed_story,
    origin_region, harvest_season, aroma_profile, spice_level, badge,
    is_bestseller, is_featured, rating, total_reviews, storage_instructions,
    images, nutrition, ingredients, best_for, cooking_tips, faqs
) VALUES (
    'lucknowi-biryani-potli-masala',
    'Lucknowi Dum Biryani Potli Masala',
    'लखनवी दम बिरयानी मसाला',
    'Royal Awadhi Spice Bouquet with Rose Petals & Star Anise',
    'masalas',
    'An authentic Nawabi secret formulation for royal dum biryani. Packed with wild star anise, dried Kashmiri rose petals, green cardamom, mace, and royal caraway, designed for deep fragrant steam infusion.',
    'Recreated from royal Awadhi dawat recipes, this masala focuses on delicate floral perfumes and deep umami sweetness rather than harsh heat, ensuring every grain of basmati rice absorbs heavenly fragrance.',
    'Lucknow & Kashmir Valley',
    'Autumn 2025 Reserve',
    'Exotic floral rose, sweet mace, aromatic black cardamom, star anise',
    2,
    'Royal Awadhi Recipe',
    true,
    true,
    4.92,
    388,
    'Keep in the airtight glass tin away from steam and humidity.',
    '{"main":"https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1000&q=80","packaging":"https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80","rawSpice":"https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=1000&q=80","culinary":"https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=1000&q=80"}'::jsonb,
    '{"servingSize":"5g (1 tsp)","calories":19,"totalFat":"0.8g","sodium":"3mg","totalCarbohydrates":"2.5g","dietaryFiber":"1.3g","protein":"0.5g"}'::jsonb,
    '{"Kashmiri Dried Rose Petals","Royal Mace (Javitri)","Star Anise","Black Cardamom","Idukki Green Cardamom","Nutmeg","Shahi Jeera","Cubeb Pepper (Kabab Chini)","Fennel Seeds (Saunf)","Cinnamon Bark"}'::text[],
    '{"Awadhi Dum Biryani","Kolkata Mutton Biryani","Yakhni Pulao","Hyderabadi Veg Biryani"}'::text[],
    '[{"stepTitle":"Dum Pot Sealing","instruction":"Sprinkle 1 tbsp over the meat and rice layers along with saffron-infused milk and desi ghee just before sealing the handi with dough."}]'::jsonb,
    '[{"question":"Is this suitable for vegetarian biryanis and pulaos?","answer":"Yes! It creates an ethereal aroma with jackfruit (kathal), mushroom, or paneer dum biryanis."}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    hindi_name = EXCLUDED.hindi_name,
    tagline = EXCLUDED.tagline,
    category_id = EXCLUDED.category_id,
    description = EXCLUDED.description,
    detailed_story = EXCLUDED.detailed_story,
    origin_region = EXCLUDED.origin_region,
    harvest_season = EXCLUDED.harvest_season,
    aroma_profile = EXCLUDED.aroma_profile,
    spice_level = EXCLUDED.spice_level,
    badge = EXCLUDED.badge,
    is_bestseller = EXCLUDED.is_bestseller,
    images = EXCLUDED.images,
    nutrition = EXCLUDED.nutrition,
    ingredients = EXCLUDED.ingredients,
    best_for = EXCLUDED.best_for,
    cooking_tips = EXCLUDED.cooking_tips,
    faqs = EXCLUDED.faqs;

INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('lucknowi-biryani-potli-masala', '100g Pouch', 195, 240, true, 'pouch')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;
INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('lucknowi-biryani-potli-masala', '250g Artisanal Tin', 445, 530, true, 'tin')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;
INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('lucknowi-biryani-potli-masala', '500g Value Pack', 820, 980, true, 'pack')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;

INSERT INTO public.reviews (product_id, author_name, location, rating, title, comment, dish_cooked, verified, is_approved, helpful_count)
VALUES (
    'lucknowi-biryani-potli-masala',
    'Farhan Zaidi',
    'New Delhi',
    5,
    'Fragrance filled the whole house during dum cooking.',
    'The rose petals and kabab chini make all the difference. Reminds me of the biryani we used to eat at old Aminabad wedding feasts.',
    'Dum Gosht Biryani',
    true,
    true,
    54
);

-- Product: Wayanad Malabar Tellicherry Black Peppercorns (550g/l) (tellicherry-black-peppercorns)
INSERT INTO public.products (
    id, name, hindi_name, tagline, category_id, description, detailed_story,
    origin_region, harvest_season, aroma_profile, spice_level, badge,
    is_bestseller, is_featured, rating, total_reviews, storage_instructions,
    images, nutrition, ingredients, best_for, cooking_tips, faqs
) VALUES (
    'tellicherry-black-peppercorns',
    'Wayanad Malabar Tellicherry Black Peppercorns (550g/l)',
    'वायनाड काली मिर्च',
    'Bold 550g/L Density, Sun-Ripened Whole Berries',
    'whole-spices',
    'The King of Spices. Hand-harvested from high-altitude rain forests of Wayanad, Kerala. Vine-ripened until fully plump, naturally sun-cured to lock in rich piperine and citrus-pine resins.',
    'Tellicherry Extra Bold (TGSEB) is the most sought-after black pepper grade on earth. Harvested from the highest vines only when the peppercorn berries begin to blush orange, providing deep fruitiness before fiery kick.',
    'Wayanad High Ranges, Kerala',
    'Winter 2025 Reserve',
    'Bold citrus, crushed cedar, fresh pine, lingering complex warmth',
    4,
    'Estate Reserve • Grade TGSEB',
    true,
    true,
    4.94,
    198,
    'Keep whole in a ceramic grinder or glass jar. Grind fresh for maximum flavour.',
    '{"main":"https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=1000&q=80","packaging":"https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80","rawSpice":"https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=1000&q=80","culinary":"https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=1000&q=80"}'::jsonb,
    '{"servingSize":"2g","calories":6,"totalFat":"0.1g","sodium":"1mg","totalCarbohydrates":"1.3g","dietaryFiber":"0.6g","protein":"0.2g","essentialOils":"3.8% Piperine"}'::jsonb,
    '{"100% Tellicherry Garbled Extra Bold Black Peppercorns (Piper nigrum)"}'::text[],
    '{"Fresh Grinding","Steaks & Kebabs","Pepper Rasam","South Indian Pepper Chicken"}'::text[],
    '[{"stepTitle":"Coarse vs Fine","instruction":"Coarse crush in a stone mortar for South Indian Kozhi Milagu roast; fine grind for European stocks and gravies."}]'::jsonb,
    '[{"question":"Why is Tellicherry pepper considered superior?","answer":"Because berries are left on the vine longer to mature, resulting in larger, more complex essential-oil-dense peppercorns."}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    hindi_name = EXCLUDED.hindi_name,
    tagline = EXCLUDED.tagline,
    category_id = EXCLUDED.category_id,
    description = EXCLUDED.description,
    detailed_story = EXCLUDED.detailed_story,
    origin_region = EXCLUDED.origin_region,
    harvest_season = EXCLUDED.harvest_season,
    aroma_profile = EXCLUDED.aroma_profile,
    spice_level = EXCLUDED.spice_level,
    badge = EXCLUDED.badge,
    is_bestseller = EXCLUDED.is_bestseller,
    images = EXCLUDED.images,
    nutrition = EXCLUDED.nutrition,
    ingredients = EXCLUDED.ingredients,
    best_for = EXCLUDED.best_for,
    cooking_tips = EXCLUDED.cooking_tips,
    faqs = EXCLUDED.faqs;

INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('tellicherry-black-peppercorns', '150g Glass Grinder Jar', 280, 340, true, 'jar')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;
INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('tellicherry-black-peppercorns', '250g Pouch', 390, 480, true, 'pouch')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;
INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('tellicherry-black-peppercorns', '500g Value Pack', 720, 890, true, 'pack')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;

INSERT INTO public.reviews (product_id, author_name, location, rating, title, comment, dish_cooked, verified, is_approved, helpful_count)
VALUES (
    'tellicherry-black-peppercorns',
    'Vikram Sethi',
    'Mumbai, Maharashtra',
    5,
    'Huge peppercorns with incredible citrus bite.',
    'Freshly cracked on hot pasta, eggs, and Indian curries, the fragrance is unbelievable. Nothing like supermarket black pepper.',
    'Black Pepper Chicken Curry',
    true,
    true,
    22
);

-- Product: Idukki Green Cardamom Pods (8mm+ Extra Bold) (idukki-green-cardamom-bold)
INSERT INTO public.products (
    id, name, hindi_name, tagline, category_id, description, detailed_story,
    origin_region, harvest_season, aroma_profile, spice_level, badge,
    is_bestseller, is_featured, rating, total_reviews, storage_instructions,
    images, nutrition, ingredients, best_for, cooking_tips, faqs
) VALUES (
    'idukki-green-cardamom-bold',
    'Idukki Green Cardamom Pods (8mm+ Extra Bold)',
    'इदुक्की हरी इलायची',
    '8mm+ Giant Pods, Sweet Eucalyptus & Pine Fragrance',
    'whole-spices',
    'The undisputed Queen of Spices. Selected exclusively from 8mm+ graded green pods in the misty Cardamom Hills of Idukki. Plump, full of glistening black aromatic seeds packed with cineole oil.',
    'Grown under the natural canopy of evergreen rainforests in the Western Ghats at 1,100m altitude. Harvested by hand during peak ripeness and cured in wood-fired drying chambers to preserve their natural verdant green color.',
    'Idukki Cardamom Hills, Kerala',
    'Winter 2025 Harvest',
    'Sweet floral camphor, minty eucalyptus, fresh honeyed citrus',
    1,
    'Queen of Spices • 8mm+ Graded',
    true,
    true,
    4.96,
    289,
    'Keep in an airtight container away from heat. Shell pods just before using.',
    '{"main":"https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=80","packaging":"https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=1000&q=80","rawSpice":"https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80","culinary":"https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=1000&q=80"}'::jsonb,
    '{"servingSize":"2g","calories":6,"totalFat":"0.1g","sodium":"0mg","totalCarbohydrates":"1.4g","dietaryFiber":"0.6g","protein":"0.2g","essentialOils":"8.5% Cineole Volatile Oil"}'::jsonb,
    '{"100% Hand-Graded 8mm+ Green Cardamom Pods (Elettaria cardamomum)"}'::text[],
    '{"Masala Chai","Kheer & Phirni","Biryani & Pulao Tadka","Indian Sweets"}'::text[],
    '[{"stepTitle":"Chai Infusion","instruction":"Lightly crush 2 pods in mortar and pestle and boil with ginger and tea leaves for 3 minutes for blissful morning chai."}]'::jsonb,
    '[{"question":"Are these chemically bleached to stay green?","answer":"Never. Our pods retain their natural green tint through precision low-heat wood curing only."}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    hindi_name = EXCLUDED.hindi_name,
    tagline = EXCLUDED.tagline,
    category_id = EXCLUDED.category_id,
    description = EXCLUDED.description,
    detailed_story = EXCLUDED.detailed_story,
    origin_region = EXCLUDED.origin_region,
    harvest_season = EXCLUDED.harvest_season,
    aroma_profile = EXCLUDED.aroma_profile,
    spice_level = EXCLUDED.spice_level,
    badge = EXCLUDED.badge,
    is_bestseller = EXCLUDED.is_bestseller,
    images = EXCLUDED.images,
    nutrition = EXCLUDED.nutrition,
    ingredients = EXCLUDED.ingredients,
    best_for = EXCLUDED.best_for,
    cooking_tips = EXCLUDED.cooking_tips,
    faqs = EXCLUDED.faqs;

INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('idukki-green-cardamom-bold', '100g Airtight Tin', 420, 520, true, 'tin')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;
INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('idukki-green-cardamom-bold', '250g Jar Pack', 980, 1200, true, 'jar')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;
INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('idukki-green-cardamom-bold', '500g Connoisseur Pack', 1890, 2350, true, 'pack')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;

INSERT INTO public.reviews (product_id, author_name, location, rating, title, comment, dish_cooked, verified, is_approved, helpful_count)
VALUES (
    'idukki-green-cardamom-bold',
    'Pooja Agarwal',
    'Jaipur, Rajasthan',
    5,
    'Huge pods full of sticky aromatic seeds!',
    'Every single pod is fat and packed with seeds. My morning chai has reached a completely different level of fragrance.',
    'Adrak Elaichi Chai & Badam Halwa',
    true,
    true,
    38
);

-- Product: Kashmir Mogra Saffron (Grade A1 Lacha) (kashmir-mogra-saffron-lacha)
INSERT INTO public.products (
    id, name, hindi_name, tagline, category_id, description, detailed_story,
    origin_region, harvest_season, aroma_profile, spice_level, badge,
    is_bestseller, is_featured, rating, total_reviews, storage_instructions,
    images, nutrition, ingredients, best_for, cooking_tips, faqs
) VALUES (
    'kashmir-mogra-saffron-lacha',
    'Kashmir Mogra Saffron (Grade A1 Lacha)',
    'कश्मीरी मोगरा केसर',
    '100% Pure Pampore Valley Saffron, Deep Crimson Filaments',
    'whole-spices',
    'The golden jewel of Kashmir. Authentic Grade-A1 Mogra saffron hand-plucked from purple Crocus sativus blossoms in the high-altitude plateau of Pampore. Characterized by thick, crimson stigmas with high crocin content.',
    'Pampore’s unique Karewa soil and cool Himalayan air create the world’s most potent saffron. Each gram requires roughly 150 hand-plucked flowers harvested before sunrise and dried gently over willow embers.',
    'Pampore Valley, Kashmir',
    'Autumn 2025 Fresh Harvest',
    'Sweet honeyed hay, metallic earthiness, noble golden perfume',
    1,
    'GI Tagged • Grade A1 Pampore',
    true,
    true,
    4.98,
    215,
    'Store in the supplied airtight acrylic gold jar in a dry, cool cabinet.',
    '{"main":"https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=1000&q=80","packaging":"https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=80","rawSpice":"https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=1000&q=80","culinary":"https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1000&q=80"}'::jsonb,
    '{"servingSize":"10-15 strands","calories":2,"totalFat":"0g","sodium":"0mg","totalCarbohydrates":"0.4g","dietaryFiber":"0.1g","protein":"0.1g","essentialOils":"Crocin > 240 (Grade A1)"}'::jsonb,
    '{"100% Grade A1 Kashmiri Saffron Stigmas (Crocus sativus)"}'::text[],
    '{"Shahi Biryani","Kesar Phirni & Rasmalai","Saffron Milk","Ayurvedic Skin Formulations"}'::text[],
    '[{"stepTitle":"Bloom in Warm Milk","instruction":"Steep 8-10 strands in 2 tablespoons of lukewarm milk or water for 20 minutes before folding into desserts or biryani."}]'::jsonb,
    '[{"question":"How can I test saffron purity at home?","answer":"Pure saffron releases golden-yellow color slowly in water and retains its red thread structure without turning pale white or shedding synthetic dyes."}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    hindi_name = EXCLUDED.hindi_name,
    tagline = EXCLUDED.tagline,
    category_id = EXCLUDED.category_id,
    description = EXCLUDED.description,
    detailed_story = EXCLUDED.detailed_story,
    origin_region = EXCLUDED.origin_region,
    harvest_season = EXCLUDED.harvest_season,
    aroma_profile = EXCLUDED.aroma_profile,
    spice_level = EXCLUDED.spice_level,
    badge = EXCLUDED.badge,
    is_bestseller = EXCLUDED.is_bestseller,
    images = EXCLUDED.images,
    nutrition = EXCLUDED.nutrition,
    ingredients = EXCLUDED.ingredients,
    best_for = EXCLUDED.best_for,
    cooking_tips = EXCLUDED.cooking_tips,
    faqs = EXCLUDED.faqs;

INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('kashmir-mogra-saffron-lacha', '1 Gram Pure Box', 495, 600, true, 'box')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;
INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('kashmir-mogra-saffron-lacha', '2 Grams Royal Tin', 950, 1150, true, 'tin')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;
INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('kashmir-mogra-saffron-lacha', '5 Grams Collector Jar', 2250, 2750, true, 'jar')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;

INSERT INTO public.reviews (product_id, author_name, location, rating, title, comment, dish_cooked, verified, is_approved, helpful_count)
VALUES (
    'kashmir-mogra-saffron-lacha',
    'Sunita Singhania',
    'Kolkata, West Bengal',
    5,
    'Breathtaking quality. Just 5 strands dyed my dessert brilliant gold.',
    'We used it for Diwali sweets and Kesar Pista Kulfi. The aroma is pure heavenly Kashmiri saffron.',
    'Kesar Phirni',
    true,
    true,
    45
);

-- Product: Old Delhi Street Chatpata Chaat Masala (old-delhi-chatpata-chaat-masala)
INSERT INTO public.products (
    id, name, hindi_name, tagline, category_id, description, detailed_story,
    origin_region, harvest_season, aroma_profile, spice_level, badge,
    is_bestseller, is_featured, rating, total_reviews, storage_instructions,
    images, nutrition, ingredients, best_for, cooking_tips, faqs
) VALUES (
    'old-delhi-chatpata-chaat-masala',
    'Old Delhi Street Chatpata Chaat Masala',
    'पुरानी दिल्ली चाट मसाला',
    'Tangy Amchur, Himalayan Kala Namak & Roasted Cumin',
    'masalas',
    'The irresistible soul of Chandni Chowk street food. Handcrafted with sun-dried unpasteurized amchur (green mango powder), volcanic black salt, hing (asafoetida), roasted cumin, and black pepper for the ultimate sweet-sour-tangy punch.',
    'Crafted following secret ratios from Old Delhi spice traders. We slow-toast cumin seeds on clay griddles before blending with rock salt and hand-pounded amchur, creating an instant burst of nostalgia.',
    'Chandni Chowk, Old Delhi',
    'Year-Round Blend',
    'Tangy green mango, pungent mineral black salt, smoky cumin zest',
    3,
    'Street Food Legend',
    true,
    true,
    4.89,
    320,
    'Store tightly closed; natural fruit sugars can absorb humidity if left open.',
    '{"main":"https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=1000&q=80","packaging":"https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80","rawSpice":"https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=1000&q=80","culinary":"https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1000&q=80"}'::jsonb,
    '{"servingSize":"3g","calories":8,"totalFat":"0.2g","sodium":"280mg","totalCarbohydrates":"1.6g","dietaryFiber":"0.5g","protein":"0.3g"}'::jsonb,
    '{"Raw Amchur (Dry Green Mango Powder)","Himalayan Black Salt (Kala Namak)","Slow-Roasted Cumin","Tellicherry Black Pepper","Kabuli Hing (Compounded Asafoetida)","Dry Ginger (Sonth)","Ajwain","Mint Leaves"}'::text[],
    '{"Fruit Chaat","Aloo Tikki","Dahi Vada","Crispy Fries & Popcorn","Salads"}'::text[],
    '[{"stepTitle":"Instant Snack Magic","instruction":"Dust liberally over sliced guavas, cucumbers, boiled eggs, or hot roasted peanuts."}]'::jsonb,
    '[{"question":"Why does it smell sulfurous initially?","answer":"That is the authentic mineral signature of natural Himalayan Black Salt (Kala Namak), which gives street chaat its distinct savory punch."}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    hindi_name = EXCLUDED.hindi_name,
    tagline = EXCLUDED.tagline,
    category_id = EXCLUDED.category_id,
    description = EXCLUDED.description,
    detailed_story = EXCLUDED.detailed_story,
    origin_region = EXCLUDED.origin_region,
    harvest_season = EXCLUDED.harvest_season,
    aroma_profile = EXCLUDED.aroma_profile,
    spice_level = EXCLUDED.spice_level,
    badge = EXCLUDED.badge,
    is_bestseller = EXCLUDED.is_bestseller,
    images = EXCLUDED.images,
    nutrition = EXCLUDED.nutrition,
    ingredients = EXCLUDED.ingredients,
    best_for = EXCLUDED.best_for,
    cooking_tips = EXCLUDED.cooking_tips,
    faqs = EXCLUDED.faqs;

INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('old-delhi-chatpata-chaat-masala', '150g Shaker Tin', 165, 200, true, 'tin')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;
INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('old-delhi-chatpata-chaat-masala', '300g Value Pouch', 290, 350, true, 'pouch')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;
INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('old-delhi-chatpata-chaat-masala', '1kg Bulk Jar', 790, 990, true, 'jar')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;

INSERT INTO public.reviews (product_id, author_name, location, rating, title, comment, dish_cooked, verified, is_approved, helpful_count)
VALUES (
    'old-delhi-chatpata-chaat-masala',
    'Rishi Kapoor',
    'Gurugram, Haryana',
    5,
    'Literally tastes like Delhi street dahi bhalla stalls!',
    'The balance between amchur tang and roasted cumin is phenomenal. I sprinkle it on everything from fruit bowls to toast.',
    'Papdi Chaat & Masala Peanuts',
    true,
    true,
    33
);

-- Product: Amritsari Pindi Chole Khada Masala (amritsari-pindi-chole-masala)
INSERT INTO public.products (
    id, name, hindi_name, tagline, category_id, description, detailed_story,
    origin_region, harvest_season, aroma_profile, spice_level, badge,
    is_bestseller, is_featured, rating, total_reviews, storage_instructions,
    images, nutrition, ingredients, best_for, cooking_tips, faqs
) VALUES (
    'amritsari-pindi-chole-masala',
    'Amritsari Pindi Chole Khada Masala',
    'अमृतसरी पिंडी छोले मसाला',
    'Anardana (Wild Pomegranate), Dry Ginger & Dark Tea Roast',
    'regional-blends',
    'The secret to dark, tangy, rustic Punjabi chole. Infused with sun-dried Himalayan wild anardana (pomegranate seeds), crushed dry ginger, black pepper, and roasted spices for authentic Dhaba-style chickpea curries.',
    'Traditional Amritsari Pindi Chole derives its iconic dark mahogany hue and signature lip-smacking sourness from wild anardana and black cardamom rather than artificial coloring.',
    'Amritsar & Himalayan Foothills',
    'Autumn 2025 Reserve',
    'Tart wild pomegranate, smoky cloves, dry ginger heat, earthy coriander',
    3,
    'Punjab Heritage Blend',
    false,
    true,
    4.87,
    174,
    'Store in an airtight jar in a cool pantry.',
    '{"main":"https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=80","packaging":"https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80","rawSpice":"https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=1000&q=80","culinary":"https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1000&q=80"}'::jsonb,
    '{"servingSize":"5g (1 tsp)","calories":17,"totalFat":"0.6g","sodium":"5mg","totalCarbohydrates":"2.5g","dietaryFiber":"1.2g","protein":"0.5g"}'::jsonb,
    '{"Wild Himalayan Anardana","Kashmiri Dry Ginger (Sonth)","Black Cardamom","Coriander Seeds","Cloves","Kasuri Methi (Nagaur)","Black Pepper","Cumin Seeds","Cinnamon Bark"}'::text[],
    '{"Amritsari Kulcha Chole","Pindi Chana","Bhatura Curry","Black Chickpea Tadka"}'::text[],
    '[{"stepTitle":"The Dhaba Trick","instruction":"Boil chickpeas with a small tea bag for dark color, then simmer with 2 tbsp of this masala in desi ghee without onions for authentic dry Pindi style."}]'::jsonb,
    '[{"question":"Do I need to add separate amchur or tamarind?","answer":"No! The high concentration of wild Himalayan anardana provides all the natural tartness needed."}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    hindi_name = EXCLUDED.hindi_name,
    tagline = EXCLUDED.tagline,
    category_id = EXCLUDED.category_id,
    description = EXCLUDED.description,
    detailed_story = EXCLUDED.detailed_story,
    origin_region = EXCLUDED.origin_region,
    harvest_season = EXCLUDED.harvest_season,
    aroma_profile = EXCLUDED.aroma_profile,
    spice_level = EXCLUDED.spice_level,
    badge = EXCLUDED.badge,
    is_bestseller = EXCLUDED.is_bestseller,
    images = EXCLUDED.images,
    nutrition = EXCLUDED.nutrition,
    ingredients = EXCLUDED.ingredients,
    best_for = EXCLUDED.best_for,
    cooking_tips = EXCLUDED.cooking_tips,
    faqs = EXCLUDED.faqs;

INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('amritsari-pindi-chole-masala', '150g Pouch', 175, 210, true, 'pouch')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;
INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('amritsari-pindi-chole-masala', '300g Jar', 320, 390, true, 'jar')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;
INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('amritsari-pindi-chole-masala', '1kg Pack', 890, 1100, true, 'pack')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;

INSERT INTO public.reviews (product_id, author_name, location, rating, title, comment, dish_cooked, verified, is_approved, helpful_count)
VALUES (
    'amritsari-pindi-chole-masala',
    'Jasmeet Kaur',
    'Chandigarh',
    5,
    'Tastes just like Amritsar Bharawan Da Dhaba!',
    'The anardana crunch and sourness is so genuine. Made bhature chole on Sunday and the whole family was thrilled.',
    'Amritsari Pindi Chole & Bhature',
    true,
    true,
    28
);

-- Product: Bengal Heritage Panch Phoron 5-Spice Whole Blend (bengal-panch-phoron-blend)
INSERT INTO public.products (
    id, name, hindi_name, tagline, category_id, description, detailed_story,
    origin_region, harvest_season, aroma_profile, spice_level, badge,
    is_bestseller, is_featured, rating, total_reviews, storage_instructions,
    images, nutrition, ingredients, best_for, cooking_tips, faqs
) VALUES (
    'bengal-panch-phoron-blend',
    'Bengal Heritage Panch Phoron 5-Spice Whole Blend',
    'पांच फोड़न साबुत मसाला',
    'Equal-Part Whole Seed Blend (Cumin, Brown Mustard, Fenugreek, Fennel, Nigella)',
    'regional-blends',
    'The soul of Eastern Indian cuisine. An equal-ratio harmonious blend of five whole seeds: Cumin (Jeera), Brown Mustard (Rai), Fenugreek (Methi), Sweet Fennel (Saunf), and Black Nigella (Kalonji).',
    'Used exclusively as a whole-seed tempering (tadka) in hot mustard oil, where the five distinct botanical seeds release a symphony of bittersweet, nutty, and licorice-like aromatics.',
    'West Bengal & Odisha',
    'Spring 2025 Fresh Crop',
    'Nutty mustard, bittersweet fenugreek, anise sweetness, herbaceous nigella',
    2,
    'Eastern India Classic',
    false,
    true,
    4.85,
    142,
    'Store whole in a cool, dry spice jar.',
    '{"main":"https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=1000&q=80","packaging":"https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80","rawSpice":"https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=1000&q=80","culinary":"https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=80"}'::jsonb,
    '{"servingSize":"3g","calories":12,"totalFat":"0.5g","sodium":"2mg","totalCarbohydrates":"1.8g","dietaryFiber":"0.9g","protein":"0.5g"}'::jsonb,
    '{"Cumin Seeds (Jeera)","Brown Mustard Seeds (Rai)","Fenugreek Seeds (Methi)","Fennel Seeds (Mouri/Saunf)","Nigella Seeds (Kalonji)"}'::text[],
    '{"Bengali Sukto & Dal","Aloo Posto","Fish Mustard Curry (Macher Jhol)","Tomato Khejur Chutney"}'::text[],
    '[{"stepTitle":"Spluttering Technique","instruction":"Heat pure mustard oil until lightly smoking, reduce flame, and drop 1 tsp of Panch Phoron for 15 seconds until seeds crackle and release their aroma."}]'::jsonb,
    '[{"question":"Should this be ground into powder?","answer":"Traditionally no. Panch Phoron is meant to be tempered as whole seeds in hot oil or ghee to impart subtle crunch and distinct aromatic layers."}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    hindi_name = EXCLUDED.hindi_name,
    tagline = EXCLUDED.tagline,
    category_id = EXCLUDED.category_id,
    description = EXCLUDED.description,
    detailed_story = EXCLUDED.detailed_story,
    origin_region = EXCLUDED.origin_region,
    harvest_season = EXCLUDED.harvest_season,
    aroma_profile = EXCLUDED.aroma_profile,
    spice_level = EXCLUDED.spice_level,
    badge = EXCLUDED.badge,
    is_bestseller = EXCLUDED.is_bestseller,
    images = EXCLUDED.images,
    nutrition = EXCLUDED.nutrition,
    ingredients = EXCLUDED.ingredients,
    best_for = EXCLUDED.best_for,
    cooking_tips = EXCLUDED.cooking_tips,
    faqs = EXCLUDED.faqs;

INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('bengal-panch-phoron-blend', '150g Pouch', 130, 160, true, 'pouch')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;
INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('bengal-panch-phoron-blend', '300g Tin', 240, 299, true, 'tin')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;
INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('bengal-panch-phoron-blend', '1kg Pantry Sack', 650, 800, true, 'sack')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;

INSERT INTO public.reviews (product_id, author_name, location, rating, title, comment, dish_cooked, verified, is_approved, helpful_count)
VALUES (
    'bengal-panch-phoron-blend',
    'Debolina Mukherjee',
    'Kolkata, West Bengal',
    5,
    'Freshly harvested clean seeds with zero dirt or dust.',
    'The fennel is sweet, the kalonji is fragrant, and the ratio is spot on. Perfect for my Sunday Macher Jhol.',
    'Macher Jhol & Labra',
    true,
    true,
    20
);

-- Product: Chettinad Heritage Pepper Curry Roast Masala (chettinad-pepper-roast-masala)
INSERT INTO public.products (
    id, name, hindi_name, tagline, category_id, description, detailed_story,
    origin_region, harvest_season, aroma_profile, spice_level, badge,
    is_bestseller, is_featured, rating, total_reviews, storage_instructions,
    images, nutrition, ingredients, best_for, cooking_tips, faqs
) VALUES (
    'chettinad-pepper-roast-masala',
    'Chettinad Heritage Pepper Curry Roast Masala',
    'चेट्टीनाड काली मिर्च मसाला',
    'Dry-Roasted Spices with Star Anise, Stone Flower & Curry Leaves',
    'regional-blends',
    'The fiery, complex heart of Tamil Nadu’s Chettiar culinary dynasty. Roasted whole spices blended with Tellicherry black pepper, Marathi Moggu (kapok buds), Dagad Phool (stone flower), and crisp curry leaves.',
    'The seafaring Chettiar merchants traveled the spice routes of Southeast Asia and Ceylon, blending local South Indian herbs with exotic spices to create one of India’s most aromatic curry traditions.',
    'Chettinad Region, Tamil Nadu',
    'Winter 2025 Reserve',
    'Crushed black pepper, roasted coconut, stone flower musk, toasted coriander',
    4,
    'Chettiar Legacy',
    false,
    true,
    4.91,
    210,
    'Store in an airtight jar in a cool, dry place.',
    '{"main":"https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1000&q=80","packaging":"https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=1000&q=80","rawSpice":"https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=1000&q=80","culinary":"https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80"}'::jsonb,
    '{"servingSize":"5g (1 tsp)","calories":18,"totalFat":"0.7g","sodium":"4mg","totalCarbohydrates":"2.6g","dietaryFiber":"1.3g","protein":"0.6g"}'::jsonb,
    '{"Tellicherry Black Pepper","Dagad Phool (Stone Flower)","Marathi Moggu (Kapok Buds)","Star Anise","Dry Roasted Coriander","Fennel Seeds","Cumin Seeds","Curry Leaves (Karuveppilai)","Red Chillies"}'::text[],
    '{"Chettinad Chicken Pepper Fry","Mushroom Chukka","Chettinad Egg Roast","Prawn Masala"}'::text[],
    '[{"stepTitle":"Shallow Roast","instruction":"Coat parboiled mushrooms or chicken in ginger-garlic paste and 2 tsp of Chettinad masala; pan-roast in coconut oil with fresh curry leaves till caramelized."}]'::jsonb,
    '[{"question":"Is this very spicy?","answer":"It is robust and peppery rather than burning hot, with stone flower and fennel tempering the black pepper warmth."}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    hindi_name = EXCLUDED.hindi_name,
    tagline = EXCLUDED.tagline,
    category_id = EXCLUDED.category_id,
    description = EXCLUDED.description,
    detailed_story = EXCLUDED.detailed_story,
    origin_region = EXCLUDED.origin_region,
    harvest_season = EXCLUDED.harvest_season,
    aroma_profile = EXCLUDED.aroma_profile,
    spice_level = EXCLUDED.spice_level,
    badge = EXCLUDED.badge,
    is_bestseller = EXCLUDED.is_bestseller,
    images = EXCLUDED.images,
    nutrition = EXCLUDED.nutrition,
    ingredients = EXCLUDED.ingredients,
    best_for = EXCLUDED.best_for,
    cooking_tips = EXCLUDED.cooking_tips,
    faqs = EXCLUDED.faqs;

INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('chettinad-pepper-roast-masala', '100g Pouch', 180, 220, true, 'pouch')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;
INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('chettinad-pepper-roast-masala', '250g Jar', 410, 490, true, 'jar')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;
INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('chettinad-pepper-roast-masala', '500g Pack', 760, 920, true, 'pack')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;

INSERT INTO public.reviews (product_id, author_name, location, rating, title, comment, dish_cooked, verified, is_approved, helpful_count)
VALUES (
    'chettinad-pepper-roast-masala',
    'Siddharth Natarajan',
    'Coimbatore, Tamil Nadu',
    5,
    'Authentic stone flower and marathi moggu flavors!',
    'Most commercial brands omit stone flower because it is expensive. Zaika includes the real deal. Chicken chukka came out restaurant level.',
    'Chettinad Kozhi Chukka',
    true,
    true,
    36
);

-- Product: Tandoori Tikka Smoky Marinade Masala (tandoori-tikka-smoky-marinade)
INSERT INTO public.products (
    id, name, hindi_name, tagline, category_id, description, detailed_story,
    origin_region, harvest_season, aroma_profile, spice_level, badge,
    is_bestseller, is_featured, rating, total_reviews, storage_instructions,
    images, nutrition, ingredients, best_for, cooking_tips, faqs
) VALUES (
    'tandoori-tikka-smoky-marinade',
    'Tandoori Tikka Smoky Marinade Masala',
    'तंदूरी टिक्का स्मोकी मसाला',
    'Smoked Kashmiri Chillies, Kasoori Methi & Mustard Oil Infusion',
    'masalas',
    'Restaurant-grade smoky tandoori marinade powder. Crafted with vibrant non-pungent Kashmiri mirch for natural ruby red color, roasted Kasuri methi from Nagaur, and crushed black cardamom for authentic charcoal grill aroma.',
    'Formulated to adhere perfectly to paneer, chicken, tofu, and vegetables when whisked with hung curd and cold-pressed mustard oil, producing a charred, succulent crust in standard home ovens or air fryers.',
    'Nagaur, Rajasthan & Kashmir',
    'Autumn 2025 Reserve',
    'Charred smoke, dried fenugreek herb, sweet pepper, warm ginger-garlic',
    3,
    'Charcoal Smoke Notes',
    false,
    true,
    4.88,
    185,
    'Store in an airtight container away from heat.',
    '{"main":"https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=1000&q=80","packaging":"https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=1000&q=80","rawSpice":"https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=1000&q=80","culinary":"https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1000&q=80"}'::jsonb,
    '{"servingSize":"5g (1 tsp)","calories":16,"totalFat":"0.5g","sodium":"110mg","totalCarbohydrates":"2.4g","dietaryFiber":"1.1g","protein":"0.6g"}'::jsonb,
    '{"Kashmiri Degi Mirch (Color & Mild Heat)","Nagauri Kasuri Methi (Crushed)","Black Cardamom","Dry Ginger (Sonth)","Garlic Powder","Black Salt","Roasted Cumin","Coriander"}'::text[],
    '{"Paneer Tikka","Tandoori Chicken","Soya Chaap Tikka","Roasted Cauliflower"}'::text[],
    '[{"stepTitle":"Master Marinade","instruction":"Whisk 2 tbsp masala with 1/2 cup hung Greek yogurt, 1 tbsp raw mustard oil, and 1 tsp lemon juice. Marinate for 1 hour before grilling at 220°C."}]'::jsonb,
    '[{"question":"Does this contain synthetic red dye #40?","answer":"Absolutely not. The deep crimson color is 100% natural from high-capsanthin Kashmiri red chilli."}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    hindi_name = EXCLUDED.hindi_name,
    tagline = EXCLUDED.tagline,
    category_id = EXCLUDED.category_id,
    description = EXCLUDED.description,
    detailed_story = EXCLUDED.detailed_story,
    origin_region = EXCLUDED.origin_region,
    harvest_season = EXCLUDED.harvest_season,
    aroma_profile = EXCLUDED.aroma_profile,
    spice_level = EXCLUDED.spice_level,
    badge = EXCLUDED.badge,
    is_bestseller = EXCLUDED.is_bestseller,
    images = EXCLUDED.images,
    nutrition = EXCLUDED.nutrition,
    ingredients = EXCLUDED.ingredients,
    best_for = EXCLUDED.best_for,
    cooking_tips = EXCLUDED.cooking_tips,
    faqs = EXCLUDED.faqs;

INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('tandoori-tikka-smoky-marinade', '150g Pouch', 170, 210, true, 'pouch')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;
INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('tandoori-tikka-smoky-marinade', '300g Tin', 320, 395, true, 'tin')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;
INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('tandoori-tikka-smoky-marinade', '1kg Catering Pack', 850, 1050, true, 'pack')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;

INSERT INTO public.reviews (product_id, author_name, location, rating, title, comment, dish_cooked, verified, is_approved, helpful_count)
VALUES (
    'tandoori-tikka-smoky-marinade',
    'Arjun Mehra',
    'Delhi NCR',
    5,
    'Air fryer paneer tikka tasted like an authentic dhaba!',
    'The kasuri methi fragrance when this bakes is unreal. No red food dye all over your fingers, just pure clean spices.',
    'Air Fryer Paneer Tikka',
    true,
    true,
    26
);

-- Product: Kitchen King Heritage Everyday Curry Masala (kitchen-king-everyday-masala)
INSERT INTO public.products (
    id, name, hindi_name, tagline, category_id, description, detailed_story,
    origin_region, harvest_season, aroma_profile, spice_level, badge,
    is_bestseller, is_featured, rating, total_reviews, storage_instructions,
    images, nutrition, ingredients, best_for, cooking_tips, faqs
) VALUES (
    'kitchen-king-everyday-masala',
    'Kitchen King Heritage Everyday Curry Masala',
    'किचन किंग सर्वगुण मसाला',
    'Master Blend of 21 Botanicals for Homestyle Gravies',
    'masalas',
    'The versatile all-purpose kitchen hero. Balanced with 21 whole herbs and spices including roasted coriander, cumin, dry ginger, turmeric, cardamom, and fenugreek to elevate any everyday vegetable or lentil preparation.',
    'Designed for effortless daily cooking. One spoonful adds balanced depth, golden color, and rich homestyle aroma without needing five different individual spice jars.',
    'Rajasthan & Gujarat Farms',
    'Year-Round Fresh Milling',
    'Balanced coriander zest, warm turmeric, sweet fennel, subtle cumin',
    2,
    'Daily Kitchen Hero',
    true,
    true,
    4.86,
    290,
    'Store in an airtight container.',
    '{"main":"https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80","packaging":"https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=1000&q=80","rawSpice":"https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=1000&q=80","culinary":"https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1000&q=80"}'::jsonb,
    '{"servingSize":"5g (1 tsp)","calories":16,"totalFat":"0.5g","sodium":"3mg","totalCarbohydrates":"2.5g","dietaryFiber":"1.2g","protein":"0.5g"}'::jsonb,
    '{"Coriander","Cumin","Turmeric","Black Pepper","Dry Mango (Amchur)","Kasuri Methi","Dry Ginger","Fennel Seeds","Green Cardamom","Nutmeg","Cinnamon","Cloves"}'::text[],
    '{"Mixed Vegetable Curry","Aloo Gobi","Dal Tadka","Paneer Bhurji","Matar Mushroom"}'::text[],
    '[{"stepTitle":"Daily Gravy Rule","instruction":"Add 1 heaped teaspoon with pureed tomatoes and onions while sautéing to build a fragrant base for any vegetable."}]'::jsonb,
    '[{"question":"Is this spicy enough for children?","answer":"Yes, it is mildly spiced and very aromatic, ideal for family cooking."}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    hindi_name = EXCLUDED.hindi_name,
    tagline = EXCLUDED.tagline,
    category_id = EXCLUDED.category_id,
    description = EXCLUDED.description,
    detailed_story = EXCLUDED.detailed_story,
    origin_region = EXCLUDED.origin_region,
    harvest_season = EXCLUDED.harvest_season,
    aroma_profile = EXCLUDED.aroma_profile,
    spice_level = EXCLUDED.spice_level,
    badge = EXCLUDED.badge,
    is_bestseller = EXCLUDED.is_bestseller,
    images = EXCLUDED.images,
    nutrition = EXCLUDED.nutrition,
    ingredients = EXCLUDED.ingredients,
    best_for = EXCLUDED.best_for,
    cooking_tips = EXCLUDED.cooking_tips,
    faqs = EXCLUDED.faqs;

INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('kitchen-king-everyday-masala', '150g Pouch', 145, 180, true, 'pouch')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;
INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('kitchen-king-everyday-masala', '500g Jar', 390, 480, true, 'jar')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;
INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('kitchen-king-everyday-masala', '1kg Value Pack', 720, 890, true, 'pack')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;

INSERT INTO public.reviews (product_id, author_name, location, rating, title, comment, dish_cooked, verified, is_approved, helpful_count)
VALUES (
    'kitchen-king-everyday-masala',
    'Shalini Verma',
    'Indore, Madhya Pradesh',
    5,
    'The only all-rounder masala our family uses now.',
    'Takes away all the guesswork. My everyday aloo matar and paneer bhurji taste like my mother cooked them.',
    'Aloo Matar & Paneer Bhurji',
    true,
    true,
    31
);

-- Product: The Daily Tadka Trio Essential Bundle (daily-tadka-trio-bundle)
INSERT INTO public.products (
    id, name, hindi_name, tagline, category_id, description, detailed_story,
    origin_region, harvest_season, aroma_profile, spice_level, badge,
    is_bestseller, is_featured, rating, total_reviews, storage_instructions,
    images, nutrition, ingredients, best_for, cooking_tips, faqs
) VALUES (
    'daily-tadka-trio-bundle',
    'The Daily Tadka Trio Essential Bundle',
    'दैनिक तड़का त्रिमूर्ति पैक',
    'Cumin (Jeera) + Brown Mustard (Rai) + Kashmiri Mirch (Save 20%)',
    'combos',
    'The foundation of every great Indian home kitchen. Includes 250g Malabar Cumin Seeds, 250g Rajasthan Small Mustard Seeds, and 200g Kashmiri Mild Red Chilli Powder in resealable stay-fresh pouches.',
    'We bundled the three daily essentials every culinary home uses twice a day, sourced from single-origin growers and tested for maximum essential oil freshness at a special bundle discount.',
    'Rajasthan, Gujarat & Kashmir',
    'Spring 2025 Fresh Harvest',
    'Toasty cumin, pungent mustard crackle, sweet ruby pepper',
    2,
    'Save 20% • Trio Pack',
    true,
    true,
    4.93,
    162,
    'Store in airtight jars.',
    '{"main":"https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=1000&q=80","packaging":"https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80","rawSpice":"https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=1000&q=80","culinary":"https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=1000&q=80"}'::jsonb,
    '{"servingSize":"5g","calories":16,"totalFat":"0.6g","sodium":"3mg","totalCarbohydrates":"2.2g","dietaryFiber":"1.1g","protein":"0.6g"}'::jsonb,
    '{"Whole Cumin Seeds (250g)","Whole Small Mustard Seeds (250g)","Stone-Ground Kashmiri Red Chilli Powder (200g)"}'::text[],
    '{"Daily Dal Tadka","Jeera Rice","Vegetable Sabzi","Tempered Raita"}'::text[],
    '[{"stepTitle":"Tadka Order","instruction":"Heat ghee -> Add mustard seeds until they pop -> Add cumin seeds -> Add Kashmiri mirch at the very end before quenching with dal."}]'::jsonb,
    '[{"question":"What is included in the package?","answer":"Three separate 250g/200g nitrogen-sealed pouches packed in our kraft gift sleeve."}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    hindi_name = EXCLUDED.hindi_name,
    tagline = EXCLUDED.tagline,
    category_id = EXCLUDED.category_id,
    description = EXCLUDED.description,
    detailed_story = EXCLUDED.detailed_story,
    origin_region = EXCLUDED.origin_region,
    harvest_season = EXCLUDED.harvest_season,
    aroma_profile = EXCLUDED.aroma_profile,
    spice_level = EXCLUDED.spice_level,
    badge = EXCLUDED.badge,
    is_bestseller = EXCLUDED.is_bestseller,
    images = EXCLUDED.images,
    nutrition = EXCLUDED.nutrition,
    ingredients = EXCLUDED.ingredients,
    best_for = EXCLUDED.best_for,
    cooking_tips = EXCLUDED.cooking_tips,
    faqs = EXCLUDED.faqs;

INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('daily-tadka-trio-bundle', 'Standard Trio (700g Total)', 440, 550, true, 'bundle')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;
INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('daily-tadka-trio-bundle', 'Family Reserve (1.4kg Total)', 820, 1050, true, 'bundle')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;

INSERT INTO public.reviews (product_id, author_name, location, rating, title, comment, dish_cooked, verified, is_approved, helpful_count)
VALUES (
    'daily-tadka-trio-bundle',
    'Nandita Rao',
    'Mysuru, Karnataka',
    5,
    'Such high quality daily staples!',
    'The jeera has an intense earthy aroma when it hits ghee. Great savings on the combo.',
    'Tadka Dal & Jeera Pulao',
    true,
    true,
    17
);

-- Product: Master Biryani & Royal Curry Connoisseur Bundle (master-biryani-curry-combo)
INSERT INTO public.products (
    id, name, hindi_name, tagline, category_id, description, detailed_story,
    origin_region, harvest_season, aroma_profile, spice_level, badge,
    is_bestseller, is_featured, rating, total_reviews, storage_instructions,
    images, nutrition, ingredients, best_for, cooking_tips, faqs
) VALUES (
    'master-biryani-curry-combo',
    'Master Biryani & Royal Curry Connoisseur Bundle',
    'शाही बिरयानी एवं करी कॉम्बो',
    'Lucknowi Biryani Masala + Shahi Garam Masala + 1g Pure Saffron (Save 25%)',
    'combos',
    'The ultimate royal feast creator. Includes 250g Lucknowi Dum Biryani Masala, 250g Royal Shahi Garam Masala, and 1g Grade-A1 Pampore Kashmir Mogra Saffron in our collector brass tin.',
    'Everything you need to host unforgettable festive dinners and Awadhi banquets at home. Includes our signature recipe book with step-by-step master chef techniques.',
    'Kashmir, Kerala & Lucknow',
    'Autumn 2025 Reserve',
    'Royal saffron, fragrant rose, toasted cloves, sweet mace',
    3,
    'Save 25% • Connoisseur Pack',
    true,
    true,
    4.97,
    188,
    'Store in a cool, dry place.',
    '{"main":"https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1000&q=80","packaging":"https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=80","rawSpice":"https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=1000&q=80","culinary":"https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=1000&q=80"}'::jsonb,
    '{"servingSize":"5g","calories":18,"totalFat":"0.7g","sodium":"4mg","totalCarbohydrates":"2.4g","dietaryFiber":"1.2g","protein":"0.6g"}'::jsonb,
    '{"Lucknowi Dum Biryani Masala (250g Tin)","Royal Shahi Garam Masala (250g Tin)","Kashmir Mogra Saffron (1g Acrylic Jar)","Master Chef Recipe Booklet"}'::text[],
    '{"Festive Dum Biryani","Shahi Paneer","Mutton Rogan Josh","Dawat Dinners"}'::text[],
    '[{"stepTitle":"Royal Dum Technique","instruction":"Follow our included recipe card for the 4-layer dum infusion ratio."}]'::jsonb,
    '[{"question":"Does this come with recipe instructions?","answer":"Yes! An embossed physical culinary guide booklet is included inside every bundle."}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    hindi_name = EXCLUDED.hindi_name,
    tagline = EXCLUDED.tagline,
    category_id = EXCLUDED.category_id,
    description = EXCLUDED.description,
    detailed_story = EXCLUDED.detailed_story,
    origin_region = EXCLUDED.origin_region,
    harvest_season = EXCLUDED.harvest_season,
    aroma_profile = EXCLUDED.aroma_profile,
    spice_level = EXCLUDED.spice_level,
    badge = EXCLUDED.badge,
    is_bestseller = EXCLUDED.is_bestseller,
    images = EXCLUDED.images,
    nutrition = EXCLUDED.nutrition,
    ingredients = EXCLUDED.ingredients,
    best_for = EXCLUDED.best_for,
    cooking_tips = EXCLUDED.cooking_tips,
    faqs = EXCLUDED.faqs;

INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('master-biryani-curry-combo', 'Complete Master Set (500g + 1g)', 1020, 1360, true, 'bundle')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;

INSERT INTO public.reviews (product_id, author_name, location, rating, title, comment, dish_cooked, verified, is_approved, helpful_count)
VALUES (
    'master-biryani-curry-combo',
    'Sameer Trivedi',
    'Ahmedabad, Gujarat',
    5,
    'Cooked for 12 guests and everyone was in awe.',
    'The aroma of the saffron and Lucknowi masala together during the dum steam opening was pure magic.',
    'Awadhi Veg Biryani & Paneer Korma',
    true,
    true,
    41
);

-- Product: The Rajwada Royal Spice Keepsake Chest (Set of 6) (royal-rajwada-spice-gift-chest)
INSERT INTO public.products (
    id, name, hindi_name, tagline, category_id, description, detailed_story,
    origin_region, harvest_season, aroma_profile, spice_level, badge,
    is_bestseller, is_featured, rating, total_reviews, storage_instructions,
    images, nutrition, ingredients, best_for, cooking_tips, faqs
) VALUES (
    'royal-rajwada-spice-gift-chest',
    'The Rajwada Royal Spice Keepsake Chest (Set of 6)',
    'राजवाड़ा शाही उपहार संदूक',
    'Handcrafted Brass-Accented Wooden Chest with 6 Reserve Spices & Brass Spoon',
    'gift-boxes',
    'A tribute to the royal culinary vaults of India. A solid sheesham wooden chest with handcrafted brass latches containing 6 artisanal spice glass jars: Royal Shahi Garam Masala, Salem Turmeric, Tellicherry Black Pepper, Idukki Green Cardamom, Guntur Red Chilli, and Kashmiri Mogra Saffron (1g), accompanied by a hand-carved vintage brass spice measuring spoon.',
    'Designed for wedding celebrations, corporate milestone gifts, housewarmings, and discerning home chefs who appreciate the pinnacle of Indian culinary heritage.',
    'Pan-India Artisanal Collectible',
    'Limited Edition Heritage Release',
    'The complete royal aromatic spectrum of India',
    3,
    'Luxury Collector Edition',
    true,
    true,
    4.99,
    124,
    'Keep in the wooden chest.',
    '{"main":"https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=80","packaging":"https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80","rawSpice":"https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=1000&q=80","culinary":"https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1000&q=80"}'::jsonb,
    '{"servingSize":"Assorted","calories":15,"totalFat":"0.5g","sodium":"3mg","totalCarbohydrates":"2.5g","dietaryFiber":"1.2g","protein":"0.5g"}'::jsonb,
    '{"Royal Shahi Garam Masala (100g Jar)","Salem High-Curcumin Turmeric (120g Jar)","Tellicherry Black Pepper (120g Jar)","Idukki 8mm+ Green Cardamom (80g Jar)","Guntur Teja Saffron Chilli (100g Jar)","Kashmiri Mogra Saffron (1g Gold Jar)","Handcrafted Brass Spice Spoon","Velvet-Lined Keepsake Wooden Chest"}'::text[],
    '{"Luxury Gifting","Wedding Favors","Gourmet Kitchen Keepsake","Festive Celebrations"}'::text[],
    '[{"stepTitle":"Keepsake Utility","instruction":"The brass jars and hand-carved spoon are designed to be reused for generations as your everyday spice sanctuary."}]'::jsonb,
    '[{"question":"Can you include a personalized gift note?","answer":"Yes! During checkout, simply write your custom greeting in the gift note box and we will handwrite it on gold-embossed paper."}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    hindi_name = EXCLUDED.hindi_name,
    tagline = EXCLUDED.tagline,
    category_id = EXCLUDED.category_id,
    description = EXCLUDED.description,
    detailed_story = EXCLUDED.detailed_story,
    origin_region = EXCLUDED.origin_region,
    harvest_season = EXCLUDED.harvest_season,
    aroma_profile = EXCLUDED.aroma_profile,
    spice_level = EXCLUDED.spice_level,
    badge = EXCLUDED.badge,
    is_bestseller = EXCLUDED.is_bestseller,
    images = EXCLUDED.images,
    nutrition = EXCLUDED.nutrition,
    ingredients = EXCLUDED.ingredients,
    best_for = EXCLUDED.best_for,
    cooking_tips = EXCLUDED.cooking_tips,
    faqs = EXCLUDED.faqs;

INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('royal-rajwada-spice-gift-chest', 'Standard Royal Chest (6 Spices + Brass Spoon)', 2190, 2850, true, 'chest')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;
INSERT INTO public.product_variants (product_id, weight, price, mrp, in_stock, unit)
VALUES ('royal-rajwada-spice-gift-chest', 'Grand Imperial Chest (8 Spices + Brass Masala Dabba)', 3490, 4400, true, 'chest')
ON CONFLICT (product_id, weight) DO UPDATE SET
    price = EXCLUDED.price,
    mrp = EXCLUDED.mrp,
    in_stock = EXCLUDED.in_stock;

INSERT INTO public.reviews (product_id, author_name, location, rating, title, comment, dish_cooked, verified, is_approved, helpful_count)
VALUES (
    'royal-rajwada-spice-gift-chest',
    'Sanjana Oberoi',
    'Mumbai, Maharashtra',
    5,
    'Ordered 15 sets for Diwali corporate gifts—simply breathtaking!',
    'The wooden box craftsmanship, the brass spoon, and the heavenly fragrance when opening the lid impressed every single recipient.',
    '',
    true,
    true,
    52
);

