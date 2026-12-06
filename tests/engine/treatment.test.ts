/**
 * Wastewater treatment (chapter 14, D-029). Scenarios and criteria are
 * hypothetical (ค่าสมมุติในโจทย์); Ksp from Saylor Appendix B. pH comes from a
 * charge balance in which metal ions above their Ksp precipitate as hydroxides.
 */
import { describe, expect, it } from 'vitest';
import { CHECKS } from '@/lib/chemistry-engine/checks';
import { SCENARIOS } from '@/lib/chemistry-engine/data/treatment-scenarios';
import { molarMassOf } from '@/lib/chemistry-engine/mole';
import { criteriaTh, evaluate, neutralizerDose, precipitantDose, solveTreatment } from '@/lib/chemistry-engine/treatment';

const zn = SCENARIOS.find((s) => s.id === 'plating-zn')!;
const nife = SCENARIOS.find((s) => s.id === 'metal-ni-fe')!;
const M = (f: string) => {
  const r = molarMassOf(f);
  if (!r.ok) throw new Error(f);
  return r.value;
};
const value = <T>(r: { ok: true; value: T } | { ok: false; reasonTh: string }): T => {
  if (!r.ok) throw new Error(r.reasonTh);
  return r.value;
};

describe('neutralizerDose (by hand: base = acid + OH⁻ taken by precipitation + [OH⁻] − [H⁺])', () => {
  it('to pH 7 nothing precipitates yet, so NaOH = acid only: 0.010 mol/L × 1000 L = 10 mol', () => {
    const d = value(neutralizerDose(zn, 'NaOH', 7));
    expect(d.mol).toBeCloseTo(10, 6);
    expect(d.massG).toBeCloseTo(10 * M('NaOH'), 4);
    expect(d.cost).toBeCloseTo((10 * M('NaOH')) / 1000 * 20, 6);
  });

  it('to pH 8.5 zinc precipitates and takes 2 OH⁻ per Zn²⁺', () => {
    const znMol = 50e-3 / M('Zn');
    const oh = 10 ** -5.5;
    const left = 3e-17 / oh ** 2;
    const perL = 0.01 + 2 * (znMol - left) + oh - 10 ** -8.5;
    expect(value(neutralizerDose(zn, 'NaOH', 8.5)).mol).toBeCloseTo(perL * 1000, 6);
  });

  it('Ca(OH)₂ gives 2 OH⁻, so half as many moles as NaOH', () => {
    expect(value(neutralizerDose(zn, 'CaOH2', 8.5)).mol).toBeCloseTo(value(neutralizerDose(zn, 'NaOH', 8.5)).mol / 2, 6);
  });

  it('refuses a pH that Ca(OH)₂ cannot reach because it does not dissolve enough', () => {
    expect(neutralizerDose(zn, 'CaOH2', 13).ok).toBe(false);
  });
});

describe('solveTreatment and evaluate', () => {
  it('adding exactly the dose for pH 8.6 gives pH 8.6 and passes', () => {
    const d = value(neutralizerDose(zn, 'NaOH', 8.6));
    const s = value(solveTreatment(zn, [{ reagentId: 'NaOH', massG: d.massG }]));
    expect(s.pH).toBeCloseTo(8.6, 6);
    const e = evaluate(zn, [{ reagentId: 'NaOH', massG: d.massG }]);
    expect(e.passes).toBe(true);
    expect(e.failsTh).toEqual([]);
    expect(e.totalCost).toBeCloseTo(d.cost, 6);
  });

  it('too little base: pH and zinc both fail, and each failure names the hypothetical criterion', () => {
    const e = evaluate(zn, [{ reagentId: 'NaOH', massG: 200 }]);
    expect(e.passes).toBe(false);
    expect(e.failsTh).toHaveLength(2);
    for (const f of e.failsTh) expect(f).toMatch(/ค่าสมมุติในโจทย์/);
  });

  it('pH 7 neutralises the acid but leaves zinc above the limit (precipitation needs a higher pH)', () => {
    const e = evaluate(zn, [{ reagentId: 'NaOH', massG: value(neutralizerDose(zn, 'NaOH', 7)).massG }]);
    expect(e.passes).toBe(false);
    expect(e.failsTh.join(' ')).toMatch(/Zn/);
  });

  it('too much base fails the upper pH limit', () => {
    const e = evaluate(zn, [{ reagentId: 'NaOH', massG: value(neutralizerDose(zn, 'NaOH', 10)).massG }]);
    expect(e.passes).toBe(false);
    expect(e.failsTh.join(' ')).toMatch(/pH/);
  });

  it('nickel and iron(III): iron is gone long before nickel, and pH 8.9 passes both', () => {
    const mass = value(neutralizerDose(nife, 'CaOH2', 8.9)).massG;
    const s = value(solveTreatment(nife, [{ reagentId: 'CaOH2', massG: mass }]));
    expect(s.remainingMgPerL.Fe3!).toBeLessThan(1e-12);
    expect(evaluate(nife, [{ reagentId: 'CaOH2', massG: mass }]).passes).toBe(true);
  });

  it('several additions add up, and an empty list leaves the acidic water unchanged', () => {
    const a = value(solveTreatment(zn, [{ reagentId: 'NaOH', massG: 300 }, { reagentId: 'NaOH', massG: 200 }]));
    const b = value(solveTreatment(zn, [{ reagentId: 'NaOH', massG: 500 }]));
    expect(a.pH).toBeCloseTo(b.pH, 9);
    expect(value(solveTreatment(zn, [])).pH).toBeCloseTo(2, 2);
  });
});

describe('precipitantDose (chapter 6: mole ratio M²⁺ : OH⁻ = 1 : 2)', () => {
  it('the stoichiometric NaOH for zinc alone is 2 × mol Zn', () => {
    const znMol = (50e-3 / M('Zn')) * 1000;
    const d = value(precipitantDose(zn, 'NaOH'));
    expect(d.massG).toBeCloseTo(2 * znMol * M('NaOH'), 4);
    // Acid + metal stoichiometry together lands near the equivalence point; the zinc left is reported.
    expect(d.remainingMgPerL).toBeGreaterThan(0);
  });
});

describe('the criteria are labelled hypothetical, and a CHECK exists for quizzes', () => {
  it('every criterion text says ค่าสมมุติในโจทย์', () => {
    for (const s of SCENARIOS) for (const c of criteriaTh(s)) expect(c).toMatch(/ค่าสมมุติในโจทย์/);
  });

  it('CHECKS.neutralizerMass matches neutralizerDose', () => {
    expect(CHECKS.neutralizerMass!({ scenario: 'plating-zn', reagent: 'NaOH', pH: 7 })).toBeCloseTo(10 * M('NaOH'), 4);
  });
});
