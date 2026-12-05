import { describe, expect, it } from 'vitest';
import { CONSTANTS } from '@/lib/chemistry-engine/data/constants';
import { R_ATM, combinedGasLaw, grahamRateRatio, meetingPoint, partialPressures, solveIdealGas } from '@/lib/chemistry-engine/gas';

const val = <T,>(r: { ok: true; value: T } | { ok: false; reasonTh: string }): T => {
  if (!r.ok) throw new Error(r.reasonTh);
  return r.value;
};

describe('gas constant in dm³·atm/(mol·K)', () => {
  it('is CODATA R divided by 101.325 J per dm³·atm (1 atm = 101 325 Pa)', () => {
    expect(CONSTANTS.ATM_IN_PA.value).toBe(101325);
    expect(R_ATM).toBeCloseTo(CONSTANTS.R.value / 101.325, 12);
    expect(R_ATM).toBeCloseTo(0.08206, 5);
  });
});

describe('solveIdealGas (PV = nRT)', () => {
  it('1 mol at 1 atm and 273.15 K fills about 22.4 dm³', () => {
    const v = val(solveIdealGas({ P: 1, n: 1, T: 273.15 }, 'V'));
    expect(Math.abs(v - 22.4) / 22.4).toBeLessThanOrEqual(0.001);
  });
  it('solves for any one unknown', () => {
    expect(val(solveIdealGas({ V: 22.414, n: 1, T: 273.15 }, 'P'))).toBeCloseTo(1, 3);
    expect(val(solveIdealGas({ P: 2, V: 10, T: 300 }, 'n'))).toBeCloseTo((2 * 10) / (R_ATM * 300), 12);
    expect(val(solveIdealGas({ P: 1, V: 24.5, n: 1 }, 'T'))).toBeCloseTo(24.5 / R_ATM, 9);
  });
  it('refuses T ≤ 0 K, V ≤ 0, missing values, or asking for a value that was given', () => {
    expect(solveIdealGas({ P: 1, n: 1, T: 0 }, 'V').ok).toBe(false);
    expect(solveIdealGas({ P: 1, n: 1, T: -5 }, 'V').ok).toBe(false);
    expect(solveIdealGas({ P: 1, V: 0, T: 300 }, 'n').ok).toBe(false);
    expect(solveIdealGas({ P: 1, n: 1 }, 'V').ok).toBe(false);
    expect(solveIdealGas({ P: 1, V: 2, n: 1, T: 300 }, 'V').ok).toBe(false);
  });
});

describe('combinedGasLaw (P₁V₁/n₁T₁ = P₂V₂/n₂T₂)', () => {
  const s1 = { P: 1, V: 10, n: 1, T: 300 };
  it("Boyle: doubling P at constant T and n halves V", () => {
    expect(val(combinedGasLaw(s1, { P: 2, n: 1, T: 300 }, 'V'))).toBeCloseTo(5, 12);
  });
  it("Charles: doubling T at constant P doubles V; Gay-Lussac: doubling T at constant V doubles P", () => {
    expect(val(combinedGasLaw(s1, { P: 1, n: 1, T: 600 }, 'V'))).toBeCloseTo(20, 12);
    expect(val(combinedGasLaw(s1, { V: 10, n: 1, T: 600 }, 'P'))).toBeCloseTo(2, 12);
  });
  it('Avogadro: doubling n at constant P and T doubles V', () => {
    expect(val(combinedGasLaw(s1, { P: 1, n: 2, T: 300 }, 'V'))).toBeCloseTo(20, 12);
  });
  it('refuses impossible states instead of returning Infinity', () => {
    expect(combinedGasLaw(s1, { P: 1, n: 1, T: 0 }, 'V').ok).toBe(false);
    expect(combinedGasLaw({ ...s1, V: 0 }, { P: 1, n: 1, T: 300 }, 'V').ok).toBe(false);
    expect(combinedGasLaw(s1, { P: 1, n: 1 }, 'V').ok).toBe(false);
  });
});

describe('partialPressures (Dalton)', () => {
  it('splits the total by mole fraction', () => {
    const p = partialPressures(1.0, [0.78, 0.21, 0.01]);
    expect(p[0]).toBeCloseTo(0.78, 12);
    expect(p.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
    expect(partialPressures(2, [1, 3])).toEqual([0.5, 1.5]);
  });
});

describe("Graham's law", () => {
  it('lighter gas is faster by √(M₂/M₁)', () => {
    expect(grahamRateRatio(4, 16)).toBeCloseTo(2, 12);
  });
  it('NH₃ (17) and HCl (36.5) in a 100 cm tube meet about 59.4 cm from the NH₃ end', () => {
    expect(meetingPoint(17, 36.5, 100)).toBeCloseTo(59.4, 1);
  });
});

describe('chapter 7 CHECKS', () => {
  it('recompute quiz answers', async () => {
    const { CHECKS } = await import('@/lib/chemistry-engine/checks');
    expect(CHECKS.idealGas!({ P: 1, n: 1, T: 273.15, unknown: 'V' })).toBeCloseTo(22.414, 2);
    expect(CHECKS.combinedGas!({ P1: 1, V1: 10, n1: 1, T1: 300, P2: 2, n2: 1, T2: 300, unknown: 'V' })).toBeCloseTo(5, 12);
    expect(CHECKS.partialPressure!({ total: 2, moles: '1,3', index: 1 })).toBeCloseTo(1.5, 12);
    expect(CHECKS.grahamRatio!({ m1: 4, m2: 16 })).toBeCloseTo(2, 12);
    expect(() => CHECKS.idealGas!({ P: 1, n: 1, T: 0, unknown: 'V' })).toThrow();
  });
});
