import { describe, expect, it } from 'vitest';
import { ISOTOPE_ELEMENTS, formatSci, isotopeAverage, isotopeSummary, moleSummary, parseAmount, solve } from '@/lib/simulators/mole-calculator';

const ok = <T,>(r: { ok: true; value: T } | { ok: false; reasonTh: string }): T => {
  if (!r.ok) throw new Error(r.reasonTh);
  return r.value;
};

describe('mole-calculator', () => {
  it('converts mass to moles, particles and (for a gas) volume at STP', () => {
    const s = ok(solve('CO2', 'mass', 88.018));
    expect(s.mol).toBeCloseTo(2, 3);
    expect(s.particles).toBeCloseTo(2 * 6.02e23, -21);
    expect(s.volume).toBeCloseTo(44.8, 2);
  });

  it('starts from any quantity', () => {
    expect(ok(solve('CH4', 'volume', 11.2)).mol).toBeCloseTo(0.5, 12);
    expect(ok(solve('H2O', 'particles', 3.01e23)).mol).toBeCloseTo(0.5, 12);
    expect(ok(solve('NaCl', 'mol', 2)).mass).toBeCloseTo(2 * 58.44, 6);
  });

  it('gives no gas volume for a substance that is not a gas at STP, and says why', () => {
    const water = ok(solve('H2O', 'mol', 1));
    expect(water.volume).toBeNull();
    expect(moleSummary(water)).toMatch(/22\.4/);
    expect(solve('NaCl', 'volume', 22.4).ok).toBe(false);
  });

  it('states the molar mass to 3 decimals, as computed from the atomic weights', () => {
    expect(moleSummary(ok(solve('H2O', 'mol', 1)))).toMatch(/18\.015 g\/mol/);
  });

  it('every number is tied to the STP condition', () => {
    expect(moleSummary(ok(solve('O2', 'mol', 1)))).toMatch(/STP \(0 °C, 1 atm\)/);
  });

  it('points at the bad character of a mistyped formula', () => {
    const r = solve('H2O)', 'mol', 1);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.index).toBe(3);
  });

  it('refuses negative amounts and elements without a standard atomic weight', () => {
    expect(solve('H2O', 'mass', -1).ok).toBe(false);
    expect(solve('Tc', 'mol', 1).ok).toBe(false);
  });

  it('formats large and small numbers in a × 10ⁿ form', () => {
    expect(formatSci(3.01e23)).toBe('3.01 × 10²³');
    expect(formatSci(0.00012)).toBe('1.20 × 10⁻⁴');
    expect(formatSci(44.8)).toBe('44.8');
    expect(formatSci(18.015)).toBe('18.0');
    expect(formatSci(1)).toBe('1.00');
    expect(formatSci(1200)).toBe('1200');
    // rounding can push a number into the next power of ten (M.4 review)
    expect(formatSci(999.6)).toBe('1000');
    expect(formatSci(99999.7)).toBe('1.00 × 10⁵');
    expect(formatSci(0.0099996)).toBe('0.0100');
  });

  it('reads amounts typed as 3.01e23, 3.01 × 10^23 or 3.01x10^23', () => {
    expect(parseAmount('3.01e23')).toBe(3.01e23);
    expect(parseAmount('3.01 × 10^23')).toBeCloseTo(3.01e23, -20);
    expect(parseAmount('3.01x10^23')).toBeCloseTo(3.01e23, -20);
    expect(parseAmount('6.02 × 10²³')).toBeCloseTo(6.02e23, -20);
    expect(parseAmount('1.5 × 10^-3')).toBeCloseTo(1.5e-3, 15);
    expect(parseAmount('44.8')).toBe(44.8);
    expect(parseAmount('abc')).toBeNaN();
    expect(parseAmount('')).toBeNaN();
  });

  it('averages isotope masses weighted by NIST abundances, and calls the result close to the table value', () => {
    expect(ISOTOPE_ELEMENTS).toEqual(['B', 'C', 'Ne', 'Mg', 'Cl', 'Cu']);
    const cl = isotopeAverage('Cl');
    expect(cl.average).toBeCloseTo(35.45294, 4);
    expect(cl.rows.map((r) => r.contribution.toFixed(3))).toEqual([(34.968852682 * 0.7576).toFixed(3), (36.965902602 * 0.2424).toFixed(3)]);
    expect(cl.tableValue).toBe(35.45);
    const text = isotopeSummary('Cl');
    expect(text).toMatch(/ใกล้เคียง/);
    expect(text).toMatch(/35\.45/);
  });
});
