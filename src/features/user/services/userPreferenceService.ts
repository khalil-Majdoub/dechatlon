import { supabase } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/fallback-data';
import type { Database } from '@/lib/supabase/types';

type Review = Database['public']['Tables']['reviews']['Row'];

export async function getReviewsByProductId(productId: string): Promise<Review[]> {
  if (!isSupabaseConfigured()) return [];

  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('product_id', productId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(`Failed to fetch reviews: ${error.message}`);
  return data || [];
}