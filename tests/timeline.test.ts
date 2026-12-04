import { describe, expect, it } from 'vitest';
import { getEraStatusLabel, getProductTimeline } from '@/features/product/data/timeline';

describe('product timelines', () => {
  it('uses the source JSON for current sock measurements and marks illustrative eras', () => {
    const timeline = getProductTimeline('300219');
    const currentEra = timeline.find((era) => era.year === 2026);
    const archiveEras = timeline.filter((era) => era.kind === 'archive');

    expect(currentEra).toMatchObject({
      weightGrams: 120,
      co2Kg: 1.4533529135075465,
      kind: 'actuel',
    });
    expect(currentEra?.materials).toContain('79.0% Coton');
    expect(archiveEras).toHaveLength(2);
    expect(archiveEras.every((era) => getEraStatusLabel(era) === 'Archive illustrative')).toBe(true);
    expect(timeline.find((era) => era.year === 2046)?.kind).toBe('vision');
  });

  it('keeps the bicycle carbon value unknown when the product data does not provide it', () => {
    const timeline = getProductTimeline('342976');
    const currentEra = timeline.find((era) => era.year === 2026);

    expect(currentEra).toMatchObject({
      weightGrams: 11300,
      co2Kg: null,
      kind: 'actuel',
    });
    expect(getEraStatusLabel(timeline[3])).toBe('Vision 2046 (imaginée)');
  });
});
