import { describe, expect, it } from 'vitest';
import { boilingPointElevation, freezingPointDepression } from '@/lib/chemistry-engine/colligative';
import { LIQUIDS, SOURCES as LIQUID_SOURCES, liquid } from '@/lib/chemistry-engine/data/liquids';
import { SOLUTES, SOURCES as SOLUTE_SOURCES, solute } from '@/lib/chemistry-engine/data/solutes';
import { SOLVENTS, SOURCES as SOLVENT_SOURCES, solvent } from '@/lib/chemistry-engine/data/solvents';

const val = <T,>(r: { ok: true; value: T } | { ok: false; reasonTh: string }): T => {
  if (!r.ok) throw new Error(r.reasonTh);
  return r.value;
};

describe('solvent constants (docs/research/ch05.md T5, CK-12 16.13 only; D-017)', () => {
  it('has the CK-12 table, with Kf written as a positive number', () => {
    // docs/research/ch05.md T5 Table A
    const expected: Record<string, [number, number, number, number]> = {
      water: [0, 1.86, 100, 0.512],
      'acetic-acid': [16.6, 3.9, 117.9, 3.07],
      camphor: [178.8, 39.7, 207.4, 5.61],
      naphthalene: [80.2, 6.94, 217.7, 5.8],
      phenol: [40.9, 7.4, 181.8, 3.6],
    };
    expect(SOLVENTS.map((s) => s.id).sort()).toEqual(Object.keys(expected).sort());
    // printed strings keep CK-12's trailing zeros and agree with the numbers
    for (const s of SOLVENTS) for (const k of ['freezingPoint', 'kf', 'boilingPoint', 'kb'] as const) expect(Number(s.printed[k]), `${s.id} ${k}`).toBe(s[k]);
    expect(solvent('acetic-acid').printed.kf).toBe('3.90');
    expect(solvent('water').printed.boilingPoint).toBe('100.00');
    for (const [id, [fp, kf, bp, kb]] of Object.entries(expected)) {
      const s = solvent(id);
      expect([s.freezingPoint, s.kf, s.boilingPoint, s.kb], id).toEqual([fp, kf, bp, kb]);
    }
  });
});

describe('boilingPointElevation and freezingPointDepression', () => {
  it('at 1 mol/kg the change equals the constant', () => {
    for (const s of SOLVENTS) {
      expect(val(boilingPointElevation(s.id, 1)).deltaT, s.id).toBeCloseTo(s.kb, 12);
      expect(val(freezingPointDepression(s.id, 1)).deltaT, s.id).toBeCloseTo(s.kf, 12);
    }
  });

  it('raises the boiling point and lowers the freezing point', () => {
    const b = val(boilingPointElevation('water', 0.5));
    expect(b.deltaT).toBeCloseTo(0.256, 12);
    expect(b.newTemperature).toBeCloseTo(100.256, 12);
    const f = val(freezingPointDepression('water', 0.5));
    expect(f.deltaT).toBeCloseTo(0.93, 12);
    expect(f.newTemperature).toBeCloseTo(-0.93, 12);
  });

  it('warns above 1 mol/kg (the formula holds for dilute solutions)', () => {
    expect(val(boilingPointElevation('water', 0.8)).warnTh).toBeUndefined();
    expect(val(boilingPointElevation('water', 2)).warnTh).toMatch(/เจือจาง/);
    expect(val(freezingPointDepression('water', 2)).warnTh).toMatch(/เจือจาง/);
  });

  it('refuses electrolytes, unknown solvents and non-positive molality', () => {
    const r = freezingPointDepression('water', 0.5, 'nacl');
    expect(r.ok).toBe(false);
    expect(!r.ok && r.reasonTh).toBe('ไม่รองรับ: ตัวถูกละลายแตกตัว ผลจะมากกว่านี้');
    expect(boilingPointElevation('water', 0.5, 'glucose').ok).toBe(true);
    expect(boilingPointElevation('benzene', 1).ok).toBe(false);
    expect(boilingPointElevation('water', 0).ok).toBe(false);
    expect(freezingPointDepression('water', -1).ok).toBe(false);
  });
});

describe('solutes and liquids', () => {
  it('marks ionic solutes as electrolytes (CK-12 16.12, 16.15)', () => {
    expect(solute('nacl').electrolyte).toBe(true);
    expect(solute('cacl2').electrolyte).toBe(true);
    expect(solute('glucose').electrolyte).toBe(false);
    expect(solute('ethylene-glycol').electrolyte).toBe(false);
    expect(SOLUTES.every((s) => s.formula.length > 0)).toBe(true);
  });

  it('has the sourced densities (docs/research/ch05.md T6)', () => {
    expect(liquid('water').density).toBe(0.9982071);
    expect(liquid('water').temperatureC).toBe(20);
    expect(liquid('ethanol').density).toBe(0.7893);
    expect(LIQUIDS).toHaveLength(2);
  });

  it.each([
    ['solvents', SOLVENT_SOURCES],
    ['solutes', SOLUTE_SOURCES],
    ['liquids', LIQUID_SOURCES],
  ] as const)('%s exports dated sources', (_n, sources) => {
    expect(sources.length).toBeGreaterThan(0);
    for (const s of sources) {
      expect(s.accessed).toBe('2026-12-03');
      expect(s.url).toMatch(/^https:\/\//);
    }
  });
});

describe('chapter 5 CHECKS (colligative)', () => {
  it('recompute quiz answers', async () => {
    const { CHECKS } = await import('@/lib/chemistry-engine/checks');
    expect(CHECKS.boilingPointElevation!({ solvent: 'water', molality: 0.5 })).toBeCloseTo(0.256, 12);
    expect(CHECKS.freezingPointDepression!({ solvent: 'water', molality: 0.5 })).toBeCloseTo(0.93, 12);
    expect(CHECKS.solutionBoilingPoint!({ solvent: 'water', molality: 0.5 })).toBeCloseTo(100.256, 12);
    expect(CHECKS.solutionFreezingPoint!({ solvent: 'water', molality: 0.5 })).toBeCloseTo(-0.93, 12);
    expect(() => CHECKS.boilingPointElevation!({ solvent: 'benzene', molality: 1 })).toThrow();
  });
});

describe('impossible temperatures (M.4 review)', () => {
  it('refuses a freezing point below absolute zero and says why', async () => {
    const { CONSTANTS } = await import('@/lib/chemistry-engine/data/constants');
    expect(CONSTANTS.ZERO_CELSIUS_IN_K.value).toBe(273.15);
    // every chapter converts with K = °C + 273 (D-021), so absolute zero is written −273 °C
    expect(CONSTANTS.CELSIUS_OFFSET_COURSE.value).toBe(273);
    // water, m = 806 mol/kg → 0 − 1.86 × 806 = −1499 °C
    const r = freezingPointDepression('water', 806);
    expect(r.ok).toBe(false);
    expect(!r.ok && r.reasonTh).toMatch(/ศูนย์สัมบูรณ์ \(−273 °C\)/);
    // camphor, m = 20 → 178.8 − 39.7 × 20 = −615 °C
    expect(freezingPointDepression('camphor', 20).ok).toBe(false);
    // still fine: water m = 12.9 (antifreeze example) gives −24 °C, with the dilute warning
    const ok = freezingPointDepression('water', 12.9);
    expect(ok.ok && ok.value.warnTh).toMatch(/เจือจาง/);
  });
});
