import { describe, expect, it } from 'vitest';
import { GRAHAM_PAIRS, fronts, grahamState, grahamSummary } from '@/lib/simulators/graham-diffusion';

describe('graham-diffusion simulator', () => {
  it('NH₃ and HCl meet nearer the HCl end, at about 59 % of the tube from the NH₃ end', () => {
    const s = grahamState('NH3', 'HCl', 100);
    expect(s.ok).toBe(true);
    if (!s.ok) return;
    expect(s.meetCm).toBeGreaterThan(59);
    expect(s.meetCm).toBeLessThan(60);
    expect(s.ratio).toBeCloseTo(Math.sqrt(s.m2 / s.m1), 12);
  });

  it('the two fronts move at Graham rates and touch exactly at the meeting point at t = 1', () => {
    const s = grahamState('H2', 'O2', 100);
    if (!s.ok) throw new Error();
    const f = fronts(s, 1);
    expect(f.left).toBeCloseTo(s.meetCm, 9);
    expect(f.right).toBeCloseTo(s.meetCm, 9);
    const half = fronts(s, 0.5);
    expect(half.left).toBeCloseTo(s.meetCm / 2, 9);
    expect(fronts(s, 2).left).toBeCloseTo(s.meetCm, 9); // stops when they meet
  });

  it('accepts typed formulas and explains a bad one', () => {
    expect(grahamState('CO2', 'He', 50).ok).toBe(true);
    expect(grahamState('Xx', 'He', 50).ok).toBe(false);
    expect(grahamState('H2', 'H2', 0).ok).toBe(false);
  });

  it('says it is a simple model', () => {
    const s = grahamState('NH3', 'HCl', 100);
    if (!s.ok) throw new Error();
    expect(grahamSummary(s)).toMatch(/แบบจำลองอย่างง่าย/);
  });

  it('every preset pair works', () => {
    for (const p of GRAHAM_PAIRS) expect(grahamState(p.a, p.b, 100).ok, p.id).toBe(true);
  });
});
