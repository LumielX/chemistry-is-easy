import { describe, expect, it } from 'vitest';
import { evalPoly, polyFromRoots, polyMul, realRootsInInterval } from '@/lib/chemistry-engine/roots';

describe('realRootsInInterval', () => {
  it('x² − 4 has roots −2 and 2, in increasing order', () => {
    const r = realRootsInInterval([1, 0, -4], -10, 10);
    expect(r).toHaveLength(2);
    expect(r[0]).toBeCloseTo(-2, 10);
    expect(r[1]).toBeCloseTo(2, 10);
  });

  it('only roots inside [lo, hi]', () => {
    const r = realRootsInInterval([1, 0, -4], 0, 10);
    expect(r).toHaveLength(1);
    expect(r[0]).toBeCloseTo(2, 10);
  });

  it('linear, cubic and quartic', () => {
    expect(realRootsInInterval([2, -3], -5, 5)[0]).toBeCloseTo(1.5, 12);
    const cubic = polyFromRoots([-1, 0.5, 3]);
    const rc = realRootsInInterval(cubic, -10, 10);
    expect(rc.map((x) => Number(x.toFixed(9)))).toEqual([-1, 0.5, 3]);
    const quartic = polyFromRoots([-2, -0.25, 0.1, 4]);
    expect(realRootsInInterval(quartic, -10, 10).map((x) => Number(x.toFixed(9)))).toEqual([-2, -0.25, 0.1, 4]);
  });

  it('finds a double root (touching zero) once', () => {
    const r = realRootsInInterval(polyFromRoots([1, 1, 3]), -10, 10);
    expect(r).toHaveLength(2);
    expect(r[0]).toBeCloseTo(1, 6);
    expect(r[1]).toBeCloseTo(3, 9);
  });

  it('no real roots: x² + 1', () => {
    expect(realRootsInInterval([1, 0, 1], -10, 10)).toEqual([]);
  });

  it('ignores leading zeros and refuses degree above 4', () => {
    expect(realRootsInInterval([0, 0, 1, -1], -5, 5)[0]).toBeCloseTo(1, 12);
    expect(() => realRootsInInterval([1, 0, 0, 0, 0, -1], -5, 5)).toThrow();
  });

  it('polynomial helpers', () => {
    expect(polyMul([1, -1], [1, 1])).toEqual([1, 0, -1]);
    expect(evalPoly([1, 0, -4], 3)).toBe(5);
  });
});

describe('M.5 review: tiny coefficients', () => {
  it('scaling a polynomial does not change its roots', () => {
    const a = realRootsInInterval([1e-14, -3e-14, 2e-14], 0, 5);
    expect(a.map((x) => Number(x.toFixed(9)))).toEqual([1, 2]);
    const b = realRootsInInterval([1, -3e-7, 2e-14], 0, 1);
    expect(b).toHaveLength(2);
    expect(b[0]! / 1e-7).toBeCloseTo(1, 6);
    expect(b[1]! / 2e-7).toBeCloseTo(1, 6);
  });
});
