import type { Database } from './supabase/types';

type Product = Database['public']['Tables']['products']['Row'];

export const FALLBACK_PRODUCTS: Product[] = [
  {
    id: 'mock-1',
    slug: 'chaussettes-running-kiprun',
    name: 'Chaussettes de Running Kiprun Light',
    category: 'Running',
    description: 'Chaussettes légères et respirantes pour la course sur route.',
    price: 12.99,
    currency: 'EUR',
    image_url: 'https://images.unsplash.com/photo-1586350977771-b3b0abd50c82?auto=format&fit=crop&w=500&q=80',
    specifications: { material: '80% Polyamide, 20% Élasthanne', weight: '40g' },
    technical_data: { seamless_toe: true, moisture_wicking: true },
    durability_information: 'Tested for 500km of running without significant wear.',
    repairability_information: 'Limited repairability due to knitted structure.',
    second_life_information: 'Can be recycled through Decathlon textile recycling programs.',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
  // Add other 3 mock products here following the same structure
];

export const isSupabaseConfigured = () => {
  const url = import.meta.env.VITE_SUPABASE_URL;
  return url && url !== 'your_supabase_url' && url.startsWith('https://');
};