import socksData from '@/data/chaussettes.json';
import bikeData from '@/data/velo.json';
import { toProduct, type Product } from '@/features/product/services/productAdapter';

export type MuseumProduct = Product & {
  accent: string;
  room: string;
};

const socks = toProduct(socksData);
const bike = toProduct(bikeData);

export const MUSEUM_PRODUCTS: MuseumProduct[] = [
  {
    ...socks,
    images: ['/studio/chaussettes.jpg'],
    accent: '#0082c3',
    room: 'Salle Textile',
  },
  {
    ...bike,
    images: ['/studio/velo.jpg'],
    accent: '#b66b3c',
    room: 'Salle Gravel',
  },
];
