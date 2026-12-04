import { describe, expect, it } from 'vitest';
import { ELEMENTS } from '@/lib/chemistry-engine/data/elements';
import { ionicAlongGroup, trendAlong, trendSummary } from '@/lib/simulators/periodic-trends';

describe('trendAlong', () => {
  it('walks a period from left to right; x is the position on the line, so no empty gap between groups 2 and 13', () => {
    const t = trendAlong('ionizationEnergy', { kind: 'period', n: 3 });
    expect(t.elements.map((e) => e.symbol)).toEqual(['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar']);
    expect(t.points.map((p) => p[0])).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it('walks a group from top to bottom (group 3 in the Thai layout starts at period 4)', () => {
    const t = trendAlong('electronegativity', { kind: 'group', n: 1 });
    expect(t.elements[0]!.symbol).toBe('H');
    expect(trendAlong('ionizationEnergy', { kind: 'group', n: 3 }).points.map((p) => p[0])).toEqual([1, 2, 3, 4]);
  });

  it('lists elements with no value instead of estimating them', () => {
    const t = trendAlong('electronAffinity', { kind: 'period', n: 2 });
    const expectedMissing = ELEMENTS.filter((e) => e.period === 2 && e.group !== null && e.electronAffinity === null).map((e) => e.symbol);
    expect(t.missing).toEqual(expectedMissing);
    expect(t.points).toHaveLength(t.elements.length - t.missing.length);
  });

  it('separates noble gases (excluded on purpose) from elements with no data in the radius trend', () => {
    const t = trendAlong('atomicRadius', { kind: 'period', n: 4 });
    expect(t.excluded).toEqual(['Kr']);
    expect(t.missing).toEqual(['Mn', 'Fe', 'Co']);
    expect(trendSummary('atomicRadius', { kind: 'period', n: 4 })).toMatch(/ไม่รวม Kr \(เว็บนี้ไม่นำแก๊สมีตระกูล/);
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
      if (i > 0 && (up ? p[1] < vals[i - 1]! : p[1] > vals[i - 1]!)) expect(s).toContain(t.elements.filter((e) => !t.missing.includes(e.symbol) && !t.excluded.includes(e.symbol))[i]!.symbol);
    });
  });
});

describe('ionicAlongGroup (ionic radius beside atomic radius, D-014)', () => {
  it('gives the group ion radii by period, from the Shannon table only', () => {
    // One point per element down the group; NaN where the table has no ion, so readouts never borrow a neighbour's value.
    expect(ionicAlongGroup(1)).toEqual({ label: 'รัศมีไอออน (ประจุ 1+)', points: [[1, NaN], [2, 76], [3, 102], [4, 138], [5, 152], [6, 167], [7, NaN]] });
    expect(ionicAlongGroup(17)).toEqual({ label: 'รัศมีไอออน (ประจุ 1−)', points: [[1, 133], [2, 181], [3, 196], [4, 220], [5, NaN], [6, NaN]] });
    expect(ionicAlongGroup(15)?.note).toMatch(/N³⁻.*4/);
  });
  it('returns null for groups whose ions the tool does not cover', () => {
    expect(ionicAlongGroup(14)).toBeNull();
    expect(ionicAlongGroup(18)).toBeNull();
  });
});

describe('crosshair readout on the ionic series (M.4 review)', () => {
  it('shows no value at elements without an ion instead of the nearest one', async () => {
    const { valuesAt } = await import('@/lib/simulators/plot');
    const g1 = ionicAlongGroup(1)!;
    const at = (x: number) => valuesAt([{ id: 'ionic', label: g1.label, points: g1.points }], x)[0]!.y;
    expect(at(1)).toBeNaN(); // H: no H⁺ radius in the table (was 76, Li⁺)
    expect(at(7)).toBeNaN(); // Fr (was 167, Cs⁺)
    expect(at(2)).toBe(76);
    const g16 = ionicAlongGroup(16)!;
    const lower = g16.points.filter((p) => p[0] >= 4).map((p) => p[1]);
    expect(lower.every((v) => Number.isNaN(v))).toBe(true); // Se, Te, Po, Lv (was 184, S²⁻)
  });
});
