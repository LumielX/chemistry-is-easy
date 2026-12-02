import { describe, expect, it } from 'vitest';
import { SI_PREFIXES, SOURCES, convertUnit } from '@/lib/chemistry-engine/units';
import { CHECKS } from '@/lib/chemistry-engine/checks';

describe('SI prefixes (BIPM)', () => {
  it('has the 24 prefixes with the right powers', () => {
    expect(SI_PREFIXES).toHaveLength(24);
    const p = (s: string) => SI_PREFIXES.find((x) => x.symbol === s)!.power;
    expect([p('k'), p('m'), p('µ'), p('n'), p('c'), p('d'), p('M'), p('G')]).toEqual([3, -3, -6, -9, -2, -1, 6, 9]);
    expect(SOURCES[0]!.url).toContain('bipm.org');
  });
});

describe('convertUnit', () => {
  it.each([
    [1, 'L', 'mL', 1000],
    [250, 'mL', 'L', 0.25],
    [1, 'dm3', 'L', 1],
    [1, 'cm3', 'mL', 1],
    [2.5, 'kg', 'g', 2500],
    [1, 'µg', 'g', 1e-6],
    [1, 'ug', 'mg', 1e-3],
    [3.0, 'cm', 'm', 0.03],
    [1, 'm3', 'L', 1000],
  ] as const)('%d %s = %d %s', (v, from, to, want) => {
    expect(convertUnit(v, from, to)).toBeCloseTo(want, 12);
  });
  it('refuses to convert between different quantities', () => {
    expect(() => convertUnit(1, 'g', 'mL')).toThrow(/ต่างชนิด/);
    expect(() => convertUnit(1, 'xg', 'g')).toThrow();
  });
});

describe('chapter 1 checks', () => {
  it('exposes significant-figure and unit checks for quiz answers', () => {
    expect(CHECKS.sigfigCount!({ value: '0.00520' })).toBe(3);
    expect(CHECKS.roundSigFigs!({ value: '12.349', n: 3 })).toBe(12.3);
    expect(CHECKS.convertUnit!({ value: 250, from: 'mL', to: 'L' })).toBe(0.25);
  });
});
