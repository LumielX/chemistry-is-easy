import { describe, expect, it } from 'vitest';
import { chooseRoot, combineK, reactionQuotient, shiftDirection, solveEquilibrium } from '@/lib/chemistry-engine/equilibrium';
import type { ChemEquation } from '@/lib/chemistry-engine/equation/types';

const eq = (reactants: [string, number, ('s' | 'l' | 'g' | 'aq')?][], products: [string, number, ('s' | 'l' | 'g' | 'aq')?][]): ChemEquation => ({
  kind: 'chemical',
  reactants: reactants.map(([formula, coef, state]) => ({ formula, coef, ...(state ? { state } : {}) })),
  products: products.map(([formula, coef, state]) => ({ formula, coef, ...(state ? { state } : {}) })),
  arrow: 'equilibrium',
});

const AB = eq([['A', 1]], [['B', 1]]);
const HI = eq([['H2', 1, 'g'], ['I2', 1, 'g']], [['HI', 2, 'g']]);
const N2O4 = eq([['N2O4', 1, 'g']], [['NO2', 2, 'g']]);
const HABER = eq([['N2', 1, 'g'], ['H2', 3, 'g']], [['NH3', 2, 'g']]);
const CACO3 = eq([['CaCO3', 1, 's']], [['CaO', 1, 's'], ['CO2', 1, 'g']]);

const solved = (r: ReturnType<typeof solveEquilibrium>) => {
  if (!r.ok) throw new Error(r.reasonTh);
  return r;
};

describe('reaction quotient and direction', () => {
  it('Q = [HI]² ÷ ([H2][I2])', () => {
    expect(reactionQuotient(HI, { H2: 0.1, I2: 0.2, HI: 0.4 })).toBeCloseTo(0.16 / 0.02, 12);
  });

  it('leaves out solids and liquids', () => {
    expect(reactionQuotient(CACO3, { CO2: 0.05, CaCO3: 3, CaO: 7 })).toBeCloseTo(0.05, 12);
  });

  it('Q < K goes forward, Q > K goes back, Q = K stays', () => {
    expect(shiftDirection(1, 4)).toBe('forward');
    expect(shiftDirection(9, 4)).toBe('reverse');
    expect(shiftDirection(4, 4)).toBe('none');
  });
});

describe('combineK', () => {
  it('multiplying an equation by 2 squares K; reversing gives 1/K', () => {
    expect(combineK([{ K: 4, factor: 2, reversed: false }])).toBeCloseTo(16, 12);
    expect(combineK([{ K: 4, factor: 1, reversed: true }])).toBeCloseTo(0.25, 12);
  });

  it('adding steps multiplies their K values; halving takes the square root', () => {
    expect(combineK([{ K: 2, factor: 1, reversed: false }, { K: 3, factor: 1, reversed: false }])).toBeCloseTo(6, 12);
    expect(combineK([{ K: 16, factor: 0.5, reversed: false }])).toBeCloseTo(4, 12);
  });

  it('K ≤ 0 is an error', () => {
    expect(() => combineK([{ K: 0, factor: 1, reversed: false }])).toThrow();
    expect(() => combineK([{ K: -1, factor: 1, reversed: false }])).toThrow();
  });
});

describe('solveEquilibrium (ICE)', () => {
  it('A ⇌ B with K = 1 from [A]₀ = 1 ends at 0.5 each', () => {
    const r = solved(solveEquilibrium(AB, 1, { A: 1 }));
    expect(r.conc.A).toBeCloseTo(0.5, 10);
    expect(r.conc.B).toBeCloseTo(0.5, 10);
    expect(r.extent).toBeCloseTo(0.5, 10);
  });

  it('H2 + I2 ⇌ 2HI, K = 49, 1.00 M each: √49 = 2x ÷ (1 − x) by hand gives x = 7/9', () => {
    const r = solved(solveEquilibrium(HI, 49, { H2: 1, I2: 1 }));
    expect(r.extent).toBeCloseTo(7 / 9, 10);
    expect(r.conc.HI).toBeCloseTo(14 / 9, 10);
    expect(r.conc.H2).toBeCloseTo(2 / 9, 10);
    expect(reactionQuotient(HI, r.conc)).toBeCloseTo(49, 8);
    expect(r.ice.map((row) => [row.species, row.C])).toEqual([
      ['H2', '−x'],
      ['I2', '−x'],
      ['HI', '+2x'],
    ]);
  });

  it('starting from products only it runs backwards (negative extent)', () => {
    const r = solved(solveEquilibrium(N2O4, 4.6e-3, { NO2: 0.1 }));
    expect(r.extent).toBeLessThan(0);
    expect(reactionQuotient(N2O4, r.conc)).toBeCloseTo(4.6e-3, 10);
    expect(r.conc.NO2! + 2 * r.conc.N2O4!).toBeCloseTo(0.1, 12);
  });

  it('a quartic (Haber, K = 0.5) and a very large K both land on Q = K', () => {
    const h = solved(solveEquilibrium(HABER, 0.5, { N2: 1, H2: 3 }));
    expect(reactionQuotient(HABER, h.conc) / 0.5).toBeCloseTo(1, 8);
    const big = solved(solveEquilibrium(HI, 1e12, { H2: 1, I2: 1 }));
    expect(reactionQuotient(HI, big.conc) / 1e12).toBeCloseTo(1, 5);
    expect(big.conc.HI).toBeCloseTo(2, 5);
  });

  it('solids do not appear in the ICE table', () => {
    const r = solved(solveEquilibrium(CACO3, 0.02, {}));
    expect(r.ice.map((row) => row.species)).toEqual(['CO2']);
    expect(r.conc.CO2).toBeCloseTo(0.02, 12);
  });

  it('refuses K ≤ 0, nothing to react, and polynomials above degree 4', () => {
    expect(solveEquilibrium(AB, 0, { A: 1 }).ok).toBe(false);
    const none = solveEquilibrium(AB, 1, {});
    expect(none.ok).toBe(false);
    const big = solveEquilibrium(eq([['X', 5, 'g']], [['Y', 1, 'g']]), 2, { X: 1 });
    expect(big.ok).toBe(false);
    if (!big.ok) expect(big.kind).toBe('degree');
  });

  it('two physical roots are reported, never chosen silently', () => {
    const r = chooseRoot([0.2, 0.7]);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.kind).toBe('multiple-roots');
    const none = chooseRoot([]);
    expect(none.ok).toBe(false);
    if (!none.ok) expect(none.kind).toBe('no-root');
    expect(chooseRoot([0.3])).toEqual({ ok: true, root: 0.3 });
  });
});

describe('CHECKS for chapter 9', () => {
  it('equilibriumConstant, equilibriumConcentration and combineK', async () => {
    const { CHECKS } = await import('@/lib/chemistry-engine/checks');
    expect(CHECKS.equilibriumConstant!({ equation: 'H2(g) + I2(g) <=> 2HI(g)', conc: 'H2=0.1,I2=0.2,HI=0.4' })).toBeCloseTo(8, 10);
    expect(CHECKS.equilibriumConcentration!({ equation: 'H2(g) + I2(g) <=> 2HI(g)', K: 49, initial: 'H2=1,I2=1', species: 'HI' })).toBeCloseTo(14 / 9, 9);
    expect(CHECKS.combineK!({ steps: '4:2:0,2:1:1' })).toBeCloseTo(8, 10);
  });
});

describe('solveEquilibrium fuzz', () => {
  it('500 random systems (K from 1e-12 to 1e12, random starting mixtures) all end at Q = K with no negative concentration', async () => {
    const { mulberry32 } = await import('@/lib/chemistry-engine/random');
    const rand = mulberry32(2026);
    const systems = [AB, HI, N2O4, HABER, eq([['SO2', 2, 'g'], ['O2', 1, 'g']], [['SO3', 2, 'g']])];
    for (let i = 0; i < 500; i++) {
      const sys = systems[i % systems.length]!;
      const K = 10 ** (rand() * 24 - 12);
      const initial: Record<string, number> = {};
      for (const s of [...(sys as { reactants: { formula: string }[] }).reactants, ...(sys as { products: { formula: string }[] }).products]) {
        if (rand() < 0.75) initial[s.formula] = Number((rand() * 2).toFixed(3));
      }
      const r = solveEquilibrium(sys, K, initial);
      if (!r.ok) {
        expect(r.kind, JSON.stringify({ K, initial })).toBe('no-root');
        continue;
      }
      for (const v of Object.values(r.conc)) expect(v).toBeGreaterThan(0);
      expect(Math.abs(Math.log(reactionQuotient(sys, r.conc) / K)), JSON.stringify({ i, K, initial })).toBeLessThan(1e-6);
    }
  });
});
