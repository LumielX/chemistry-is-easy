import { describe, expect, it } from 'vitest';
import { averageRate, rateFromSlope, tangentSlope } from '@/lib/chemistry-engine/rate';

const ok = <T>(r: { ok: true; value: T } | { ok: false; reasonTh: string }): T => {
  if (!r.ok) throw new Error(r.reasonTh);
  return r.value;
};

describe('averageRate', () => {
  it('Δc ÷ Δt is positive for a reactant whose concentration falls', () => {
    expect(ok(averageRate(0.5, 0.3, 0, 20, 1))).toBeCloseTo(0.01, 12);
  });

  it('is positive for a product whose concentration rises', () => {
    expect(ok(averageRate(0, 0.2, 0, 20, 1))).toBeCloseTo(0.01, 12);
  });

  it('divides by the coefficient in the balanced equation', () => {
    expect(ok(averageRate(0.5, 0.3, 0, 20, 2))).toBeCloseTo(0.005, 12);
  });

  it('no change gives a rate of 0', () => {
    expect(ok(averageRate(0.4, 0.4, 0, 10, 1))).toBe(0);
  });

  it('refuses t2 ≤ t1, a coefficient that is not positive, and non-numbers', () => {
    expect(averageRate(0.5, 0.3, 20, 20, 1).ok).toBe(false);
    expect(averageRate(0.5, 0.3, 20, 10, 1).ok).toBe(false);
    expect(averageRate(0.5, 0.3, 0, 20, 0).ok).toBe(false);
    expect(averageRate(0.5, Number.NaN, 0, 20, 1).ok).toBe(false);
    expect(averageRate(-0.1, 0.3, 0, 20, 1).ok).toBe(false);
  });
});

describe('tangentSlope', () => {
  // y = 1 − 0.01 t² sampled every 1 s: the exact slope at t is −0.02 t.
  const parabola: [number, number][] = Array.from({ length: 41 }, (_, i) => [i, 1 - 0.01 * i * i]);

  it('central difference at a data point matches the exact slope of a parabola', () => {
    expect(ok(tangentSlope(parabola, 10))).toBeCloseTo(-0.2, 12);
  });

  it('between two data points it uses the chord of that interval (central difference about its midpoint)', () => {
    expect(ok(tangentSlope(parabola, 10.5))).toBeCloseTo(-0.21, 12);
  });

  it('refuses t outside the data, and the end points (no data on one side)', () => {
    expect(tangentSlope(parabola, -1).ok).toBe(false);
    expect(tangentSlope(parabola, 41).ok).toBe(false);
    expect(tangentSlope(parabola, 0).ok).toBe(false);
    expect(tangentSlope(parabola, 40).ok).toBe(false);
  });

  it('refuses fewer than 3 points or times that do not increase', () => {
    expect(tangentSlope([[0, 1], [1, 0.5]], 0.5).ok).toBe(false);
    expect(tangentSlope([[0, 1], [2, 0.5], [1, 0.2]], 1).ok).toBe(false);
  });

  it('rateFromSlope turns a signed slope into a positive rate per coefficient', () => {
    expect(rateFromSlope(-0.2, 1)).toBeCloseTo(0.2, 12);
    expect(rateFromSlope(0.2, 2)).toBeCloseTo(0.1, 12);
  });
});

describe('CHECKS.averageRate', () => {
  it('recomputes a quiz answer', async () => {
    const { CHECKS } = await import('@/lib/chemistry-engine/checks');
    expect(CHECKS.averageRate!({ c1: 0.5, c2: 0.3, t1: 0, t2: 20, coefficient: 1 })).toBeCloseTo(0.01, 12);
    expect(CHECKS.averageRate!({ c1: 0.5, c2: 0.3, t1: 0, t2: 20 })).toBeCloseTo(0.01, 12);
    expect(CHECKS.averageRate!({ c1: 0.5, c2: 0.3, t1: 0, t2: 20, coefficient: 2 })).toBeCloseTo(0.005, 12);
  });
});
