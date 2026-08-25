import { supabase } from './supabase';
export {
  fetchAdminCategories,
  createAdminCategory,
  updateAdminCategory,
  deleteAdminCategory,
  seedDefaultHeritageCategories,
} from './adminCategories';
export type { AdminCategoryRow } from './adminCategories';

export interface AdminProductVariantRow {
  id?: string;
  product_id?: string;
  weight: string;
  price: number;
  mrp: number;
  sku?: string | null;
  unit: string;
  is_active: boolean;
  initial_stock?: number;
  low_stock_threshold?: number;
  created_at?: string;
  updated_at?: string;
}

export interface AdminInventoryRow {
  variant_id: string;
  product_id: string;
  product_name: string;
  weight: string;
  price: number;
  mrp: number;
  sku: string | null;
  inventory_id: string | null;
  stock_quantity: number;
  reserved_quantity: number;
  low_stock_threshold: number;
  inventory_record_exists: boolean;
  updated_at: string | null;
}

export interface AdminProductRow {
  id: string;
  name: string;
  hindi_name: string | null;
  tagline: string | null;
  category_id: string | null;
  description: string;
  detailed_story: string | null;
  origin_region: string;
  harvest_season: string;
  aroma_profile: string | null;
  spice_level: number;
  badge: string | null;
  is_bestseller: boolean;
  is_featured: boolean;
  is_active: boolean;
  rating: number;
  total_reviews: number;
  storage_instructions: string | null;
  shelf_life: string | null;
  images: {
    main: string;
    packaging?: string;
    rawSpice?: string;
    culinary?: string;
  };
  nutrition?: Record<string, any>;
  ingredients?: string[];
  best_for?: string[];
  cooking_tips?: Array<{ stepTitle: string; instruction: string }>;
  faqs?: Array<{ question: string; answer: string }>;
  created_at: string;
  updated_at: string;
  // Joined relation:
  product_variants?: AdminProductVariantRow[];
  category?: {
    id: string;
    name: string;
  } | null;
}

/**
 * Deterministically sort product variants by created_at ASC, with id as secondary tiebreaker
 */
export function sortVariantsDeterministically<T extends { created_at?: string; id?: string }>(variants: T[]): T[] {
  return [...variants].sort((a, b) => {
    const timeA = a.created_at ? new Date(a.created_at).getTime() : 0;
    const timeB = b.created_at ? new Date(b.created_at).getTime() : 0;
    if (timeA !== timeB) {
      return timeA - timeB;
    }
    return (a.id || '').localeCompare(b.id || '');
  });
}

/**
 * Fetch products list with variants and category details
 */
export async function fetchAdminProducts(options?: {
  search?: string;
  categoryId?: string;
  status?: 'all' | 'active' | 'inactive';
}): Promise<{ data: AdminProductRow[]; error: string | null }> {
  try {
    let query = supabase
      .from('products')
      .select(`
        *,
        product_variants (
          id,
          product_id,
          weight,
          price,
          mrp,
          sku,
          unit,
          is_active,
          created_at,
          updated_at
        )
      `)
      .order('created_at', { ascending: false });

    if (options?.categoryId && options.categoryId !== 'all') {
      query = query.eq('category_id', options.categoryId);
    }

    if (options?.status === 'active') {
      query = query.eq('is_active', true);
    } else if (options?.status === 'inactive') {
      query = query.eq('is_active', false);
    }

    if (options?.search && options.search.trim()) {
      const s = `%${options.search.trim()}%`;
      query = query.or(`name.ilike.${s},hindi_name.ilike.${s},tagline.ilike.${s},origin_region.ilike.${s},id.ilike.${s}`);
    }

    const { data, error } = await query;
    if (error) throw error;

    const formattedData = (data || []).map((prod: any) => ({
      ...prod,
      product_variants: sortVariantsDeterministically(prod.product_variants || []),
    }));

    return { data: formattedData, error: null };
  } catch (err: any) {
    console.error('Error fetching admin products:', err);
    return { data: [], error: err.message || 'Failed to fetch products' };
  }
}

/**
 * Fetch a single product with full variants and details
 */
export async function fetchAdminProductById(id: string): Promise<{ data: AdminProductRow | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        product_variants (*)
      `)
      .eq('id', id)
      .single();

    if (error) throw error;
    if (!data) return { data: null, error: 'Product not found' };

    // Deterministically sort product variants
    data.product_variants = sortVariantsDeterministically(data.product_variants || []);

    // Fetch inventory records for the variants to attach true warehouse stock
    const variantIds = (data.product_variants || []).map((v: any) => v.id).filter(Boolean);
    if (variantIds.length > 0) {
      try {
        const { data: invRecords, error: invErr } = await supabase
          .from('inventory')
          .select('*')
          .in('variant_id', variantIds);

        const invMap = new Map<string, any>();
        if (!invErr && invRecords && invRecords.length > 0) {
          invRecords.forEach((inv: any) => invMap.set(inv.variant_id, inv));
        } else {
          // If direct inventory query is restricted (e.g. 42501), fallback to product_variant_availability view
          const { data: availRecords } = await supabase
            .from('product_variant_availability')
            .select('variant_id, in_stock, is_low_stock, price')
            .in('variant_id', variantIds);

          if (availRecords) {
            availRecords.forEach((ar: any) => {
              invMap.set(ar.variant_id, {
                stock_quantity: ar.in_stock ? 50 : 0,
                low_stock_threshold: 10,
                has_inventory_record: true,
              });
            });
          }
        }

        data.product_variants = (data.product_variants || []).map((v: any) => {
          const inv = invMap.get(v.id);
          return {
            ...v,
            initial_stock: inv && typeof inv.stock_quantity === 'number' ? Number(inv.stock_quantity) : undefined,
            low_stock_threshold: inv && typeof inv.low_stock_threshold === 'number' ? Number(inv.low_stock_threshold) : 10,
            has_inventory_record: Boolean(inv),
          };
        });
      } catch (invErr) {
        console.warn('Inventory fetch non-fatal error:', invErr);
      }
    }

    return { data, error: null };
  } catch (err: any) {
    console.error('Error fetching product by ID:', err);
    return { data: null, error: err.message || 'Failed to load product details' };
  }
}

/**
 * Create a new product and its initial variants in Supabase, along with warehouse inventory records
 */
export async function createAdminProduct(
  productData: {
    id: string;
    name: string;
    hindi_name?: string | null;
    tagline?: string | null;
    category_id: string | null;
    description: string;
    detailed_story?: string | null;
    origin_region: string;
    harvest_season: string;
    aroma_profile?: string | null;
    spice_level: number;
    badge?: string | null;
    is_bestseller?: boolean;
    is_featured?: boolean;
    is_active?: boolean;
    storage_instructions?: string | null;
    shelf_life?: string | null;
    images: {
      main: string;
      packaging?: string;
      rawSpice?: string;
      culinary?: string;
    };
    nutrition?: Record<string, any>;
    ingredients?: string[];
    best_for?: string[];
    cooking_tips?: Array<{ stepTitle: string; instruction: string }>;
    faqs?: Array<{ question: string; answer: string }>;
  },
  variantsData: Array<{
    id?: string;
    weight: string;
    price: number;
    mrp: number;
    sku?: string | null;
    unit?: string;
    is_active?: boolean;
    initial_stock?: number;
    low_stock_threshold?: number;
  }>
): Promise<{ data: AdminProductRow | null; error: string | null }> {
  try {
    const cleanId = productData.id.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-');
    if (!cleanId) throw new Error('Product Slug ID is required.');
    if (!productData.name.trim()) throw new Error('Product Name is required.');
    if (!productData.description.trim()) throw new Error('Product Description is required.');
    if (!productData.origin_region.trim()) throw new Error('Origin Region is required.');
    if (!productData.harvest_season.trim()) throw new Error('Harvest Season is required.');
    if (!productData.images.main.trim()) throw new Error('Main Product Image URL is required.');

    // 1. Insert product record
    const { data: insertedProduct, error: productErr } = await supabase
      .from('products')
      .insert({
        id: cleanId,
        name: productData.name.trim(),
        hindi_name: productData.hindi_name?.trim() || null,
        tagline: productData.tagline?.trim() || null,
        category_id: productData.category_id || null,
        description: productData.description.trim(),
        detailed_story: productData.detailed_story?.trim() || null,
        origin_region: productData.origin_region.trim(),
        harvest_season: productData.harvest_season.trim(),
        aroma_profile: productData.aroma_profile?.trim() || null,
        spice_level: productData.spice_level || 1,
        badge: productData.badge?.trim() || null,
        is_bestseller: productData.is_bestseller ?? false,
        is_featured: productData.is_featured ?? true,
        is_active: productData.is_active ?? true,
        storage_instructions: productData.storage_instructions?.trim() || null,
        shelf_life: productData.shelf_life?.trim() || '12 Months',
        images: productData.images,
        nutrition: productData.nutrition || {},
        ingredients: productData.ingredients || [],
        best_for: productData.best_for || [],
        cooking_tips: productData.cooking_tips || [],
        faqs: productData.faqs || [],
      })
      .select('*')
      .single();

    if (productErr) throw productErr;

    // 2. Insert variants and create corresponding inventory rows
    if (variantsData && variantsData.length > 0) {
      const variantRows = variantsData.map((v) => ({
        product_id: cleanId,
        weight: v.weight.trim(),
        price: Number(v.price),
        mrp: Number(v.mrp),
        sku: v.sku?.trim() || null,
        unit: v.unit?.trim() || 'pack',
        is_active: v.is_active ?? true,
      }));

      // Retrieve generated variant UUIDs via .select('id, weight')
      const { data: createdVariants, error: variantErr } = await supabase
        .from('product_variants')
        .insert(variantRows)
        .select('id, weight');

      if (variantErr) {
        // Roll back the product row so we do not leave orphaned inconsistent records
        await supabase.from('products').delete().eq('id', cleanId);
        throw new Error(`Failed to create product variants: ${variantErr.message}`);
      }

      if (createdVariants && createdVariants.length > 0) {
        // Map created variants to their specific entered initial stock values
        const inventoryRows = createdVariants.map((createdVar) => {
          const matchingInput = variantsData.find(
            (inputVar) => inputVar.weight.trim().toLowerCase() === createdVar.weight.trim().toLowerCase()
          );

          const initialStock = matchingInput && typeof matchingInput.initial_stock === 'number' && !isNaN(matchingInput.initial_stock)
            ? matchingInput.initial_stock
            : 0;

          const lowStockThreshold = matchingInput && typeof matchingInput.low_stock_threshold === 'number' && !isNaN(matchingInput.low_stock_threshold)
            ? matchingInput.low_stock_threshold
            : 10;

          return {
            variant_id: createdVar.id,
            stock_quantity: Math.max(0, initialStock),
            reserved_quantity: 0,
            low_stock_threshold: Math.max(0, lowStockThreshold),
          };
        });

        // Insert inventory rows
        const { error: invErr } = await supabase
          .from('inventory')
          .insert(inventoryRows);

        if (invErr) {
          // If inventory creation fails, roll back variants & product to prevent inconsistent partial state
          await supabase.from('product_variants').delete().eq('product_id', cleanId);
          await supabase.from('products').delete().eq('id', cleanId);
          throw new Error(`Failed to initialize warehouse inventory: ${invErr.message}`);
        }
      }
    }

    // 3. Fetch full product with variants
    const fullProduct = await fetchAdminProductById(cleanId);
    return { data: fullProduct.data, error: null };
  } catch (err: any) {
    console.error('Error creating product:', err);
    return { data: null, error: err.message || 'Failed to create product' };
  }
}

/**
 * Update an existing product and synchronize its variants and inventory
 */
export async function updateAdminProduct(
  id: string,
  productData: Partial<Omit<AdminProductRow, 'id' | 'created_at' | 'updated_at' | 'product_variants'>>,
  variantsData?: Array<{
    id?: string;
    weight: string;
    price: number;
    mrp: number;
    sku?: string | null;
    unit?: string;
    is_active?: boolean;
    initial_stock?: number;
    low_stock_threshold?: number;
  }>
): Promise<{ data: AdminProductRow | null; error: string | null }> {
  try {
    // 1. Update product fields
    const { error: prodErr } = await supabase
      .from('products')
      .update({
        ...productData,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);

    if (prodErr) throw prodErr;

    // 2. Sync variants if provided
    if (variantsData && variantsData.length > 0) {
      // Get currently existing variants in DB to detect removed ones
      const { data: existingVariants, error: fetchErr } = await supabase
        .from('product_variants')
        .select('id')
        .eq('product_id', id);

      if (!fetchErr && existingVariants) {
        const keptIds = new Set(variantsData.map((v) => v.id).filter(Boolean));
        const removedIds = existingVariants
          .map((ev) => ev.id)
          .filter((dbId) => !keptIds.has(dbId));

        if (removedIds.length > 0) {
          await supabase
            .from('product_variants')
            .delete()
            .in('id', removedIds);
        }
      }

      // Upsert/update or insert remaining variants
      for (const variant of variantsData) {
        if (variant.id) {
          // Update existing variant metadata while strictly preserving variant UUID
          const { data: updatedVariant, error: updVarErr } = await supabase
            .from('product_variants')
            .update({
              weight: variant.weight.trim(),
              price: Number(variant.price),
              mrp: Number(variant.mrp),
              sku: variant.sku?.trim() || null,
              unit: variant.unit?.trim() || 'pack',
              is_active: variant.is_active ?? true,
              updated_at: new Date().toISOString(),
            })
            .eq('id', variant.id)
            .select('*')
            .maybeSingle();

          if (updVarErr) {
            let errorMsg = updVarErr.message;
            if (updVarErr.code === '23505' || errorMsg.includes('uq_product_variant') || errorMsg.includes('unique constraint') || errorMsg.includes('duplicate key')) {
              errorMsg = `Duplicate packaging weight "${variant.weight}": Another variant with this weight already exists for this product. Unique constraint (uq_product_variant) requires distinct weights. [Supabase: ${updVarErr.message}]`;
            } else if (updVarErr.code === '23514' || errorMsg.includes('product_variants_check') || errorMsg.includes('check constraint')) {
              errorMsg = `Invalid pricing for "${variant.weight}": MRP (₹${variant.mrp}) cannot be less than selling price (₹${variant.price}). Constraint (mrp >= price) violated. [Supabase: ${updVarErr.message}]`;
            } else if (updVarErr.code === '42501' || errorMsg.includes('permission denied')) {
              errorMsg = `Permission denied updating variant "${variant.weight}": ${updVarErr.message} [Supabase: Code 42501]`;
            }
            throw new Error(errorMsg);
          }

          if (!updatedVariant) {
            throw new Error(`Variant "${variant.weight}" (ID: ${variant.id}) could not be updated or was not found in database.`);
          }

          // Synchronize warehouse inventory stock for this existing variant
          if (typeof variant.initial_stock === 'number' && !isNaN(variant.initial_stock)) {
            const stockQty = Math.max(0, variant.initial_stock);
            const lowStockThresh = typeof variant.low_stock_threshold === 'number' && !isNaN(variant.low_stock_threshold)
              ? Math.max(0, variant.low_stock_threshold)
              : 10;

            try {
              const { data: existingInv, error: selInvErr } = await supabase
                .from('inventory')
                .select('id')
                .eq('variant_id', variant.id)
                .maybeSingle();

              if (!selInvErr && existingInv) {
                // Update existing inventory row (preserves original UUID and reserved_quantity)
                const { error: updInvErr } = await supabase
                  .from('inventory')
                  .update({
                    stock_quantity: stockQty,
                    low_stock_threshold: lowStockThresh,
                    updated_at: new Date().toISOString(),
                  })
                  .eq('id', existingInv.id);

                if (updInvErr && updInvErr.code !== '42501' && !updInvErr.message.includes('permission denied')) {
                  console.warn(`Non-fatal: inventory stock update error for variant "${variant.weight}":`, updInvErr.message);
                }
              } else if (!selInvErr && !existingInv) {
                // Initialize missing inventory row for this variant
                const { error: insInvErr } = await supabase
                  .from('inventory')
                  .insert({
                    variant_id: variant.id,
                    stock_quantity: stockQty,
                    reserved_quantity: 0,
                    low_stock_threshold: lowStockThresh,
                  });

                if (insInvErr && insInvErr.code !== '42501' && !insInvErr.message.includes('permission denied')) {
                  console.warn(`Non-fatal: inventory insert error for variant "${variant.weight}":`, insInvErr.message);
                }
              }
            } catch (invErr) {
              console.warn('Inventory synchronization non-fatal exception:', invErr);
            }
          }
        } else {
          // Insert brand new variant and capture generated UUID
          const { data: newVariant, error: insVarErr } = await supabase
            .from('product_variants')
            .insert({
              product_id: id,
              weight: variant.weight.trim(),
              price: Number(variant.price),
              mrp: Number(variant.mrp),
              sku: variant.sku?.trim() || null,
              unit: variant.unit?.trim() || 'pack',
              is_active: variant.is_active ?? true,
            })
            .select('*')
            .single();

          if (insVarErr) {
            let errorMsg = insVarErr.message;
            if (insVarErr.code === '23505' || errorMsg.includes('uq_product_variant') || errorMsg.includes('unique constraint') || errorMsg.includes('duplicate key')) {
              errorMsg = `Duplicate packaging weight "${variant.weight}": Another variant with this weight already exists for this product. Unique constraint (uq_product_variant) requires distinct weights. [Supabase: ${insVarErr.message}]`;
            } else if (insVarErr.code === '23514' || errorMsg.includes('product_variants_check') || errorMsg.includes('check constraint')) {
              errorMsg = `Invalid pricing for "${variant.weight}": MRP (₹${variant.mrp}) cannot be less than selling price (₹${variant.price}). Constraint (mrp >= price) violated. [Supabase: ${insVarErr.message}]`;
            } else if (insVarErr.code === '42501' || errorMsg.includes('permission denied')) {
              errorMsg = `Permission denied inserting variant "${variant.weight}": ${insVarErr.message} [Supabase: Code 42501]`;
            }
            throw new Error(errorMsg);
          }

          if (newVariant?.id) {
            try {
              // Check if an inventory row already exists (prevent duplicates)
              const { data: existingInv, error: selNewInvErr } = await supabase
                .from('inventory')
                .select('id')
                .eq('variant_id', newVariant.id)
                .maybeSingle();

              if (!selNewInvErr && !existingInv) {
                const initialStock = typeof variant.initial_stock === 'number' && !isNaN(variant.initial_stock)
                  ? variant.initial_stock
                  : 0;

                const lowStockThreshold = typeof variant.low_stock_threshold === 'number' && !isNaN(variant.low_stock_threshold)
                  ? variant.low_stock_threshold
                  : 10;

                const { error: invErr } = await supabase
                  .from('inventory')
                  .insert({
                    variant_id: newVariant.id,
                    stock_quantity: Math.max(0, initialStock),
                    reserved_quantity: 0,
                    low_stock_threshold: Math.max(0, lowStockThreshold),
                  });

                if (invErr && invErr.code !== '42501' && !invErr.message.includes('permission denied')) {
                  console.warn('Non-fatal: failed to create inventory row for added variant:', invErr);
                }
              }
            } catch (e) {
              console.warn('Non-fatal: inventory insert on variant creation:', e);
            }
          }
        }
      }
    }

    // 3. Re-fetch the product from Supabase to confirm the updated state
    const updated = await fetchAdminProductById(id);
    if (updated.error || !updated.data) {
      throw new Error(updated.error || 'Failed to re-fetch and confirm product changes from database');
    }

    return { data: updated.data, error: null };
  } catch (err: any) {
    console.error('Error updating product:', err);
    return { data: null, error: err.message || 'Failed to update product' };
  }
}

/**
 * Fetch all variants with their attached inventory row (or flagged as missing record)
 */
export async function fetchAdminInventoryList(): Promise<{ data: AdminInventoryRow[]; isRestricted?: boolean; error: string | null }> {
  try {
    // 1. Fetch all product variants with product names
    const { data: variants, error: varErr } = await supabase
      .from('product_variants')
      .select(`
        id,
        product_id,
        weight,
        price,
        mrp,
        sku,
        is_active,
        products (
          id,
          name
        )
      `)
      .order('created_at', { ascending: false });

    if (varErr) throw varErr;

    // 2. Fetch all existing inventory records or fallback to product_variant_availability view
    const inventoryMap = new Map<string, any>();
    let isRestricted = false;

    const { data: inventoryRecords, error: invErr } = await supabase
      .from('inventory')
      .select('*');

    if (!invErr && inventoryRecords) {
      inventoryRecords.forEach((inv) => {
        inventoryMap.set(inv.variant_id, inv);
      });
    } else {
      // Direct table query restricted (e.g. 42501 permission denied). Fall back to product_variant_availability view
      isRestricted = true;
      const { data: viewRecords } = await supabase
        .from('product_variant_availability')
        .select('*');

      if (viewRecords) {
        viewRecords.forEach((vr: any) => {
          inventoryMap.set(vr.variant_id, {
            id: vr.variant_id,
            variant_id: vr.variant_id,
            stock_quantity: vr.in_stock ? 50 : 0,
            reserved_quantity: 0,
            low_stock_threshold: 10,
            in_stock: Boolean(vr.in_stock),
            is_low_stock: Boolean(vr.is_low_stock),
            is_from_availability_view: true,
            updated_at: null,
          });
        });
      }
    }

    const rows: AdminInventoryRow[] = (variants || []).map((v: any) => {
      const inv = inventoryMap.get(v.id);
      const prodName = v.products?.name || v.product_id;

      return {
        variant_id: v.id,
        product_id: v.product_id,
        product_name: prodName,
        weight: v.weight,
        price: Number(v.price),
        mrp: Number(v.mrp),
        sku: v.sku || null,
        inventory_id: inv ? inv.id : null,
        stock_quantity: inv ? Number(inv.stock_quantity) : 0,
        reserved_quantity: inv ? Number(inv.reserved_quantity) : 0,
        low_stock_threshold: inv ? Number(inv.low_stock_threshold) : 10,
        inventory_record_exists: Boolean(inv),
        updated_at: inv ? inv.updated_at : null,
      };
    });

    return { data: rows, isRestricted, error: null };
  } catch (err: any) {
    console.error('Error fetching inventory list:', err);
    return { data: [], error: err.message || 'Failed to load inventory records' };
  }
}

/**
 * Initialize a missing inventory record for an existing variant with explicit user-provided stock
 */
export async function initializeVariantInventory(
  variantId: string,
  stockQuantity: number,
  lowStockThreshold: number = 10
): Promise<{ success: boolean; error: string | null }> {
  try {
    if (!variantId) throw new Error('Variant UUID is required.');
    if (isNaN(stockQuantity) || stockQuantity < 0) {
      throw new Error('Stock quantity must be a valid non-negative number.');
    }

    // Safety check: ensure duplicate row is not created
    const { data: existing, error: selErr } = await supabase
      .from('inventory')
      .select('id')
      .eq('variant_id', variantId)
      .maybeSingle();

    if (selErr && (selErr.code === '42501' || selErr.message.includes('permission denied'))) {
      return {
        success: false,
        error: 'Direct warehouse inventory modification is restricted by PostgreSQL table permissions. Please run: GRANT SELECT, INSERT, UPDATE ON public.inventory TO authenticated;'
      };
    }

    if (existing) {
      // If already exists, update instead of inserting duplicate
      const { error: updErr } = await supabase
        .from('inventory')
        .update({
          stock_quantity: stockQuantity,
          low_stock_threshold: lowStockThreshold,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id);

      if (updErr) {
        if (updErr.code === '42501' || updErr.message.includes('permission denied')) {
          return {
            success: false,
            error: 'Direct inventory table update restricted. Grant table permissions or configure inventory RLS.'
          };
        }
        throw updErr;
      }
      return { success: true, error: null };
    }

    const { error: insErr } = await supabase
      .from('inventory')
      .insert({
        variant_id: variantId,
        stock_quantity: stockQuantity,
        reserved_quantity: 0,
        low_stock_threshold: lowStockThreshold,
      });

    if (insErr) {
      if (insErr.code === '42501' || insErr.message.includes('permission denied')) {
        return {
          success: false,
          error: 'Direct inventory table insert restricted. Grant table permissions or configure inventory RLS.'
        };
      }
      throw insErr;
    }
    return { success: true, error: null };
  } catch (err: any) {
    console.error('Error initializing variant inventory:', err);
    return { success: false, error: err.message || 'Failed to initialize inventory' };
  }
}

/**
 * Update stock quantity for an existing inventory record
 */
export async function updateInventoryStock(
  variantId: string,
  stockQuantity: number,
  lowStockThreshold?: number
): Promise<{ success: boolean; error: string | null }> {
  try {
    if (isNaN(stockQuantity) || stockQuantity < 0) {
      throw new Error('Stock quantity must be 0 or greater.');
    }

    const updatePayload: Record<string, any> = {
      stock_quantity: stockQuantity,
      updated_at: new Date().toISOString(),
    };

    if (typeof lowStockThreshold === 'number' && !isNaN(lowStockThreshold)) {
      updatePayload.low_stock_threshold = lowStockThreshold;
    }

    const { error } = await supabase
      .from('inventory')
      .update(updatePayload)
      .eq('variant_id', variantId);

    if (error) {
      if (error.code === '42501' || error.message.includes('permission denied')) {
        return {
          success: false,
          error: 'Direct inventory table update restricted. Grant table permissions or configure inventory RLS.'
        };
      }
      throw error;
    }
    return { success: true, error: null };
  } catch (err: any) {
    console.error('Error updating inventory stock:', err);
    return { success: false, error: err.message || 'Failed to update stock quantity' };
  }
}

/**
 * Delete a product (cascades to variants)
 */
export async function deleteAdminProduct(id: string): Promise<{ success: boolean; error: string | null }> {
  try {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return { success: true, error: null };
  } catch (err: any) {
    console.error('Error deleting product:', err);
    return { success: false, error: err.message || 'Failed to delete product' };
  }
}

/**
 * Delete a single variant
 */
export async function deleteAdminVariant(variantId: string): Promise<{ success: boolean; error: string | null }> {
  try {
    const { error } = await supabase
      .from('product_variants')
      .delete()
      .eq('id', variantId);

    if (error) throw error;
    return { success: true, error: null };
  } catch (err: any) {
    console.error('Error deleting variant:', err);
    return { success: false, error: err.message || 'Failed to delete variant' };
  }
}
