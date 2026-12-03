import { describe, expect, it } from 'vitest';
import { convertConcentration, dilution, massToPrepare, molality } from '@/lib/chemistry-engine/concentration';

const val = <T,>(r: { ok: true; value: T } | { ok: false; reasonTh: string }): T => {
  if (!r.ok) throw new Error(r.reasonTh);
  return r.value;
};

describe('dilution (c1V1 = c2V2)', () => {
  it('finds the missing value', () => {
    expect(val(dilution({ c1: 2, v1: 50, c2: 0.5 }))).toEqual({ c1: 2, v1: 50, c2: 0.5, v2: 200 });
    expect(val(dilution({ c1: 6, c2: 1.5, v2: 250 })).v1).toBeCloseTo(62.5, 12);
    expect(val(dilution({ v1: 25, c2: 0.1, v2: 500 })).c1).toBeCloseTo(2, 12);
  });
  it('refuses to make a solution more concentrated, or anything but 3 known positive values', () => {
    expect(dilution({ c1: 1, v1: 10, c2: 2 }).ok).toBe(false);
    expect(dilution({ c1: 1, v1: 10 }).ok).toBe(false);
    expect(dilution({ c1: 1, v1: 10, c2: 0.5, v2: 20 }).ok).toBe(false);
    expect(dilution({ c1: 0, v1: 10, c2: 0.5 }).ok).toBe(false);
    expect(dilution({ c1: -1, v1: 10, c2: 0.5 }).ok).toBe(false);
  });
});

describe('massToPrepare', () => {
  it('mass = c × V × M', () => {
    expect(val(massToPrepare(0.1, 0.25, 'NaCl'))).toBeCloseTo(0.1 * 0.25 * 58.44, 9);
  });
  it('explains bad input', () => {
    expect(massToPrepare(0.1, 0.25, 'Xx').ok).toBe(false);
    expect(massToPrepare(-0.1, 0.25, 'NaCl').ok).toBe(false);
    expect(massToPrepare(0.1, 0, 'NaCl').ok).toBe(false);
  });
});

describe('molality', () => {
  it('mol of solute per kg of solvent', () => {
    expect(val(molality(0.5, 0.25))).toBeCloseTo(2, 12);
    expect(molality(0.5, 0).ok).toBe(false);
  });
});

describe('convertConcentration', () => {
  it('converts without extra data when none is needed', () => {
    expect(val(convertConcentration(1, 'ppm', 'ppb', {}))).toBeCloseTo(1000, 9);
    expect(val(convertConcentration(1, 'w/w', 'ppm', {}))).toBeCloseTo(10000, 9);
    expect(val(convertConcentration(2.5, 'w/v', 'w/v', {}))).toBe(2.5);
  });

  it('uses the molar mass for mol/dm³ ⇄ w/v', () => {
    expect(val(convertConcentration(1, 'mol/dm3', 'w/v', { molarMass: 58.44 }))).toBeCloseTo(5.844, 9);
    expect(val(convertConcentration(5.844, 'w/v', 'mol/dm3', { molarMass: 58.44 }))).toBeCloseTo(1, 9);
  });

  it('asks for the solution density when volume and mass of solution must be linked', () => {
    const r = convertConcentration(1, 'mol/dm3', 'mol/kg', {});
    expect(r.ok).toBe(false);
    expect(!r.ok && r.reasonTh).toMatch(/ความหนาแน่นของสารละลาย/);
    expect(!r.ok && r.reasonTh).toMatch(/มวลต่อโมลของตัวถูกละลาย/);
    expect(!r.ok && r.reasonTh).not.toMatch(/ตัวทำละลาย|ความหนาแน่นของตัวถูกละลาย/);
    // 1.00 mol/dm³, M = 58.44, density 1.04 g/mL: 1040 g solution − 58.44 g solute = 981.56 g water
    expect(val(convertConcentration(1, 'mol/dm3', 'mol/kg', { molarMass: 58.44, solutionDensity: 1.04 }))).toBeCloseTo(1 / 0.98156, 9);
    expect(val(convertConcentration(10, 'w/w', 'mol/dm3', { molarMass: 40, solutionDensity: 1.1 }))).toBeCloseTo(2.75, 9);
  });

  it('mole fraction needs the solvent molar mass', () => {
    expect(convertConcentration(1, 'mol/kg', 'x', {}).ok).toBe(false);
    // 1 mol solute in 1000 g water (M 18.015): x = 1 / (1 + 55.509…)
    expect(val(convertConcentration(1, 'mol/kg', 'x', { solventMolarMass: 18.015 }))).toBeCloseTo(1 / (1 + 1000 / 18.015), 12);
    expect(val(convertConcentration(1 / (1 + 1000 / 18.015), 'x', 'mol/kg', { solventMolarMass: 18.015 }))).toBeCloseTo(1, 9);
  });

  it('volume percent needs the solute density to become a mass', () => {
    expect(convertConcentration(40, 'v/v', 'w/v', {}).ok).toBe(false);
    expect(val(convertConcentration(40, 'v/v', 'w/v', { soluteDensity: 0.789 }))).toBeCloseTo(40 * 0.789, 9);
  });

  it('refuses zero, negative or impossible values instead of returning NaN', () => {
    expect(convertConcentration(0, 'ppm', 'ppb', {}).ok).toBe(false);
    expect(convertConcentration(-1, 'ppm', 'ppb', {}).ok).toBe(false);
    expect(convertConcentration(120, 'w/w', 'ppm', {}).ok).toBe(false);
    expect(convertConcentration(1, 'x', 'mol/kg', { solventMolarMass: 18.015 }).ok).toBe(false);
    expect(convertConcentration(1, 'mol/dm3', 'w/v', { molarMass: -5 }).ok).toBe(false);
  });
});

describe('chapter 5 CHECKS (concentration)', () => {
  it('recompute quiz answers', async () => {
    const { CHECKS } = await import('@/lib/chemistry-engine/checks');
    expect(CHECKS.dilution!({ c1: 2, v1: 50, c2: 0.5 })).toBeCloseTo(200, 12);
    expect(CHECKS.dilution!({ c1: 6, c2: 1.5, v2: 250 })).toBeCloseTo(62.5, 12);
    expect(() => CHECKS.dilution!({ c1: 1, v1: 10, c2: 2 })).toThrow();
    expect(CHECKS.massToPrepare!({ conc: 0.1, volume: 0.25, formula: 'NaCl' })).toBeCloseTo(1.461, 3);
    expect(CHECKS.molality!({ mass: 18.0156, formula: 'C6H12O6', solventMass: 500 })).toBeCloseTo(0.2, 4);
    expect(CHECKS.convertConcentration!({ value: 1, from: 'mol/dm3', to: 'w/v', molarMass: 58.44 })).toBeCloseTo(5.844, 9);
    expect(() => CHECKS.convertConcentration!({ value: 1, from: 'mol/dm3', to: 'mol/kg' })).toThrow();
    expect(() => CHECKS.convertConcentration!({ value: 1, from: 'M', to: 'w/v', molarMass: 58.44 })).toThrow(/unknown concentration unit/);
  });
});
