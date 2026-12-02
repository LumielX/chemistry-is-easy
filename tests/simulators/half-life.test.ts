import { describe, expect, it } from 'vitest';
import { decayCurve, halfLifeMarkers, halfLifeSummary } from '@/lib/simulators/half-life';

describe('decayCurve', () => {
  it('samples N(t) from 0 to the given number of half-lives', () => {
    const pts = decayCurve(100, 8, 4, 41);
    expect(pts).toHaveLength(41);
    expect(pts[0]).toEqual([0, 100]);
    expect(pts[10]![0]).toBeCloseTo(8, 10);
    expect(pts[10]![1]).toBeCloseTo(50, 10);
    expect(pts[40]).toEqual([32, 6.25]);
  });
});

describe('halfLifeMarkers', () => {
  it('marks each whole half-life with a label', () => {
    expect(halfLifeMarkers(5730, 3)).toEqual([
      { x: 5730, label: '1 t½' },
      { x: 11460, label: '2 t½' },
      { x: 17190, label: '3 t½' },
    ]);
  });
});

describe('halfLifeSummary', () => {
  it('says how many half-lives passed and how much is left, with units', () => {
    const s = halfLifeSummary({ name: 'คาร์บอน-14', n0: 100, t: 11460, halfLife: 5730, timeUnit: 'ปี', amountUnit: 'g' });
    expect(s).toContain('คาร์บอน-14');
    expect(s).toContain('2 ครึ่งชีวิต');
    expect(s).toContain('25 g');
    expect(s).toContain('25%');
  });

  it('rounds non-whole half-lives sensibly', () => {
    const s = halfLifeSummary({ name: 'สารสมมุติ', n0: 80, t: 10, halfLife: 8, timeUnit: 'วัน', amountUnit: 'g' });
    expect(s).toContain('1.25 ครึ่งชีวิต');
  });
});
