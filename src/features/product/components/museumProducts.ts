import socksData from '@/data/chaussettes.json';
import bikeData from '@/data/velo.json';
import { toProduct, type Product } from '@/features/product/services/productAdapter';

export type MuseumProduct = Product & {
  accent: string;
  room: string;
};

export const MUSEUM_PRODUCTS: MuseumProduct[] = [
  {
    ...toProduct(socksData),
    accent: '#0082c3',
    room: 'Salle Textile',
  },
  {
    ...toProduct(bikeData),
    accent: '#b66b3c',
    room: 'Salle Gravel',
  },
];
