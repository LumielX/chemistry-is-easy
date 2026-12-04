import { describe, expect, it } from 'vitest';
import { parseEquation } from '@/lib/chemistry-engine/equation/parse';
import { limitingReagent, percentYield } from '@/lib/chemistry-engine/stoichiometry';

const eq = (text: string) => {
  const p = parseEquation(text);
  if (!p.ok) throw new Error(p.error.messageTh);
  return p;
};

describe('limitingReagent', () => {
  it('2H2 + O2 -> 2H2O with 2 mol each: H2 runs out, 2 mol water, 1 mol O2 left', () => {
    const r = limitingReagent(eq('2H2 + O2 -> 2H2O'), [2, 2]);
    expect(r.limitingIndex).toBe(0);
    expect(r.extent).toBeCloseTo(1, 12);
    expect(r.productMol).toEqual([2]);
    expect(r.excessMol[0]).toBeCloseTo(0, 12);
    expect(r.excessMol[1]).toBeCloseTo(1, 12);
  });

  it('works with the other reactant limiting', () => {
    const r = limitingReagent(eq('N2 + 3H2 -> 2NH3'), [2, 3]);
    expect(r.limitingIndex).toBe(1);
    expect(r.productMol[0]).toBeCloseTo(2, 12);
    expect(r.excessMol[0]).toBeCloseTo(1, 12);
  });
});

describe('percentYield', () => {
  it('actual ÷ theoretical × 100', () => {
    const r = percentYield(8, 10);
    expect(r.ok && r.value).toBeCloseTo(80, 12);
  });
  it('refuses an actual yield above the theoretical one, and non-positive values', () => {
    const r = percentYield(12, 10);
    expect(r.ok).toBe(false);
    expect(!r.ok && r.reasonTh).toMatch(/เป็นไปไม่ได้/);
    expect(percentYield(0, 10).ok).toBe(false);
    expect(percentYield(5, 0).ok).toBe(false);
  });
});

describe('chapter 6 CHECKS', () => {
  it('recompute quiz answers', async () => {
    const { CHECKS } = await import('@/lib/chemistry-engine/checks');
    expect(CHECKS.balanceCoefficient!({ equation: 'C3H8 + O2 -> CO2 + H2O', index: 1 })).toBe(5);
    expect(() => CHECKS.balanceCoefficient!({ equation: 'H2 + O2 -> H2O2 + H2O', index: 0 })).toThrow();
    // 4.0 g H2 (1.984 mol) + 32.0 g O2 (1.000 mol) → H2 limits; water = 1.984 mol × 18.015 g/mol
    expect(CHECKS.limitingReagentIndex!({ equation: 'H2 + O2 -> H2O', masses: '4.0,32.0' })).toBe(0);
    expect(CHECKS.theoreticalYieldMass!({ equation: 'H2 + O2 -> H2O', masses: '4.0,32.0', product: 0 })).toBeCloseTo((4.0 / 2.016) * 18.015, 9);
    expect(CHECKS.percentYield!({ actual: 8, theoretical: 10 })).toBeCloseTo(80, 12);
    expect(() => CHECKS.percentYield!({ actual: 12, theoretical: 10 })).toThrow();
  });
});
