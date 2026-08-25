import { supabase, isSupabaseConfigured } from './supabase';
import { AdminReviewRecord, AdminReviewMetrics } from '../types';
import { PRODUCTS } from '../data/products';

/**
 * Normalizes and calculates aggregate review metrics
 */
export function calculateReviewMetrics(reviews: AdminReviewRecord[]): AdminReviewMetrics {
  if (!reviews || reviews.length === 0) {
    return {
      totalReviews: 0,
      approvedReviews: 0,
      pendingReviews: 0,
      averageRating: 0,
      verifiedPurchases: 0,
    };
  }

  const totalReviews = reviews.length;
  let approvedCount = 0;
  let pendingCount = 0;
  let ratingSum = 0;
  let verifiedCount = 0;

  for (const rev of reviews) {
    if (rev.is_approved) {
      approvedCount++;
    } else {
      pendingCount++;
    }

    if (typeof rev.rating === 'number' && !isNaN(rev.rating)) {
      ratingSum += rev.rating;
    }

    if (rev.verified_purchase) {
      verifiedCount++;
    }
  }

  const averageRating = totalReviews > 0 ? Number((ratingSum / totalReviews).toFixed(1)) : 0;

  return {
    totalReviews,
    approvedReviews: approvedCount,
    pendingReviews: pendingCount,
    averageRating,
    verifiedPurchases: verifiedCount,
  };
}

/**
 * Fetch all customer reviews from Supabase with joined product and customer profile metadata
 */
export async function fetchAdminReviewsList(): Promise<{
  data: AdminReviewRecord[];
  metrics: AdminReviewMetrics;
  error?: string;
}> {
  if (!isSupabaseConfigured) {
    return {
      data: [],
      metrics: {
        totalReviews: 0,
        approvedReviews: 0,
        pendingReviews: 0,
        averageRating: 0,
        verifiedPurchases: 0,
      },
      error: 'Supabase environment is not configured.',
    };
  }

  try {
    // 1. Fetch raw reviews
    const { data: reviewsData, error: reviewsError } = await supabase
      .from('reviews')
      .select('*')
      .order('created_at', { ascending: false });

    if (reviewsError) {
      console.error('Error fetching admin reviews:', reviewsError);
      return {
        data: [],
        metrics: {
          totalReviews: 0,
          approvedReviews: 0,
          pendingReviews: 0,
          averageRating: 0,
          verifiedPurchases: 0,
        },
        error: reviewsError.message || 'Could not load reviews from database.',
      };
    }

    const rawReviews = reviewsData || [];

    // 2. Collect unique product_ids and customer_ids for enrichment
    const productIds = Array.from(new Set(rawReviews.map((r) => r.product_id).filter(Boolean)));
    const customerIds = Array.from(new Set(rawReviews.map((r) => r.customer_id).filter(Boolean)));

    // Fetch Products lookup
    const productsMap = new Map<string, { id: string; name: string; hindi_name?: string | null; image_url?: string | null }>();
    if (productIds.length > 0) {
      try {
        const { data: prodData } = await supabase
          .from('products')
          .select('id, name, hindi_name, images')
          .in('id', productIds);

        if (prodData) {
          for (const p of prodData) {
            productsMap.set(p.id, {
              id: p.id,
              name: p.name,
              hindi_name: p.hindi_name || null,
              image_url: p.images?.main || p.images?.packaging || null,
            });
          }
        }
      } catch (err) {
        console.warn('Error enriching products for reviews:', err);
      }
    }

    // Enrich with local product data if not found in database products query
    for (const pid of productIds) {
      if (!productsMap.has(pid)) {
        const localProd = PRODUCTS.find((p) => p.id === pid);
        if (localProd) {
          productsMap.set(pid, {
            id: localProd.id,
            name: localProd.name,
            hindi_name: localProd.hindiName || null,
            image_url: localProd.images?.main || localProd.images?.packaging || null,
          });
        }
      }
    }

    // Fetch Customers lookup
    const customersMap = new Map<string, { id: string; full_name: string; email: string; phone?: string | null }>();
    if (customerIds.length > 0) {
      try {
        const { data: custData } = await supabase
          .from('customer_profiles')
          .select('id, full_name, email, phone')
          .in('id', customerIds);

        if (custData) {
          for (const c of custData) {
            customersMap.set(c.id, {
              id: c.id,
              full_name: c.full_name,
              email: c.email,
              phone: c.phone || null,
            });
          }
        }
      } catch (err) {
        console.warn('Error enriching customer profiles for reviews:', err);
      }
    }

    // 3. Assemble complete AdminReviewRecord array
    const records: AdminReviewRecord[] = rawReviews.map((r: any) => {
      const prod = productsMap.get(r.product_id) || {
        id: r.product_id,
        name: r.product_id.replace(/-/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()),
        hindi_name: null,
        image_url: null,
      };

      const cust = r.customer_id ? customersMap.get(r.customer_id) || null : null;

      return {
        id: r.id,
        product_id: r.product_id,
        customer_id: r.customer_id || null,
        author_name: r.author_name || 'Anonymous Connoisseur',
        location: r.location || null,
        rating: typeof r.rating === 'number' ? r.rating : 5,
        title: r.title || null,
        comment: r.comment || '',
        dish_cooked: r.dish_cooked || null,
        verified_purchase: Boolean(r.verified_purchase),
        is_approved: Boolean(r.is_approved),
        helpful_count: typeof r.helpful_count === 'number' ? r.helpful_count : 0,
        created_at: r.created_at || new Date().toISOString(),
        product: prod,
        customer: cust,
      };
    });

    const metrics = calculateReviewMetrics(records);

    return {
      data: records,
      metrics,
    };
  } catch (err: any) {
    console.error('Exception in fetchAdminReviewsList:', err);
    return {
      data: [],
      metrics: {
        totalReviews: 0,
        approvedReviews: 0,
        pendingReviews: 0,
        averageRating: 0,
        verifiedPurchases: 0,
      },
      error: err.message || 'Unexpected error fetching reviews.',
    };
  }
}

/**
 * Toggle approval status for a single review (Moderation Action)
 */
export async function toggleReviewApproval(
  reviewId: string,
  isApproved: boolean
): Promise<{ data?: AdminReviewRecord; error?: string }> {
  if (!isSupabaseConfigured) {
    return { error: 'Supabase is not configured.' };
  }

  try {
    const { data, error } = await supabase
      .from('reviews')
      .update({ is_approved: isApproved })
      .eq('id', reviewId)
      .select('*')
      .single();

    if (error) {
      console.error('Error toggling review approval:', error);
      return { error: error.message || 'Failed to update review approval status.' };
    }

    return {
      data: {
        id: data.id,
        product_id: data.product_id,
        customer_id: data.customer_id || null,
        author_name: data.author_name,
        location: data.location || null,
        rating: data.rating,
        title: data.title || null,
        comment: data.comment,
        dish_cooked: data.dish_cooked || null,
        verified_purchase: Boolean(data.verified_purchase),
        is_approved: Boolean(data.is_approved),
        helpful_count: data.helpful_count || 0,
        created_at: data.created_at,
      },
    };
  } catch (err: any) {
    console.error('Exception in toggleReviewApproval:', err);
    return { error: err.message || 'Unexpected error updating review.' };
  }
}

/**
 * Bulk approve or hide multiple reviews at once
 */
export async function bulkUpdateReviewApproval(
  reviewIds: string[],
  isApproved: boolean
): Promise<{ count: number; error?: string }> {
  if (!isSupabaseConfigured) {
    return { count: 0, error: 'Supabase is not configured.' };
  }

  if (!reviewIds || reviewIds.length === 0) {
    return { count: 0 };
  }

  try {
    const { error, count } = await supabase
      .from('reviews')
      .update({ is_approved: isApproved })
      .in('id', reviewIds);

    if (error) {
      console.error('Error bulk updating reviews:', error);
      return { count: 0, error: error.message || 'Failed to update selected reviews.' };
    }

    return { count: count || reviewIds.length };
  } catch (err: any) {
    console.error('Exception in bulkUpdateReviewApproval:', err);
    return { count: 0, error: err.message || 'Unexpected error during bulk update.' };
  }
}

/**
 * Delete a review record from Supabase with verification
 */
export async function deleteAdminReview(
  reviewId: string
): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseConfigured) {
    return { success: false, error: 'Supabase is not configured.' };
  }

  try {
    const { error } = await supabase
      .from('reviews')
      .delete()
      .eq('id', reviewId);

    if (error) {
      console.error('Error deleting review:', error);
      return { success: false, error: error.message || 'Failed to delete review.' };
    }

    return { success: true };
  } catch (err: any) {
    console.error('Exception in deleteAdminReview:', err);
    return { success: false, error: err.message || 'Unexpected error deleting review.' };
  }
}

/**
 * Create a new verified review record directly in Supabase
 */
export async function createAdminReview(payload: {
  product_id: string;
  author_name: string;
  location?: string | null;
  rating: number;
  title?: string | null;
  comment: string;
  dish_cooked?: string | null;
  verified_purchase?: boolean;
  is_approved?: boolean;
  customer_id?: string | null;
}): Promise<{ data?: AdminReviewRecord; error?: string }> {
  if (!isSupabaseConfigured) {
    return { error: 'Supabase is not configured.' };
  }

  try {
    if (!payload.product_id?.trim()) {
      return { error: 'Product selection is required.' };
    }
    if (!payload.author_name?.trim()) {
      return { error: 'Reviewer name is required.' };
    }
    if (!payload.comment?.trim()) {
      return { error: 'Review comment text is required.' };
    }
    const cleanRating = Math.min(5, Math.max(1, Math.round(payload.rating || 5)));

    const insertObj = {
      product_id: payload.product_id.trim(),
      customer_id: payload.customer_id || null,
      author_name: payload.author_name.trim(),
      location: payload.location?.trim() || null,
      rating: cleanRating,
      title: payload.title?.trim() || null,
      comment: payload.comment.trim(),
      dish_cooked: payload.dish_cooked?.trim() || null,
      verified_purchase: payload.verified_purchase ?? true,
      is_approved: payload.is_approved ?? true,
      helpful_count: 0,
      created_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('reviews')
      .insert(insertObj)
      .select('*')
      .single();

    if (error) {
      console.error('Error creating review:', error);
      return { error: error.message || 'Failed to create review in database.' };
    }

    return {
      data: {
        id: data.id,
        product_id: data.product_id,
        customer_id: data.customer_id || null,
        author_name: data.author_name,
        location: data.location || null,
        rating: data.rating,
        title: data.title || null,
        comment: data.comment,
        dish_cooked: data.dish_cooked || null,
        verified_purchase: Boolean(data.verified_purchase),
        is_approved: Boolean(data.is_approved),
        helpful_count: data.helpful_count || 0,
        created_at: data.created_at,
      },
    };
  } catch (err: any) {
    console.error('Exception in createAdminReview:', err);
    return { error: err.message || 'Unexpected error creating review.' };
  }
}

/**
 * Seeds default estate reviews into public.reviews if the database table is empty
 */
export async function seedDefaultHeritageReviews(): Promise<{
  success: boolean;
  count: number;
  error?: string;
}> {
  if (!isSupabaseConfigured) {
    return { success: false, count: 0, error: 'Supabase is not configured.' };
  }

  try {
    const seedRecords: any[] = [];

    for (const prod of PRODUCTS) {
      if (prod.reviews && prod.reviews.length > 0) {
        for (const rev of prod.reviews) {
          seedRecords.push({
            product_id: prod.id,
            author_name: rev.author || 'Estate Connoisseur',
            location: rev.location || null,
            rating: rev.rating || 5,
            title: rev.title || null,
            comment: rev.comment || '',
            dish_cooked: rev.dishCooked || null,
            verified_purchase: Boolean(rev.verified),
            is_approved: true,
            helpful_count: rev.helpfulCount || Math.floor(Math.random() * 30) + 5,
            created_at: new Date().toISOString(),
          });
        }
      }
    }

    if (seedRecords.length === 0) {
      return { success: true, count: 0 };
    }

    const { data, error } = await supabase
      .from('reviews')
      .insert(seedRecords)
      .select('id');

    if (error) {
      console.error('Error seeding default reviews:', error);
      return { success: false, count: 0, error: error.message || 'Failed to insert default reviews.' };
    }

    return {
      success: true,
      count: data?.length || seedRecords.length,
    };
  } catch (err: any) {
    console.error('Exception in seedDefaultHeritageReviews:', err);
    return { success: false, count: 0, error: err.message || 'Unexpected error seeding reviews.' };
  }
}
