import { describe, expect, it } from 'vitest';
import { MAX_DRAWN, REACTIONS, limitingState, particleCounts } from '@/lib/simulators/limiting-reagent';

describe('limiting-reagent', () => {
  it('finds the limiting reagent, theoretical yield and leftovers from moles', () => {
    const s = limitingState({ equation: '2H2 + O2 -> 2H2O', inputs: [{ unit: 'mol', value: 2 }, { unit: 'mol', value: 2 }], productIndex: 0 });
    expect(s.ok).toBe(true);
    if (!s.ok) return;
    expect(s.result.limitingIndex).toBe(0);
    expect(s.theoreticalMass[0]).toBeCloseTo(2 * 18.015, 9);
    expect(s.result.excessMol[1]).toBeCloseTo(1, 12);
    expect(s.summary).toMatch(/สารกำหนดปริมาณ/);
  });

  it('turns grams, gas volume at STP and solution concentration into moles', () => {
    const s = limitingState({
      equation: 'N2 + H2 -> NH3',
      inputs: [{ unit: 'dm3', value: 22.4 }, { unit: 'g', value: 2.016 * 3 }],
      productIndex: 0,
    });
    expect(s.ok && s.molIn[0]).toBeCloseTo(1, 12);
    expect(s.ok && s.molIn[1]).toBeCloseTo(3, 12);
    const t = limitingState({
      equation: 'NaOH + HCl -> NaCl + H2O',
      inputs: [{ unit: 'solution', value: 0.1, volumeMl: 50 }, { unit: 'solution', value: 0.2, volumeMl: 50 }],
      productIndex: 0,
    });
    expect(t.ok && t.result.limitingIndex).toBe(0);
    expect(t.ok && t.molIn[0]).toBeCloseTo(0.005, 12);
  });

  it('refuses a gas volume for a substance that is not a gas at STP', () => {
    const s = limitingState({ equation: 'NaOH + HCl -> NaCl + H2O', inputs: [{ unit: 'dm3', value: 1 }, { unit: 'mol', value: 1 }], productIndex: 0 });
    expect(s.ok).toBe(false);
  });

  it('gives percent yield, and explains an actual yield above the theoretical one', () => {
    const base = { equation: '2H2 + O2 -> 2H2O', inputs: [{ unit: 'mol' as const, value: 2 }, { unit: 'mol' as const, value: 2 }], productIndex: 0 };
    const s = limitingState({ ...base, actualMass: 27.0225 });
    expect(s.ok && s.percent?.ok && s.percent.value).toBeCloseTo(75, 6);
    const over = limitingState({ ...base, actualMass: 40 });
    expect(over.ok && over.percent && !over.percent.ok && over.percent.reasonTh).toMatch(/เป็นไปไม่ได้/);
  });

  it('draws at most 60 particles of each kind and states the real ratio in numbers', () => {
    const big = particleCounts([3, 300]);
    expect(Math.max(...big.counts)).toBeLessThanOrEqual(MAX_DRAWN);
    expect(big.counts.every((c) => c >= 1)).toBe(true);
    expect(big.noteTh).toMatch(/300/);
    expect(particleCounts([2, 1]).counts).toEqual([2, 1]);
  });

  it('every preset reaction balances', () => {
    for (const r of REACTIONS) {
      const s = limitingState({ equation: r.equation, inputs: r.inputs, productIndex: r.productIndex });
      expect(s.ok, r.id).toBe(true);
    }
  });

  it('falls back to the first product when the chosen index is out of range', () => {
    const s = limitingState({ equation: 'H2 + O2 -> H2O', inputs: [{ unit: 'mol', value: 2 }, { unit: 'mol', value: 1 }], productIndex: 3 });
    expect(s.ok && s.summary).toMatch(/H₂O/);
  });
});

describe('limiting-reagent wording for an exact mixture (M.4 review)', () => {
  it('says the reactants react exactly, with nothing left', () => {
    const s = limitingState({ equation: 'H2 + O2 -> H2O', inputs: [{ unit: 'mol', value: 2 }, { unit: 'mol', value: 1 }], productIndex: 0 });
    expect(s.ok && s.summary).toMatch(/ทำปฏิกิริยาพอดี/);
    expect(s.ok && s.summary).not.toMatch(/สารกำหนดปริมาณ \(หมดก่อน\)/);
  });
  it('never shows NaN when a product has no standard atomic weight', () => {
    const s = limitingState({ equation: 'Tc + O2 -> TcO2', inputs: [{ unit: 'mol', value: 1 }, { unit: 'mol', value: 1 }], productIndex: 0 });
    expect(s.ok ? s.summary : s.reasonTh).not.toMatch(/NaN/);
  });
});
