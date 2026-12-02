import { describe, expect, it } from 'vitest';
import { MAX_SERIES, SERIES_STYLES, linePath, linearScale, nearestIndex, niceTicks, valuesAt } from '@/lib/simulators/plot';

describe('niceTicks', () => {
  it('picks round steps (1, 2 or 5 × 10^n) inside the range', () => {
    expect(niceTicks(0, 10, 5)).toEqual([0, 2, 4, 6, 8, 10]);
    expect(niceTicks(0, 1, 5)).toEqual([0, 0.2, 0.4, 0.6, 0.8, 1]);
    expect(niceTicks(0, 5730 * 4, 5)).toEqual([0, 5000, 10000, 15000, 20000]);
    expect(niceTicks(380, 750, 4)).toEqual([400, 500, 600, 700]);
  });

  it('never returns float noise like 0.30000000000000004', () => {
    for (const t of niceTicks(0, 1, 10)) expect(String(t).length).toBeLessThan(6);
  });

  it('handles an empty or reversed range without looping forever', () => {
    expect(niceTicks(3, 3, 5)).toEqual([3]);
    expect(niceTicks(10, 0, 5)).toEqual(niceTicks(0, 10, 5));
    expect(niceTicks(0, Number.NaN, 5)).toEqual([]);
  });
});

describe('linearScale', () => {
  it('maps the domain onto the range, including an inverted y axis', () => {
    expect(linearScale([0, 10], [0, 100])(2.5)).toBe(25);
    expect(linearScale([0, 100], [300, 0])(25)).toBe(225);
  });
  it('maps a zero-width domain to the middle of the range instead of NaN', () => {
    expect(linearScale([5, 5], [0, 100])(5)).toBe(50);
  });
});

describe('linePath', () => {
  it('builds an SVG path, skipping non-finite points', () => {
    const x = linearScale([0, 2], [0, 200]);
    const y = linearScale([0, 1], [100, 0]);
    expect(linePath([[0, 1], [1, 0.5], [2, 0.25]], x, y)).toBe('M0 0 L100 50 L200 75');
    expect(linePath([[0, 1], [1, Number.NaN], [2, 0]], x, y)).toBe('M0 0 M200 100');
  });
});

describe('series styles (dataviz: fixed order, never colour alone)', () => {
  it('has a fixed colour order from theme tokens and a different dash for every series', () => {
    expect(MAX_SERIES).toBe(4);
    expect(SERIES_STYLES.map((s) => s.color)).toEqual(['var(--strand-quantities)', 'var(--primary)', 'var(--strand-organic)', 'var(--strand-structure)']);
    expect(new Set(SERIES_STYLES.map((s) => s.dash)).size).toBe(4);
  });
});

describe('hover snapping', () => {
  it('snaps to the nearest x in a sorted list', () => {
    const xs = [0, 1, 2, 4, 8];
    expect(nearestIndex(xs, -3)).toBe(0);
    expect(nearestIndex(xs, 2.9)).toBe(2);
    expect(nearestIndex(xs, 3.1)).toBe(3);
    expect(nearestIndex(xs, 100)).toBe(4);
    expect(nearestIndex([], 1)).toBe(-1);
  });

  it('reads every series at one x (the tooltip lists all of them)', () => {
    const series = [
      { id: 'a', label: 'A', points: [[0, 10], [1, 5], [2, 2.5]] as [number, number][] },
      { id: 'b', label: 'B', points: [[0, 0], [2, 7.5]] as [number, number][] },
    ];
    expect(valuesAt(series, 1)).toEqual([
      { id: 'a', label: 'A', x: 1, y: 5 },
      { id: 'b', label: 'B', x: 0, y: 0 },
    ]);
  });
});

