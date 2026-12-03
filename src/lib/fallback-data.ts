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
  },
  {
    id: 'mock-2',
    slug: 'velo-gravel-van-rysel-edr',
    name: 'Vélo Gravel Van Rysel EDR AF',
    category: 'Cycling',
    description: 'Cadre aluminium robuste, géométrie stable pour la route et les chemins.',
    price: 1499,
    currency: 'EUR',
    image_url: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=1200&q=85',
    specifications: { frame: 'Aluminium 6061', groupset: 'Microshift Advent X 10s', tires: '700x40c' },
    technical_data: { weight_kg: 10.5, max_rider_weight_kg: 120 },
    durability_information: 'Cadre garanti à vie. Composants conçus pour 10 000 km.',
    repairability_information: 'Haute réparabilité : tous les composants sont standards et disponibles en magasin.',
    second_life_information: 'Cadre repris dans le programme Seconde Vie Decathlon.',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'mock-3',
    slug: 'chaussures-trail-mt2',
    name: 'Chaussures de Trail MT2',
    category: 'Trail Running',
    description: 'Adhérence optimale sur terrain boueux et technique.',
    price: 89.99,
    currency: 'EUR',
    image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=85',
    specifications: { drop: '8 mm', weight: '280 g (taille 42)', outsole: 'Caoutchouc naturel' },
    technical_data: { lugs_depth_mm: 5, waterproof: false },
    durability_information: 'Semelle extérieure testée pour 1000 km en terrain accidenté.',
    repairability_information: 'Score de réparabilité : 7/10. Lacets et semelles de propreté remplaçables.',
    second_life_information: 'Dons possibles aux associations sportives partenaires après usage intensif.',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'mock-4',
    slug: 'tente-camping-arpenaz-2',
    name: 'Tente de Camping 2 Places Arpenaz',
    category: 'Camping',
    description: 'Tente facile à monter, idéale pour le camping occasionnel.',
    price: 59.99,
    currency: 'EUR',
    image_url: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1200&q=85',
    specifications: { capacity: 2, seasons: 2, setup_time_min: 10 },
    technical_data: { fabric_denier: '75D', waterproof_rating_mm: 2000 },
    durability_information: 'Mâts en fibre de verre résistants aux vents modérés.',
    repairability_information: 'Mâts et haubans remplaçables individuellement en magasin.',
    second_life_information: 'Toile recyclable via les points de collecte Decathlon.',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export const isSupabaseConfigured = () => {
  const url = import.meta.env.VITE_SUPABASE_URL;
  return url && url !== 'your_supabase_url' && url.startsWith('https://');
};