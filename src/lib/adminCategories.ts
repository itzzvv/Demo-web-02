import { supabase } from './supabase';
import { CATEGORIES } from '../data/products';

export interface AdminCategoryRow {
  id: string;
  name: string;
  hindi_name?: string | null;
  description?: string | null;
  image_url?: string | null;
  item_count?: number;
  live_product_count?: number;
  display_order?: number;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

/**
 * Fetch all categories from live Supabase public.categories
 * Enriches each category with the exact count of products assigned to it.
 */
export async function fetchAdminCategories(): Promise<{ data: AdminCategoryRow[]; error: string | null }> {
  try {
    const { data: categories, error: catError } = await supabase
      .from('categories')
      .select('*')
      .order('display_order', { ascending: true })
      .order('name', { ascending: true });

    if (catError) throw catError;

    // Fetch product counts per category to show accurate live count
    const { data: products, error: prodError } = await supabase
      .from('products')
      .select('category_id');

    const countMap: Record<string, number> = {};
    if (!prodError && products) {
      for (const p of products) {
        if (p.category_id) {
          countMap[p.category_id] = (countMap[p.category_id] || 0) + 1;
        }
      }
    }

    const enrichedCategories: AdminCategoryRow[] = (categories || []).map((cat) => {
      const liveCount = countMap[cat.id] ?? (cat.item_count ?? 0);
      return {
        ...cat,
        live_product_count: liveCount,
      };
    });

    return { data: enrichedCategories, error: null };
  } catch (err: any) {
    console.error('Error fetching admin categories:', err);
    return { data: [], error: err.message || 'Failed to fetch categories from database.' };
  }
}

/**
 * Create a new category in public.categories
 */
export async function createAdminCategory(payload: {
  id: string;
  name: string;
  hindi_name?: string | null;
  description?: string | null;
  image_url?: string | null;
  display_order?: number;
  is_active?: boolean;
}): Promise<{ data: AdminCategoryRow | null; error: string | null }> {
  try {
    const cleanId = payload.id.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-');
    if (!cleanId) throw new Error('Category Slug ID is required.');
    if (!payload.name.trim()) throw new Error('Category Name is required.');

    const insertPayload = {
      id: cleanId,
      name: payload.name.trim(),
      hindi_name: payload.hindi_name?.trim() || null,
      description: payload.description?.trim() || null,
      image_url: payload.image_url?.trim() || null,
      display_order: Number.isFinite(payload.display_order) ? Math.max(0, payload.display_order!) : 0,
      is_active: payload.is_active ?? true,
      item_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('categories')
      .insert(insertPayload)
      .select('*')
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (err: any) {
    console.error('Error creating category:', err);
    return { data: null, error: err.message || 'Failed to create category' };
  }
}

/**
 * Update an existing category in public.categories
 */
export async function updateAdminCategory(
  id: string,
  payload: Partial<Omit<AdminCategoryRow, 'id' | 'created_at' | 'updated_at' | 'live_product_count'>>
): Promise<{ data: AdminCategoryRow | null; error: string | null }> {
  try {
    const updateData: Record<string, any> = {
      ...payload,
      updated_at: new Date().toISOString(),
    };

    if (updateData.name) {
      updateData.name = updateData.name.trim();
    }
    if (updateData.hindi_name !== undefined) {
      updateData.hindi_name = updateData.hindi_name?.trim() || null;
    }
    if (updateData.description !== undefined) {
      updateData.description = updateData.description?.trim() || null;
    }
    if (updateData.image_url !== undefined) {
      updateData.image_url = updateData.image_url?.trim() || null;
    }
    if (updateData.display_order !== undefined) {
      updateData.display_order = Number.isFinite(updateData.display_order)
        ? Math.max(0, updateData.display_order)
        : 0;
    }

    const { data, error } = await supabase
      .from('categories')
      .update(updateData)
      .eq('id', id)
      .select('*')
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (err: any) {
    console.error('Error updating category:', err);
    return { data: null, error: err.message || 'Failed to update category' };
  }
}

/**
 * Safely delete a category if no products reference it
 */
export async function deleteAdminCategory(id: string): Promise<{ success: boolean; error: string | null }> {
  try {
    // Check foreign-key usage in public.products
    const { count, error: countErr } = await supabase
      .from('products')
      .select('id', { count: 'exact', head: true })
      .eq('category_id', id);

    if (countErr) throw countErr;
    if (count && count > 0) {
      throw new Error(
        `Cannot delete category: ${count} product(s) are currently assigned to it. Please reassign or delete those products first, or deactivate this category instead.`
      );
    }

    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return { success: true, error: null };
  } catch (err: any) {
    console.error('Error deleting category:', err);
    return { success: false, error: err.message || 'Failed to delete category' };
  }
}

/**
 * Seed initial Zaika Heritage categories into public.categories if table is empty
 */
export async function seedDefaultHeritageCategories(): Promise<{ success: boolean; count: number; error: string | null }> {
  try {
    // Filter out the pseudo 'all' category
    const heritageCategories = CATEGORIES.filter((c) => c.id !== 'all').map((c, index) => ({
      id: c.id,
      name: c.name,
      hindi_name: c.hindiName || null,
      description: c.description || null,
      image_url: c.image || null,
      item_count: c.itemCount || 0,
      display_order: (index + 1) * 10,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }));

    const { data, error } = await supabase
      .from('categories')
      .upsert(heritageCategories, { onConflict: 'id' })
      .select('*');

    if (error) throw error;
    return { success: true, count: data?.length || heritageCategories.length, error: null };
  } catch (err: any) {
    console.error('Error seeding default categories:', err);
    return { success: false, count: 0, error: err.message || 'Failed to seed default categories' };
  }
}
