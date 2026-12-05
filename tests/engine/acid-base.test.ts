import { describe, expect, it } from 'vitest';
import { equivalenceVolume, solvePH, titrationCurve, type AcidBaseSpecies } from '@/lib/chemistry-engine/acid-base';

const ok = <T>(r: { ok: true; value: T } | { ok: false; reasonTh: string }): T => {
  if (!r.ok) throw new Error(r.reasonTh);
  return r.value;
};
const pH = (s: AcidBaseSpecies[]) => ok(solvePH(s)).pH;

describe('solvePH (exact charge balance, Kw = 1.0e-14)', () => {
  it('strong acid and strong base', () => {
    expect(pH([{ kind: 'strong-acid', c: 0.01 }])).toBeCloseTo(2, 6);
    expect(pH([{ kind: 'strong-base', c: 0.01 }])).toBeCloseTo(12, 6);
  });

  it('pure water is 7.00', () => {
    expect(pH([])).toBeCloseTo(7, 9);
  });

  it('very dilute HCl (1.0e-8 M) is just below 7, not 8: water counts', () => {
    const p = pH([{ kind: 'strong-acid', c: 1e-8 }]);
    expect(p).toBeLessThan(7);
    expect(p).toBeCloseTo(6.98, 2);
  });

  it('a weak acid never gives pH > 7, at any concentration from 1e-8 to 1 M (50 values)', () => {
    for (let i = 0; i < 50; i++) {
      const c = 10 ** (-8 + (8 * i) / 49);
      expect(pH([{ kind: 'weak-acid', c, K: 1.8e-5 }]), String(c)).toBeLessThan(7);
      expect(pH([{ kind: 'weak-base', c, K: 1.8e-5 }]), String(c)).toBeGreaterThan(7);
    }
  });

  it('weak acid 0.10 M, Ka = 1.8e-5: matches the exact quadratic h² + Ka·h − Ka·C = 0', () => {
    const Ka = 1.8e-5;
    const c = 0.1;
    const h = (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * c)) / 2;
    const r = ok(solvePH([{ kind: 'weak-acid', c, K: Ka }]));
    expect(r.h / h).toBeCloseTo(1, 5);
    expect(r.percentIonization!).toBeCloseTo((100 * h) / c, 3);
    expect(r.approxPH!).toBeCloseTo(-Math.log10(Math.sqrt(Ka * c)), 9);
    expect(r.approxValid).toBe(true);
  });

  it('flags the √(Ka·C) shortcut when more than 5 % ionizes', () => {
    const r = ok(solvePH([{ kind: 'weak-acid', c: 0.01, K: 1e-2 }]));
    expect(r.approxValid).toBe(false);
    expect(Math.abs(r.pH - r.approxPH!)).toBeGreaterThan(0.1);
  });

  it('pH + pOH = 14', () => {
    const r = ok(solvePH([{ kind: 'weak-base', c: 0.05, K: 1.8e-5 }]));
    expect(-Math.log10(r.h) - Math.log10(r.oh)).toBeCloseTo(14, 9);
  });

  it('a buffer (weak acid + its salt) resists added strong acid far better than water', () => {
    const buffer = (extra: number) => pH([{ kind: 'weak-acid', c: 0.2, K: 1.8e-5 }, { kind: 'strong-base', c: 0.1 }, { kind: 'strong-acid', c: extra }]);
    const water = (extra: number) => pH([{ kind: 'strong-acid', c: extra }]);
    const dBuffer = buffer(0) - buffer(0.01);
    const dWater = 7 - water(0.01);
    expect(dBuffer).toBeLessThan(0.1);
    expect(dWater).toBeGreaterThan(4);
  });

  it('refuses 0 < C < 1e-8, negative C, and a weak species without K', () => {
    expect(solvePH([{ kind: 'strong-acid', c: 1e-9 }]).ok).toBe(false);
    expect(solvePH([{ kind: 'strong-acid', c: -1 }]).ok).toBe(false);
    expect(solvePH([{ kind: 'weak-acid', c: 0.1 }]).ok).toBe(false);
  });
});

describe('titration', () => {
  it('equivalence volume: 25.0 cm³ of 0.10 M HCl needs 25.0 cm³ of 0.10 M NaOH', () => {
    expect(equivalenceVolume({ kind: 'strong-acid', c: 0.1, volumeCm3: 25 }, { kind: 'strong-base', c: 0.1 })).toBeCloseTo(25, 12);
    expect(equivalenceVolume({ kind: 'weak-acid', c: 0.1, K: 1.8e-5, volumeCm3: 20 }, { kind: 'strong-base', c: 0.2 })).toBeCloseTo(10, 12);
  });

  it('curves only rise (acid titrated with base) or only fall (base titrated with acid)', () => {
    const cases: [AcidBaseSpecies & { volumeCm3: number }, AcidBaseSpecies, 1 | -1][] = [
      [{ kind: 'strong-acid', c: 0.1, volumeCm3: 25 }, { kind: 'strong-base', c: 0.1 }, 1],
      [{ kind: 'weak-acid', c: 0.1, K: 1.8e-5, volumeCm3: 25 }, { kind: 'strong-base', c: 0.1 }, 1],
      [{ kind: 'weak-base', c: 0.1, K: 1.8e-5, volumeCm3: 25 }, { kind: 'strong-acid', c: 0.1 }, -1],
    ];
    for (const [a, t, sign] of cases) {
      const curve = titrationCurve(a, t, 50, 0.5);
      expect(curve[0]!.v).toBe(0);
      expect(curve.at(-1)!.v).toBeCloseTo(50, 9);
      for (let i = 1; i < curve.length; i++) expect(sign * (curve[i]!.pH - curve[i - 1]!.pH), `${a.kind} at ${curve[i]!.v}`).toBeGreaterThan(0);
    }
  });

  it('pH at equivalence: 7 for strong–strong, above 7 for weak acid–strong base, below 7 for weak base–strong acid', () => {
    const at = (a: AcidBaseSpecies & { volumeCm3: number }, t: AcidBaseSpecies) => titrationCurve(a, t, 25, 25)[1]!.pH;
    expect(at({ kind: 'strong-acid', c: 0.1, volumeCm3: 25 }, { kind: 'strong-base', c: 0.1 })).toBeCloseTo(7, 6);
    expect(at({ kind: 'weak-acid', c: 0.1, K: 1.8e-5, volumeCm3: 25 }, { kind: 'strong-base', c: 0.1 })).toBeGreaterThan(8);
    expect(at({ kind: 'weak-base', c: 0.1, K: 1.8e-5, volumeCm3: 25 }, { kind: 'strong-acid', c: 0.1 })).toBeLessThan(6);
  });
});

describe('CHECKS for chapter 10', () => {
  it('pH, pOH, percentIonization, equivalenceVolume, unknownConcentration', async () => {
    const { CHECKS } = await import('@/lib/chemistry-engine/checks');
    expect(CHECKS.pH!({ kind: 'strong-acid', c: 0.01 })).toBeCloseTo(2, 6);
    expect(CHECKS.pOH!({ kind: 'strong-acid', c: 0.01 })).toBeCloseTo(12, 6);
    expect(CHECKS.percentIonization!({ kind: 'weak-acid', c: 0.1, K: 1.8e-5 })).toBeCloseTo(1.333, 2);
    expect(CHECKS.equivalenceVolume!({ ca: 0.1, va: 25, ct: 0.1 })).toBeCloseTo(25, 12);
    expect(CHECKS.unknownConcentration!({ ct: 0.1, vt: 20, va: 25 })).toBeCloseTo(0.08, 12);
  });
});
