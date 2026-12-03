import { describe, expect, it } from 'vitest';
import { convertForLab, dilutionSummary, planDilution, preparePlan, prepareSummary } from '@/lib/simulators/solution-prep';

const ok = <T,>(r: { ok: true; value: T } | { ok: false; reasonTh: string }): T => {
  if (!r.ok) throw new Error(r.reasonTh);
  return r.value;
};

describe('solution-prep: from a pure solid', () => {
  it('weighs c × V × M grams and lists the volumetric-flask steps', () => {
    const p = ok(preparePlan('NaCl', 0.1, 250));
    expect(p.mass).toBeCloseTo(0.1 * 0.25 * 58.44, 9);
    expect(p.mol).toBeCloseTo(0.025, 12);
    const text = prepareSummary(p);
    expect(text).toMatch(/1\.46 g/);
    expect(text).toMatch(/ขวดกำหนดปริมาตร/);
    expect(text).toMatch(/250 mL/);
    expect(text).toMatch(/0\.100 mol\/dm³/);
    expect(text).toMatch(/0\.0250 mol/);
  });

  it('points at a bad formula and refuses non-positive amounts', () => {
    const r = preparePlan('Na(Cl', 0.1, 250);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.index).toBe(2);
    expect(preparePlan('NaCl', 0, 250).ok).toBe(false);
  });
});

describe('solution-prep: dilution', () => {
  it('finds the stock volume and says to pipette it into a volumetric flask', () => {
    const d = ok(planDilution({ c1: 2, c2: 0.5, v2: 250 }));
    expect(d.v1).toBeCloseTo(62.5, 12);
    expect(dilutionSummary(d)).toMatch(/ปิเปตต์/);
    expect(dilutionSummary(d)).toMatch(/62\.5 mL/);
  });
  it('refuses to concentrate', () => {
    expect(planDilution({ c1: 0.5, v1: 10, c2: 2 }).ok).toBe(false);
  });
});

describe('solution-prep: unit conversion in water', () => {
  it('asks the user for the solution density when it is needed and not given', () => {
    const r = convertForLab({ value: 1, from: 'mol/dm3', to: 'mol/kg', formula: 'NaCl' });
    expect(r.needsDensity).toBe(true);
    expect(r.result.ok).toBe(false);
    const withDensity = convertForLab({ value: 1, from: 'mol/dm3', to: 'mol/kg', formula: 'NaCl', solutionDensity: 1.04 });
    expect(withDensity.needsDensity).toBe(false);
    expect(ok(withDensity.result)).toBeCloseTo(1 / 0.98156, 9);
  });

  it('uses water as the solvent for mole fraction', () => {
    const r = convertForLab({ value: 1, from: 'mol/kg', to: 'x', formula: 'C6H12O6' });
    expect(ok(r.result)).toBeCloseTo(1 / (1 + 1000 / 18.015), 12);
  });

  it('uses the sourced ethanol density for volume percent', () => {
    const r = convertForLab({ value: 40, from: 'v/v', to: 'w/v', formula: 'C2H6O', liquidSolute: 'ethanol' });
    expect(ok(r.result)).toBeCloseTo(40 * 0.7893, 9);
  });

  it('works without a formula when the molar mass is not needed', () => {
    expect(ok(convertForLab({ value: 2, from: 'ppm', to: 'ppb', formula: '' }).result)).toBeCloseTo(2000, 9);
  });
});
