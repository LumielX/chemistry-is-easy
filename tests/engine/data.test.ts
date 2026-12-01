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
  it.each([['elements', ELEMENT_SOURCES]] as const)('%s exports dated sources', (_name, sources) => {
    expect(sources.length).toBeGreaterThan(0);
    for (const s of sources) {
      expect(s.url).toMatch(/^https:\/\//);
      expect(s.accessed).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(s.fields.length).toBeGreaterThan(0);
    }
  });
});
