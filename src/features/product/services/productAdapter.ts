export type ProductKind = 'everyday' | 'technical';

export interface ProductSize {
  label: string;
  price: number;
  initialPrice: number | null;
  unitPrice: number | null;
  available: boolean;
  weightGrams: number | null;
}

export interface ProductColor {
  label: string;
  hex: string;
}

export interface ProductFeature {
  title: string;
  value: string;
}

export interface SizeRecommendation {
  size: string;
  minHeight: number;
  maxHeight: number;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductExtras {
  categoryPath: string[];
  reference: string;
  composition: string;
  weight: string | null;
  quantityPerPack: number;
  productUrl: string | null;
  sparePartsUrl: string | null;
  features: ProductFeature[];
  components: ProductFeature[];
  sizeRecommendations: SizeRecommendation[];
  suggestedAccessories: string[];
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  catchline: string;
  designedFor: string;
  kind: ProductKind;
  images: string[];
  colors: ProductColor[];
  sizes: ProductSize[];
  specs: ProductSpec[];
  care: string[];
  guarantee: string;
  labTests: string;
  co2: number | null;
  extras: ProductExtras;
}

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asRecord(value: unknown): JsonRecord {
  return isRecord(value) ? value : {};
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function asNumber(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value !== 'string' || value.trim() === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function absoluteDecathlonUrl(value: unknown): string | null {
  const path = asString(value);
  if (!path) return null;
  return path.startsWith('http') ? path : `https://www.decathlon.fr/${path.replace(/^\/+/, '')}`;
}

function formatWeight(value: unknown): string | null {
  const weight = asRecord(value);
  const amount = asNumber(weight.value);
  if (amount === null) return null;
  const unit = asString(weight.unitText) || 'kg';
  return unit === 'kg' && amount < 1
    ? `${Math.round(amount * 1000)} g`
    : `${amount} ${unit}`;
}

function weightInGrams(value: unknown): number | null {
  const weight = asRecord(value);
  const amount = asNumber(weight.value);
  if (amount === null) return null;
  const unit = asString(weight.unitText).toLocaleLowerCase('fr');
  if (unit === 'kg') return Math.round(amount * 1000);
  if (unit === 'g') return Math.round(amount);
  return null;
}

function inferKind(categoryPath: string[], productNature: string): ProductKind {
  const category = [...categoryPath, productNature].join(' ').toLocaleLowerCase('fr');
  if (category.includes('chaussette')) return 'everyday';
  if (category.includes('vélo') || category.includes('velo') || category.includes('gravel')) {
    return 'technical';
  }
  throw new TypeError(`Unsupported product category: ${productNature || categoryPath.join(' > ')}`);
}

function getSizeRecommendations(features: ProductFeature[]): SizeRecommendation[] {
  const sizeGuide = features.find((feature) => /choisir la taille/i.test(feature.title));
  if (!sizeGuide) return [];

  const recommendations: SizeRecommendation[] = [];
  const pattern = /\b(XS|S|M|L|XL|XXL)\s*:\s*(\d+)\s*-\s*(\d+)\s*cm\b/gi;
  let match = pattern.exec(sizeGuide.value);

  while (match) {
    recommendations.push({
      size: match[1].toUpperCase(),
      minHeight: Number(match[2]),
      maxHeight: Number(match[3]),
    });
    match = pattern.exec(sizeGuide.value);
  }

  return recommendations;
}

function getInitialPrice(sku: JsonRecord): number | null {
  const initial = asArray(sku.informativePrices)
    .map(asRecord)
    .find((price) => price.type === 'INITIAL');
  return initial ? asNumber(initial.value) : null;
}

function getAvailable(sku: JsonRecord): boolean {
  if (typeof sku.isSkuAvailable === 'boolean') return sku.isSkuAvailable;
  if (typeof sku.availability === 'boolean') return sku.availability;
  return false;
}

export function toProduct(json: unknown): Product {
  if (!isRecord(json)) {
    throw new TypeError('Product data must be a JSON object.');
  }

  const models = asArray(json.models).map(asRecord);
  const model = models[0];
  if (!model) {
    throw new TypeError('Product data must contain at least one model.');
  }

  const categoryPaths = asArray(json.categoriesNames)
    .map((path) => asArray(path).map(asString).filter(Boolean))
    .filter((path) => path.length > 0);
  const categoryPath = categoryPaths[categoryPaths.length - 1] ?? [];
  const productNature = asString(asRecord(json.productNatureGroupLevel2).label);
  const kind = inferKind(categoryPath, productNature);
  const features = asArray(json.functionalities)
    .map(asRecord)
    .map((feature) => ({
      title: asString(feature.functionalityTitle),
      value: asString(feature.functionalityValue),
    }))
    .filter((feature) => feature.title && feature.value);
  const skus = asArray(model.skus)
    .map(asRecord)
    .map((sku): ProductSize | null => {
      const label = asString(sku.size);
      const price = asNumber(sku.price);
      if (!label || price === null) return null;

      const quantity = asNumber(sku.itemQuantity) ?? 1;
      return {
        label,
        price,
        initialPrice: getInitialPrice(sku),
        unitPrice: asNumber(sku.pricePerUnit) ?? (quantity > 0 ? price / quantity : null),
        available: getAvailable(sku),
        weightGrams: weightInGrams(sku.weight),
      };
    })
    .filter((size): size is ProductSize => size !== null);
  if (skus.length === 0) {
    throw new TypeError('Product data must contain at least one priced size.');
  }

  const images = asArray(asRecord(asRecord(model.medias).images).product)
    .map((image) => asString(asRecord(image).url))
    .filter(Boolean);
  const colors = asArray(model.colors)
    .map(asRecord)
    .map((color) => ({
      label: asString(color.colorLabel),
      hex: asString(color.colorHexa),
    }))
    .filter((color) => color.label || color.hex);
  const composition = asString(model.composition);
  const quantityPerPack = asNumber(asRecord(asArray(model.skus)[0]).itemQuantity) ?? 1;
  const co2 = asNumber(asRecord(json.climateImpactKgCO2e).total);
  const reference = String(model.modelId ?? json.supermodelId ?? '');
  const care = asArray(json.careSymbols)
    .map((symbol) => asString(asRecord(symbol).careSymbolLabel))
    .filter(Boolean);
  const components = features.filter((feature) =>
    /cadre|fourche|poste de pilotage|transmission|freinage|roues|pneus|position/i.test(feature.title)
  );
  const productUrl = absoluteDecathlonUrl(model.url ?? json.url);
  const sparePartsUrl = absoluteDecathlonUrl(model.sparePartsUrl);
  const guaranteeValue = asString(json.guarantee);
  const guaranteeYears = asNumber(guaranteeValue);
  const guarantee = guaranteeYears !== null
    ? `${guaranteeYears} an${guaranteeYears > 1 ? 's' : ''}`
    : guaranteeValue.replace(/^(\d+)\s*\n/, '$1 ans · ');
  const colorsLabel = colors.map((color) => color.label).filter(Boolean).join(', ');
  const firstWeight = formatWeight(asRecord(asArray(model.skus)[0]).weight);
  const specs: ProductSpec[] = [
    { label: 'Référence', value: reference },
    { label: 'Couleur', value: colorsLabel || 'Non renseignée' },
    { label: 'Composition', value: composition || 'Non renseignée' },
    { label: 'Poids', value: firstWeight || 'Non renseigné' },
    { label: 'Impact carbone', value: co2 === null ? 'Non renseigné' : `${co2.toFixed(2)} kg CO2e` },
  ];

  return {
    id: String(json.supermodelId ?? model.modelId ?? ''),
    name: asString(json.webLabel) || asString(model.webLabel),
    brand: asString(json.brandLabel) || 'Decathlon',
    catchline: asString(json.catchline),
    designedFor: asString(json.designedFor),
    kind,
    images,
    colors,
    sizes: skus,
    specs,
    care,
    guarantee,
    labTests: asString(json.labTests),
    co2,
    extras: {
      categoryPath,
      reference,
      composition,
      weight: firstWeight,
      quantityPerPack,
      productUrl,
      sparePartsUrl,
      features,
      components,
      sizeRecommendations: getSizeRecommendations(features),
      suggestedAccessories: kind === 'everyday'
        ? ['Chaussures de tennis', 'Sac de sport pour le court']
        : [],
    },
  };
}
