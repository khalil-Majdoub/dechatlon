import { describe, expect, it } from 'vitest';
import socksData from '@/data/chaussettes.json';
import bikeData from '@/data/velo.json';
import { toProduct } from '@/features/product/services/productAdapter';

describe('toProduct', () => {
  it('adapts a multi-pair everyday product with sale and stock information', () => {
    const product = toProduct(socksData);

    expect(product.kind).toBe('everyday');
    expect(product.extras.quantityPerPack).toBe(3);
    expect(product.images.length).toBeGreaterThan(1);
    expect(product.sizes[0]).toMatchObject({
      label: '35/38',
      price: 3,
      initialPrice: 5,
      unitPrice: 1,
      available: false,
    });
    expect(product.guarantee).toBe('1 an');
    expect(product.co2).toBeCloseTo(1.453, 2);
    expect(product.extras.categoryPath[product.extras.categoryPath.length - 1]).toBe('Chaussettes montantes');
  });

  it('adapts a technical bicycle and extracts frame-height recommendations', () => {
    const product = toProduct(bikeData);

    expect(product.kind).toBe('technical');
    expect(product.sizes.every((size) => size.available)).toBe(true);
    expect(product.extras.sizeRecommendations).toContainEqual({
      size: 'M',
      minHeight: 173,
      maxHeight: 180,
    });
    expect(product.extras.components.some((component) => /transmission/i.test(component.title))).toBe(true);
  });
});
