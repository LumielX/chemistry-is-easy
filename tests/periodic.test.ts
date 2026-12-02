import { describe, expect, it } from 'vitest';
import { elementGridPosition, trendScale } from '@/lib/chemistry-engine/periodic';
import { ELEMENTS } from '@/lib/chemistry-engine/data/elements';

describe('elementGridPosition', () => {
  it.each([
    [1, 1, 1],
    [2, 1, 18],
    [11, 3, 1],
    [26, 4, 8],
    [57, 6, 3],
    [58, 9, 4],
    [71, 9, 17],
    [72, 6, 4],
    [89, 7, 3],
    [90, 10, 4],
    [103, 10, 17],
    [118, 7, 18],
  ] as const)('Z=%i → row %i, col %i', (z, row, col) => {
    expect(elementGridPosition(z)).toEqual({ row, col });
  });

  it('gives every element a unique cell', () => {
    const cells = new Set(ELEMENTS.map((e) => JSON.stringify(elementGridPosition(e.z))));
    expect(cells.size).toBe(118);
  });
});

describe('trendScale', () => {
  it('maps values to 0–1 over the elements that have data, and null where there is none', () => {
    const s = trendScale('electronegativity');
    expect(s.value(ELEMENTS.find((e) => e.symbol === 'F')!)).toBe(1); // F is the maximum on the Pauling scale
    expect(s.value(ELEMENTS.find((e) => e.symbol === 'He')!)).toBeNull();
    expect(s.min).toBeLessThan(s.max);
  });
});

import { contrastRatio, mixOklab } from '@/lib/theme/contrast';
import { TOKENS } from '@/lib/theme/tokens';
import { CATEGORY_INFO, TREND_MAX_MIX, categoryOf } from '@/lib/chemistry-engine/periodic';

describe('periodic table colours stay readable', () => {
  it('body text passes AA on the strongest trend shade in both themes', () => {
    for (const t of ['light', 'dark'] as const) {
      const bg = mixOklab(TOKENS[t].primary, TOKENS[t].surface, TREND_MAX_MIX);
      expect(contrastRatio(TOKENS[t].text, bg), t).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('gives every element a category with a Thai label and an abbreviation', () => {
    for (const e of ELEMENTS) {
      const c = CATEGORY_INFO[categoryOf(e)];
      expect(c.labelTh.length, e.symbol).toBeGreaterThan(1);
      expect(c.abbr.length, e.symbol).toBeGreaterThan(0);
    }
  });
});
