import { describe, expect, it } from 'vitest';
import { ELEMENTS } from '@/lib/chemistry-engine/data/elements';
import { trendAlong, trendSummary } from '@/lib/simulators/periodic-trends';

describe('trendAlong', () => {
  it('walks a period from left to right by group', () => {
    const t = trendAlong('ionizationEnergy', { kind: 'period', n: 3 });
    expect(t.elements.map((e) => e.symbol)).toEqual(['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar']);
    expect(t.points.map((p) => p[0])).toEqual([1, 2, 13, 14, 15, 16, 17, 18]);
  });

  it('walks a group from top to bottom by period', () => {
    const t = trendAlong('electronegativity', { kind: 'group', n: 1 });
    expect(t.elements[0]!.symbol).toBe('H');
    expect(t.points.map((p) => p[0])).toEqual(t.elements.map((e) => e.period));
  });

  it('lists elements with no value instead of estimating them', () => {
    const t = trendAlong('electronAffinity', { kind: 'period', n: 2 });
    const expectedMissing = ELEMENTS.filter((e) => e.period === 2 && e.group !== null && e.electronAffinity === null).map((e) => e.symbol);
    expect(t.missing).toEqual(expectedMissing);
    expect(t.points).toHaveLength(t.elements.length - t.missing.length);
  });
});

describe('trendSummary', () => {
  it('states the overall direction and names each element that breaks it', () => {
    const s = trendSummary('ionizationEnergy', { kind: 'period', n: 3 });
    expect(s).toContain('คาบที่ 3');
    expect(s).toMatch(/เพิ่มขึ้น|ลดลง/);
    // Wherever the data dips against the overall direction, the summary names that element.
    const t = trendAlong('ionizationEnergy', { kind: 'period', n: 3 });
    const vals = t.points.map((p) => p[1]);
    const up = vals.at(-1)! > vals[0]!;
    t.points.forEach((p, i) => {
      if (i > 0 && (up ? p[1] < vals[i - 1]! : p[1] > vals[i - 1]!)) expect(s).toContain(t.elements.filter((e) => !t.missing.includes(e.symbol))[i]!.symbol);
    });
  });
});
