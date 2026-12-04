import socksJson from '@/data/chaussettes.json';
import bikeJson from '@/data/velo.json';
import { toProduct, type Product } from '../services/productAdapter';

export type EraYear = 2006 | 2016 | 2026 | 2046;
export type EraKind = 'archive' | 'actuel' | 'vision';

export interface Era {
  year: EraYear;
  label: string;
  story: string;
  materials: string[];
  weightGrams: number;
  co2Kg: number | null;
  lifespan: string;
  repairability: 1 | 2 | 3 | 4 | 5 | null;
  features: string[];
  kind: EraKind;
  accent: string;
}

function getMaterials(composition: string): string[] {
  return composition
    .replace(/^[^:]+:\s*/, '')
    .split(',')
    .map((material) => material.trim())
    .filter(Boolean);
}

function getRequiredWeight(product: Product, preferredSize?: string): number {
  const size = product.sizes.find((item) => item.label === preferredSize) ?? product.sizes[0];
  if (!size || size.weightGrams === null) {
    throw new TypeError(`The current weight is missing for product ${product.id}.`);
  }
  return size.weightGrams;
}

function currentEra(
  product: Product,
  options: {
    preferredSize?: string;
    story: string;
    features: string[];
    accent: string;
  }
): Era {
  return {
    year: 2026,
    label: 'Aujourd’hui',
    story: options.story,
    materials: getMaterials(product.extras.composition),
    weightGrams: getRequiredWeight(product, options.preferredSize),
    co2Kg: product.co2,
    lifespan: product.guarantee ? `Garantie : ${product.guarantee}` : 'Non renseignée',
    repairability: null,
    features: options.features,
    kind: 'actuel',
    accent: options.accent,
  };
}

const socks = toProduct(socksJson);
const bike = toProduct(bikeJson);

export const PRODUCT_TIMELINES: Record<string, Era[]> = {
  [socks.id]: [
    {
      year: 2006,
      label: 'Les premiers courts',
      story: 'Les chaussettes de sport privilégient alors le coton et une construction simple. Ces repères sont une reconstitution illustrative, pas des données historiques vérifiées.',
      materials: ['Coton conventionnel', 'Polyamide'],
      weightGrams: 160,
      co2Kg: 2.8,
      lifespan: 'Environ 80 lavages (illustratif)',
      repairability: 1,
      features: ['Tricot classique', 'Renforts limités'],
      kind: 'archive',
      accent: '#b58a54',
    },
    {
      year: 2016,
      label: 'Confort renforcé',
      story: 'Les zones de renfort et les mélanges de fibres gagnent en précision. Les chiffres de cette étape sont des estimations illustratives.',
      materials: ['Coton', 'Polyester', 'Élasthanne'],
      weightGrams: 145,
      co2Kg: 2.1,
      lifespan: 'Environ 120 lavages (illustratif)',
      repairability: 2,
      features: ['Renfort talon et orteils', 'Mélange de fibres techniques'],
      kind: 'archive',
      accent: '#d27645',
    },
    currentEra(socks, {
      preferredSize: '39/42',
      story: 'La bouclette épaissit les zones d’appui pour associer résistance et confort. La fiche actuelle indique un lot de trois paires ; le poids retenu ici correspond à la pointure 39/42.',
      features: [
        ...socks.extras.features.map((feature) => feature.title),
        `Lot de ${socks.extras.quantityPerPack} paires`,
      ],
      accent: '#0082c3',
    }),
    {
      year: 2046,
      label: 'Matières en boucle',
      story: 'Une maille biosourcée et recyclable accompagne les zones soumises à l’usure. Des fils de reprise remplaçables et un suivi d’usage prolongent la vie de chaque paire.',
      materials: ['Fibres biosourcées', 'Polyester recyclé en boucle fermée'],
      weightGrams: 90,
      co2Kg: 0.25,
      lifespan: 'Usure suivie, zones réparables (vision)',
      repairability: 5,
      features: ['Tricot modulaire réparable', 'Fil de reprise remplaçable', 'Suivi d’usure intégré'],
      kind: 'vision',
      accent: '#55bca9',
    },
  ],
  [bike.id]: [
    {
      year: 2006,
      label: 'Premières échappées',
      story: 'Les vélos polyvalents misent sur des cadres métalliques et des transmissions mécaniques. Ces repères sont une reconstitution illustrative, pas des données historiques vérifiées.',
      materials: ['Acier', 'Aluminium'],
      weightGrams: 14500,
      co2Kg: 320,
      lifespan: 'Cadre durable, entretien régulier (illustratif)',
      repairability: 3,
      features: ['Cadre métallique', 'Transmission mécanique'],
      kind: 'archive',
      accent: '#8f806b',
    },
    {
      year: 2016,
      label: 'Le gravel s’affirme',
      story: 'Les cadres aluminium et les composants plus spécialisés ouvrent la pratique aux chemins. Les chiffres de cette étape sont des estimations illustratives.',
      materials: ['Aluminium', 'Carbone'],
      weightGrams: 12700,
      co2Kg: 220,
      lifespan: 'Composants remplaçables (illustratif)',
      repairability: 4,
      features: ['Géométrie gravel', 'Freinage à disque', 'Compatibilité pneus larges'],
      kind: 'archive',
      accent: '#c48a4d',
    },
    currentEra(bike, {
      story: 'Le gravel GRVL AF associe un cadre aluminium, une fourche carbone et une transmission SRAM Apex 1×12. La fiche actuelle indique 11,3 kg et une garantie à vie pour le cadre, mais ne renseigne pas d’impact carbone.',
      features: bike.extras.features
        .filter((feature) => /cadre|fourche|transmission|freinage|poids du vélo/i.test(feature.title))
        .map((feature) => feature.title),
      accent: '#b66b3c',
    }),
    {
      year: 2046,
      label: 'Tesla AirBike',
      story: 'Inspiré des véhicules Tesla, le vélo 2046 associe propulsion électrique, pilotage autonome et décollage vertical. Il roule au sol et s’élève en mode Air pour franchir la ville.',
      materials: ['Aluminium recyclé en boucle fermée', 'Composite biosourcé', 'Batterie solid-state'],
      weightGrams: 8500,
      co2Kg: 70,
      lifespan: 'Modules remplaçables, suivi d’usure (vision)',
      repairability: 5,
      features: ['Propulsion électrique Tesla', 'Mode vol vertical', 'Pilotage autonome', 'Diagnostic d’usure embarqué', 'Pièces standardisées'],
      kind: 'vision',
      accent: '#60c7b9',
    },
  ],
};

export function getProductTimeline(productId: string): Era[] {
  const timeline = PRODUCT_TIMELINES[productId];
  if (!timeline) {
    throw new RangeError(`No product timeline is configured for ${productId}.`);
  }
  return timeline;
}

export function getEraStatusLabel(era: Era): string {
  if (era.kind === 'actuel') return 'Données actuelles';
  if (era.kind === 'archive') return 'Archive illustrative';
  return 'Vision 2046 (imaginée)';
}
