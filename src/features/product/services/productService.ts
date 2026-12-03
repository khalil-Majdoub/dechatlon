import { FALLBACK_PRODUCTS, isSupabaseConfigured } from '@/lib/fallback-data';
import type { Database } from '@/lib/supabase/types';

export type ProductWithDetails = Database['public']['Tables']['products']['Row'] & {
  variants?: Database['public']['Tables']['product_variants']['Row'][];
  sustainability?: Database['public']['Tables']['sustainability_information']['Row'] | null;
  smart_descriptions?: Database['public']['Tables']['product_descriptions']['Row'][];
};

export async function getProducts(): Promise<ProductWithDetails[]> {
  if (!isSupabaseConfigured()) {
    console.warn('Supabase not configured. Using fallback data.');
    return FALLBACK_PRODUCTS;
  }

  const { supabase } = await import('@/lib/supabase/client');
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      variants:product_variants(*),
      sustainability:sustainability_information(*),
      smart_descriptions:product_descriptions(*)
    `)
    .order('created_at', { ascending: false });

  if (error) throw new Error(`Failed to fetch products: ${error.message}`);
  return data || [];
}

export async function getProductBySlug(slug: string): Promise<ProductWithDetails | null> {
  if (!isSupabaseConfigured()) {
    return FALLBACK_PRODUCTS.find((product) => product.slug === slug) || null;
  }

  const { supabase } = await import('@/lib/supabase/client');
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      variants:product_variants(*),
      sustainability:sustainability_information(*),
      smart_descriptions:product_descriptions(*)
    `)
    .eq('slug', slug)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null; // Not found
    throw new Error(`Failed to fetch product: ${error.message}`);
  }
  
  return data;
}