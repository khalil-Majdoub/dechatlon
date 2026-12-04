import { describe, expect, it } from 'vitest';
import { fitRelic } from '@/features/product/components/cutout';

describe('fitRelic', () => {
  it('uses the wide technical-product bounds while preserving the image aspect ratio', () => {
    expect(fitRelic(2, 3.8, 2.6)).toEqual({ w: 3.8, h: 1.9 });
  });

  it('caps tall relics by height and rejects invalid dimensions', () => {
    expect(fitRelic(0.5, 2.6, 2.6)).toEqual({ w: 1.3, h: 2.6 });
    expect(() => fitRelic(0, 3.8, 2.6)).toThrow(RangeError);
  });
});
