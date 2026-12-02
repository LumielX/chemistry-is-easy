import { describe, expect, it } from 'vitest';
import { ELEMENTS, ELEMENT_BY_SYMBOL, SOURCES as ELEMENT_SOURCES } from '@/lib/chemistry-engine/data/elements';

const el = (s: string) => {
  const e = ELEMENT_BY_SYMBOL.get(s);
  if (!e) throw new Error(`no element ${s}`);
  return e;
};

describe('element table', () => {
  it('has 118 elements numbered 1–118 with unique symbols', () => {
    expect(ELEMENTS).toHaveLength(118);
    expect(ELEMENTS.map((e) => e.z)).toEqual(Array.from({ length: 118 }, (_, i) => i + 1));
    expect(new Set(ELEMENTS.map((e) => e.symbol)).size).toBe(118);
  });

  it.each([
    ['H', 1, 1, 's'],
    ['He', 1, 18, 's'],
    ['B', 2, 13, 'p'],
    ['Na', 3, 1, 's'],
    ['Ar', 3, 18, 'p'],
    ['Sc', 4, 3, 'd'],
    ['Fe', 4, 8, 'd'],
    ['Zn', 4, 12, 'd'],
    ['Ga', 4, 13, 'p'],
    ['La', 6, 3, 'd'],
    ['Ce', 6, null, 'f'],
    ['Lu', 6, null, 'f'],
    ['Hf', 6, 4, 'd'],
    ['Au', 6, 11, 'd'],
    ['Rn', 6, 18, 'p'],
    ['Ac', 7, 3, 'd'],
    ['Lr', 7, null, 'f'],
    ['Og', 7, 18, 'p'],
  ] as const)('places %s in period %i, group %s, block %s', (sym, period, group, block) => {
    expect(el(sym)).toMatchObject({ period, group, block });
  });

  it('converts PubChem ionization energy from eV to kJ/mol', () => {
    // H: 13.598 eV × 96.485 kJ mol⁻¹ eV⁻¹ ≈ 1312 kJ/mol
    expect(el('H').ionizationEnergyEv).toBe(13.598);
    expect(el('H').ionizationEnergy).toBe(1312);
  });
});

describe('data sources', () => {
  it.each([['elements', ELEMENT_SOURCES], ['constants', CONSTANT_SOURCES]] as const)('%s exports dated sources', (_name, sources) => {
    expect(sources.length).toBeGreaterThan(0);
    for (const s of sources) {
      expect(s.url).toMatch(/^https:\/\//);
      expect(s.accessed).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(s.fields.length).toBeGreaterThan(0);
    }
  });
});

import { CONSTANTS, SOURCES as CONSTANT_SOURCES } from '@/lib/chemistry-engine/data/constants';
import { molarMass } from '@/lib/chemistry-engine/formula/mass';
import { parseFormula } from '@/lib/chemistry-engine/formula/parse';

describe('atomic weights (CIAAW abridged 2024)', () => {
  it.each([
    ['H', 1.008],
    ['C', 12.011],
    ['O', 15.999],
    ['Cl', 35.45],
    ['Fe', 55.845],
    ['Cu', 63.546],
    ['U', 238.03],
  ] as const)('%s = %d', (sym, w) => expect(el(sym).atomicWeight).toBe(w));

  it('leaves elements without a standard atomic weight as null', () => {
    for (const s of ['Tc', 'Pm', 'Po', 'Rn', 'Fr', 'Ra', 'Np', 'Pu', 'Og']) expect(el(s).atomicWeight).toBeNull();
    expect(ELEMENTS.filter((e) => e.atomicWeight !== null)).toHaveLength(84);
  });

  it('gives the molar mass of water and of copper(II) sulfate pentahydrate', () => {
    const m = (f: string) => {
      const r = parseFormula(f);
      if (!r.ok) throw new Error(f);
      return molarMass(r.value.counts);
    };
    expect(m('H2O')).toBeCloseTo(18.015, 3);
    expect(m('CuSO4·5H2O')).toBeCloseTo(249.68, 2);
  });

  it('refuses a molar mass for an element without a standard atomic weight', () => {
    expect(() => molarMass({ Pu: 1 })).toThrow(/Pu/);
  });
});

describe('Thai element names (ORST / Royal Gazette 2550)', () => {
  it.each([
    ['H', 'ไฮโดรเจน'],
    ['S', 'กำมะถัน'],
    ['Au', 'ทองคำ'],
    ['Al', 'อะลูมิเนียม'],
  ] as const)('%s → %s', (sym, name) => expect(el(sym).nameTh).toBe(name));

  it('has a name for Z 1–111 and none (unverified) for 112–118', () => {
    expect(ELEMENTS.filter((e) => e.z <= 111).every((e) => e.nameTh)).toBe(true);
    expect(ELEMENTS.filter((e) => e.z > 111).every((e) => e.nameTh === null)).toBe(true);
  });

  it('uses SARA AM, not NIKHAHIT + SARA AA', () => {
    expect(ELEMENTS.some((e) => e.nameTh?.includes('\u0e4d\u0e32'))).toBe(false);
  });
});

describe('constants', () => {
  it('holds the exact CODATA 2022 values', () => {
    expect(CONSTANTS.N_A.value).toBe(6.02214076e23);
    expect(CONSTANTS.R.value).toBeCloseTo(8.314462618, 9);
    expect(CONSTANTS.F.value).toBeCloseTo(96485.33212, 5);
  });

  it('holds the curriculum values used in teaching (DECISIONS D-007)', () => {
    expect(CONSTANTS.N_A_CURRICULUM.value).toBe(6.02e23);
    expect(CONSTANTS.MOLAR_VOLUME_STP.value).toBe(22.4);
    expect(CONSTANTS.KW_25C.value).toBe(1.0e-14);
  });

  it('cites a source for every constant', () => {
    for (const c of Object.values(CONSTANTS)) expect(c.source.length).toBeGreaterThan(0);
    for (const s of CONSTANT_SOURCES) expect(s.accessed).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe('element sources', () => {
  it('cites CIAAW for atomic weights and ORST for Thai names', () => {
    const fields = ELEMENT_SOURCES.flatMap((s) => s.fields);
    expect(fields).toContain('atomicWeight');
    expect(fields).toContain('nameTh');
    expect(ELEMENT_SOURCES.find((s) => s.fields.includes('atomicWeight'))?.url).toContain('ciaaw.org');
  });
});

import { GHS, SOURCES as GHS_SOURCES } from '@/lib/chemistry-engine/data/ghs';

describe('GHS pictograms', () => {
  it('has all nine codes with English and Thai names', () => {
    expect(Object.keys(GHS).sort()).toEqual(['GHS01', 'GHS02', 'GHS03', 'GHS04', 'GHS05', 'GHS06', 'GHS07', 'GHS08', 'GHS09']);
    for (const g of Object.values(GHS)) {
      expect(g.pictogramEn.length).toBeGreaterThan(2);
      expect(g.nameTh.length).toBeGreaterThan(1);
    }
    expect(GHS.GHS05.pictogramEn).toBe('Corrosion');
  });
  it('cites a dated source', () => {
    expect(GHS_SOURCES[0]?.accessed).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
