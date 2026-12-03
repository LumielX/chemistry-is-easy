import { describe, expect, it } from 'vitest';
import { empiricalFormula, molecularFormula } from '@/lib/chemistry-engine/empirical';
import {
  averageAtomicMass,
  gasVolumeAtSTP,
  massFromMoles,
  molarMassOf,
  molesFromGasVolume,
  molesFromMass,
  molesFromParticles,
  particlesFromMoles,
  percentByMass,
} from '@/lib/chemistry-engine/mole';

const val = <T,>(r: { ok: true; value: T } | { ok: false; reasonTh: string }): T => {
  if (!r.ok) throw new Error(r.reasonTh);
  return r.value;
};

describe('mole conversions (curriculum values: 6.02 × 10²³, 22.4 dm³ at STP; D-007)', () => {
  it('particles and gas volume', () => {
    expect(particlesFromMoles(0.5)).toBeCloseTo(3.01e23, -20);
    expect(molesFromParticles(1.204e24)).toBeCloseTo(2, 12);
    expect(gasVolumeAtSTP(2)).toBeCloseTo(44.8, 12);
    expect(molesFromGasVolume(11.2)).toBeCloseTo(0.5, 12);
  });

  it('mass and moles through the molar mass from atomic weights', () => {
    expect(val(molarMassOf('H2O'))).toBeCloseTo(2 * 1.008 + 15.999, 9);
    expect(val(molesFromMass(18.015, 'H2O'))).toBeCloseTo(1, 3);
    expect(val(massFromMoles(2, 'NaCl'))).toBeCloseTo(2 * (22.99 + 35.45), 6);
  });

  it('explains a bad formula or an element with no standard atomic weight', () => {
    expect(molesFromMass(1, 'Xx').ok).toBe(false);
    expect(molarMassOf('Tc').ok).toBe(false);
    expect(molesFromMass(-1, 'H2O').ok).toBe(false);
  });

  it('percent by mass of one element in a compound', () => {
    const pct = val(percentByMass('H2O', 'O'));
    expect(pct).toBeCloseTo((15.999 / (2 * 1.008 + 15.999)) * 100, 9);
    expect(percentByMass('H2O', 'C').ok).toBe(false);
  });
});

describe('averageAtomicMass', () => {
  it('weights each isotope by its abundance', () => {
    expect(val(averageAtomicMass([{ mass: 10, abundancePercent: 50 }, { mass: 11, abundancePercent: 50 }]))).toBeCloseTo(10.5, 12);
    expect(val(averageAtomicMass([{ mass: 35, abundancePercent: 75 }, { mass: 37, abundancePercent: 25 }]))).toBeCloseTo(35.5, 12);
  });
  it('refuses abundances that do not add up to 100%', () => {
    expect(averageAtomicMass([{ mass: 10, abundancePercent: 50 }, { mass: 11, abundancePercent: 49 }]).ok).toBe(false);
    expect(averageAtomicMass([]).ok).toBe(false);
  });
});

describe('empiricalFormula (atomic weights from the element table)', () => {
  it('finds CH2O from percent by mass', () => {
    const r = val(empiricalFormula([{ symbol: 'C', value: 40.0 }, { symbol: 'H', value: 6.7 }, { symbol: 'O', value: 53.3 }], 'percent'));
    expect(r.formula).toBe('CH2O');
    expect(r.multiplier).toBe(1);
  });

  it('multiplies ratios like 1 : 1.5 by 2 (Fe2O3 from masses)', () => {
    // 2 mol Fe (2 × 55.845 g) and 3 mol O (3 × 15.999 g)
    const r = val(empiricalFormula([{ symbol: 'Fe', value: 2 * 55.845 }, { symbol: 'O', value: 3 * 15.999 }], 'mass'));
    expect(r.formula).toBe('Fe2O3');
    expect(r.multiplier).toBe(2);
  });

  it('says why when percents do not add up, or no small whole-number ratio is found', () => {
    const bad = empiricalFormula([{ symbol: 'C', value: 40 }, { symbol: 'H', value: 6.7 }, { symbol: 'O', value: 43.3 }], 'percent');
    expect(bad.ok).toBe(false);
    expect(!bad.ok && bad.reasonTh).toMatch(/100/);
    const odd = empiricalFormula([{ symbol: 'C', value: 1 * 12.011 }, { symbol: 'H', value: 1.37 * 1.008 }], 'mass');
    expect(odd.ok).toBe(false);
  });

  it('accepts 2–4 elements only, each with a positive amount', () => {
    expect(empiricalFormula([{ symbol: 'C', value: 100 }], 'percent').ok).toBe(false);
    expect(empiricalFormula([{ symbol: 'C', value: 50 }, { symbol: 'H', value: -1 }], 'mass').ok).toBe(false);
  });
});

describe('molecularFormula', () => {
  it('scales the empirical formula by n = molar mass ÷ empirical formula mass', () => {
    expect(val(molecularFormula('CH2O', 180.16))).toEqual({ formula: 'C6H12O6', n: 6 });
    expect(val(molecularFormula('CH', 78.11))).toEqual({ formula: 'C6H6', n: 6 });
  });
  it('refuses a molar mass that is not close to a whole multiple', () => {
    expect(molecularFormula('CH2O', 100).ok).toBe(false);
  });
});

describe('chapter 4 CHECKS', () => {
  it('recompute quiz answers', async () => {
    const { CHECKS } = await import('@/lib/chemistry-engine/checks');
    expect(CHECKS.gasVolumeAtSTP!({ mol: 2 })).toBeCloseTo(44.8, 12);
    expect(CHECKS.molesFromGasVolume!({ volume: 5.6 })).toBeCloseTo(0.25, 12);
    expect(CHECKS.particlesFromMoles!({ mol: 0.5 })).toBeCloseTo(3.01e23, -20);
    expect(CHECKS.molesFromParticles!({ particles: 1.204e24 })).toBeCloseTo(2, 12);
    expect(CHECKS.molesFromMass!({ mass: 36.03, formula: 'H2O' })).toBeCloseTo(2, 3);
    expect(CHECKS.massFromMoles!({ mol: 0.5, formula: 'NaCl' })).toBeCloseTo(29.22, 6);
    expect(CHECKS.averageAtomicMass!({ isotopes: '35:75,37:25' })).toBeCloseTo(35.5, 12);
    expect(() => CHECKS.averageAtomicMass!({ isotopes: '35:75,37:20' })).toThrow();
    expect(CHECKS.percentByMass!({ formula: 'NaCl', element: 'Na' })).toBeCloseTo((22.99 / 58.44) * 100, 9);
    expect(CHECKS.molecularFormulaN!({ empirical: 'CH2O', molarMass: 180.16 })).toBe(6);
    expect(() => CHECKS.molesFromMass!({ mass: 1, formula: 'Tc' })).toThrow();
  });
});
