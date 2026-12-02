import { describe, expect, it } from 'vitest';
import { elapsedTime, remainingAmount, simulateDecay } from '@/lib/chemistry-engine/nuclear';
import { mulberry32 } from '@/lib/chemistry-engine/random';

describe('remainingAmount (N = N0 (1/2)^(t / t½))', () => {
  it('halves once per half-life', () => {
    expect(remainingAmount(100, 2 * 5730, 5730)).toBeCloseTo(25, 10);
    expect(remainingAmount(80, 0, 8)).toBe(80);
    expect(remainingAmount(64, 3 * 8, 8)).toBeCloseTo(8, 10);
  });
});

describe('elapsedTime', () => {
  it('counts half-lives back from the amount left', () => {
    expect(elapsedTime(100, 12.5, 8)).toEqual({ ok: true, value: 24 });
  });
  it('rejects amounts that cannot happen, with a Thai reason', () => {
    for (const [n0, n] of [[100, 120], [100, 0], [100, -5], [0, 0]] as const) {
      const r = elapsedTime(n0, n, 8);
      expect(r.ok, `${n0} → ${n}`).toBe(false);
      expect(!r.ok && r.reasonTh.length).toBeGreaterThan(0);
    }
    expect(elapsedTime(100, 50, 0).ok).toBe(false);
  });
});

describe('mulberry32', () => {
  it('is deterministic per seed and stays in [0, 1)', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    const xs = Array.from({ length: 1000 }, () => a());
    expect(xs).toEqual(Array.from({ length: 1000 }, () => b()));
    expect(xs.every((x) => x >= 0 && x < 1)).toBe(true);
    expect(mulberry32(1)()).not.toBe(mulberry32(2)());
  });
});

describe('simulateDecay (random nuclei, seeded)', () => {
  it('leaves about half after one half-life and repeats exactly with the same seed', () => {
    const run = simulateDecay(10000, 1, 0.01, 100, 42);
    expect(run).toHaveLength(101);
    expect(run[0]).toBe(10000);
    expect(run[100]).toBeGreaterThan(4700);
    expect(run[100]).toBeLessThan(5300);
    expect(simulateDecay(10000, 1, 0.01, 100, 42)).toEqual(run);
    expect(run.every((n, i) => i === 0 || n <= run[i - 1]!)).toBe(true);
  });
  it('refuses sizes that would freeze the page', () => {
    expect(() => simulateDecay(1e7, 1, 0.01, 100, 1)).toThrow();
  });
});

describe('chapter 2 CHECKS (quiz answers recomputed by the engine)', async () => {
  const { CHECKS } = await import('@/lib/chemistry-engine/checks');
  it('remainingAmount, elapsedTime and the particle counts', () => {
    expect(CHECKS.remainingAmount!({ n0: 80, t: 24, halfLife: 8 })).toBe(10);
    expect(CHECKS.elapsedTime!({ n0: 100, n: 12.5, halfLife: 8 })).toBe(24);
    expect(() => CHECKS.elapsedTime!({ n0: 100, n: 120, halfLife: 8 })).toThrow();
    expect(CHECKS.neutronCount!({ A: 35, Z: 17 })).toBe(18);
    expect(CHECKS.electronCount!({ Z: 17, charge: -1 })).toBe(18);
    expect(CHECKS.halfLivesElapsed!({ t: 17100, halfLife: 5700 })).toBe(3);
  });
});
