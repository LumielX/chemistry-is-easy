import { describe, expect, it } from 'vitest';
import { EXAMPLES, analyse, empiricalSummary, examplePercents } from '@/lib/simulators/empirical-formula';

describe('empirical-formula simulator', () => {
  it('every example recovers its empirical and molecular formula from percents rounded to 1 decimal', () => {
    for (const ex of EXAMPLES) {
      const a = analyse(examplePercents(ex), 'percent', ex.molarMass);
      expect(a.empirical.ok, ex.id).toBe(true);
      if (!a.empirical.ok) continue;
      expect(a.empirical.value.formula, ex.id).toBe(ex.empirical);
      if (ex.molarMass === null) expect(a.molecular, `${ex.id}: ionic, no molecular formula`).toBeNull();
      else expect(a.molecular && a.molecular.ok && a.molecular.value.formula, ex.id).toBe(ex.molecular);
    }
  });

  it('example percents are computed from the formula, not typed in', () => {
    const glucose = EXAMPLES.find((e) => e.molecular === 'C6H12O6')!;
    expect(examplePercents(glucose)).toEqual([
      { symbol: 'C', value: 40.0 },
      { symbol: 'H', value: 6.7 },
      { symbol: 'O', value: 53.3 },
    ]);
    // molar mass from atomic weights, rounded to 2 decimals
    expect(glucose.molarMass).toBeCloseTo(180.16, 2);
  });

  it('reports the percent total and warns outside 100 ± 0.5', () => {
    const ok = analyse([{ symbol: 'C', value: 40.2 }, { symbol: 'H', value: 6.7 }, { symbol: 'O', value: 53.5 }], 'percent');
    expect(ok.percentSum).toBeCloseTo(100.4, 9);
    expect(ok.empirical.ok).toBe(true);
    const off = analyse([{ symbol: 'C', value: 40 }, { symbol: 'H', value: 6.7 }, { symbol: 'O', value: 50 }], 'percent');
    expect(off.empirical.ok).toBe(false);
    expect(empiricalSummary(off)).toMatch(/96\.7/);
  });

  it('says plainly when no small whole-number ratio exists', () => {
    const a = analyse([{ symbol: 'C', value: 12.011 }, { symbol: 'H', value: 1.37 * 1.008 }], 'mass');
    expect(a.empirical.ok).toBe(false);
    expect(empiricalSummary(a)).toMatch(/จำนวนเต็ม/);
  });

  it('summarises the steps and the molecular formula', () => {
    const benzene = EXAMPLES.find((e) => e.molecular === 'C6H6')!;
    const s = empiricalSummary(analyse(examplePercents(benzene), 'percent', benzene.molarMass));
    expect(s).toMatch(/CH/);
    expect(s).toMatch(/C6H6|C₆H₆/);
  });

  it('skips the molecular formula when no molar mass is given', () => {
    const a = analyse([{ symbol: 'C', value: 40.0 }, { symbol: 'H', value: 6.7 }, { symbol: 'O', value: 53.3 }], 'percent');
    expect(a.molecular).toBeNull();
  });
});
