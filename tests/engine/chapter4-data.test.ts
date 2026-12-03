import { describe, expect, it } from 'vitest';
import { GASES_AT_STP, GAS_BY_FORMULA, SOURCES as GAS_SOURCES } from '@/lib/chemistry-engine/data/gases-at-stp';
import { ISOTOPIC_COMPOSITION, SOURCES as ISO_SOURCES, isotopeShares } from '@/lib/chemistry-engine/data/isotopic-abundance';
import { ELEMENT_BY_SYMBOL } from '@/lib/chemistry-engine/data/elements';
import { averageAtomicMass } from '@/lib/chemistry-engine/mole';

describe('isotopic composition (docs/research/ch04.md T3, NIST; D-016)', () => {
  it('has the NIST values recorded in the research table', () => {
    // docs/research/ch04.md T3
    const cl = ISOTOPIC_COMPOSITION.Cl!;
    expect(cl).toEqual([
      { massNumber: 35, mass: 34.968852682, fraction: 0.7576 },
      { massNumber: 37, mass: 36.965902602, fraction: 0.2424 },
    ]);
    expect(ISOTOPIC_COMPOSITION.B!.map((i) => i.fraction)).toEqual([0.199, 0.801]);
    expect(ISOTOPIC_COMPOSITION.Cu!.map((i) => i.fraction)).toEqual([0.6915, 0.3085]);
    expect(ISOTOPIC_COMPOSITION.Ne!.map((i) => i.fraction)).toEqual([0.9048, 0.0027, 0.0925]);
    expect(ISOTOPIC_COMPOSITION.Mg!.map((i) => i.fraction)).toEqual([0.7899, 0.1, 0.1101]);
    expect(ISOTOPIC_COMPOSITION.C!.map((i) => i.massNumber)).toEqual([12, 13]); // no 14C: NIST gives no abundance
  });

  it('abundances of each element add up to 1, and the weighted average is close to the standard atomic weight', () => {
    // research T3 computed check: B 10.81103, C 12.01074, Ne 20.18005, Mg 24.30505, Cl 35.45294, Cu 63.54604
    const computed: Record<string, number> = { B: 10.81103, C: 12.01074, Ne: 20.18005, Mg: 24.30505, Cl: 35.45294, Cu: 63.54604 };
    for (const [symbol, list] of Object.entries(ISOTOPIC_COMPOSITION)) {
      expect(list.reduce((s, i) => s + i.fraction, 0), symbol).toBeCloseTo(1, 9);
      const avg = averageAtomicMass(isotopeShares(symbol));
      expect(avg.ok && avg.value, symbol).toBeCloseTo(computed[symbol]!, 4);
      expect(Math.abs((avg.ok ? avg.value : 0) - ELEMENT_BY_SYMBOL.get(symbol)!.atomicWeight!), symbol).toBeLessThan(0.01);
    }
  });
});

describe('gases at 0 °C and 1 atm (docs/research/ch04.md T10)', () => {
  it('lists the sourced gases with their HSDB boiling points', () => {
    // docs/research/ch04.md T10
    const bp: Record<string, number> = { CO2: -78.464, CH4: -161.5, NH3: -33.35, HCl: -85.05, CO: -191.5, SO2: -10.05, C2H6: -88.6, C3H8: -42.1, H2S: -60.33 };
    for (const [f, t] of Object.entries(bp)) expect(GAS_BY_FORMULA.get(f)?.boilingPointC, f).toBe(t);
    for (const f of ['H2', 'N2', 'O2', 'F2', 'Cl2', 'He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn']) expect(GAS_BY_FORMULA.has(f), f).toBe(true);
  });

  it('leaves out NO2 (boils at 21.15 °C), liquids and solids', () => {
    for (const f of ['NO2', 'H2O', 'Br2', 'I2', 'NaCl', 'O', 'H']) expect(GAS_BY_FORMULA.has(f), f).toBe(false);
  });

  it('every listed gas boils below 0 °C where a boiling point is recorded', () => {
    for (const g of GASES_AT_STP) if (g.boilingPointC !== null) expect(g.boilingPointC, g.formula).toBeLessThan(0);
  });
});

describe('chapter 4 sources', () => {
  it.each([
    ['gases', GAS_SOURCES],
    ['isotopic composition', ISO_SOURCES],
  ] as const)('%s exports dated sources', (_n, sources) => {
    expect(sources.length).toBeGreaterThan(0);
    for (const s of sources) {
      expect(s.accessed).toBe('2026-12-03');
      expect(s.url).toMatch(/^https:\/\//);
    }
  });
});
