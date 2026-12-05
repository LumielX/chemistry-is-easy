import { describe, expect, it } from 'vitest';
import { CATALYST_EA_FACTOR, createReactor, effectiveEa, setTemperature, stepReactor, type ReactorOptions } from '@/lib/chemistry-engine/collision';

const base: ReactorOptions = {
  a: 40,
  b: 36,
  temperature: 300,
  activationEnergy: 2.5,
  orientationWindow: 180,
  catalyst: false,
  surface: 'lump',
  seed: 1,
};

/** Runs `seconds` of simulated time at 60 steps per second; returns totals. */
function run(opts: ReactorOptions, seconds = 4) {
  const r = createReactor(opts);
  let collisions = 0;
  let reactions = 0;
  for (let i = 0; i < seconds * 60; i++) {
    const s = stepReactor(r, 1 / 60);
    collisions += s.collisions;
    reactions += s.reactions;
  }
  return { collisions, reactions, r };
}

/** Mean number of reactions over 20 seeds. */
function meanReactions(change: Partial<ReactorOptions>): number {
  let total = 0;
  for (let seed = 1; seed <= 20; seed++) total += run({ ...base, ...change, seed }).reactions;
  return total / 20;
}

describe('collision model (hypothetical A + B → C)', () => {
  it('the same seed gives the same run', () => {
    const x = run(base);
    const y = run(base);
    expect(x.collisions).toBe(y.collisions);
    expect(x.reactions).toBe(y.reactions);
  });

  it('keeps every moving particle inside the box', () => {
    const { r } = run(base, 6);
    for (const p of [...r.a, ...r.c]) {
      expect(p.x).toBeGreaterThanOrEqual(r.radius - 1e-9);
      expect(p.x).toBeLessThanOrEqual(r.width - r.radius + 1e-9);
      expect(p.y).toBeGreaterThanOrEqual(r.radius - 1e-9);
      expect(p.y).toBeLessThanOrEqual(r.height - r.radius + 1e-9);
    }
  });

  it('conserves particles: each reaction uses one A and one B and makes one C', () => {
    const { r, reactions } = run(base);
    expect(r.a.length + reactions).toBe(base.a);
    expect(r.b.filter((x) => x.alive).length + reactions).toBe(base.b);
    expect(r.c.length).toBe(reactions);
  });

  it('a huge activation energy gives collisions but no reactions', () => {
    const { collisions, reactions } = run({ ...base, activationEnergy: 1e9 });
    expect(collisions).toBeGreaterThan(0);
    expect(reactions).toBe(0);
  });

  it('a zero-width orientation window gives no reactions even with Ea = 0', () => {
    const { collisions, reactions } = run({ ...base, activationEnergy: 0, orientationWindow: 0 });
    expect(collisions).toBeGreaterThan(0);
    expect(reactions).toBe(0);
  });

  it('Ea = 0 and any orientation: every collision reacts', () => {
    const { collisions, reactions } = run({ ...base, activationEnergy: 0, orientationWindow: 360 });
    expect(reactions).toBeGreaterThan(0);
    expect(reactions).toBe(collisions);
  });

  it('higher temperature gives more reactions (mean of 20 seeds)', () => {
    expect(meanReactions({ temperature: 450 })).toBeGreaterThan(meanReactions({ temperature: 300 }));
  }, 30_000);

  it('higher concentration of A gives more reactions (mean of 20 seeds)', () => {
    expect(meanReactions({ a: 80 })).toBeGreaterThan(meanReactions({ a: 40 }));
  }, 30_000);

  it('the same solid in small pieces gives more reactions than one lump (mean of 20 seeds)', () => {
    expect(meanReactions({ surface: 'pieces' })).toBeGreaterThan(meanReactions({ surface: 'lump' }));
  }, 30_000);

  it('a catalyst lowers Ea and gives more reactions (mean of 20 seeds)', () => {
    expect(effectiveEa({ activationEnergy: 2.5, catalyst: true })).toBeCloseTo(2.5 * CATALYST_EA_FACTOR, 12);
    expect(effectiveEa({ activationEnergy: 2.5, catalyst: false })).toBe(2.5);
    expect(meanReactions({ catalyst: true })).toBeGreaterThan(meanReactions({ catalyst: false }));
  }, 30_000);

  it('setTemperature rescales speeds by √(T₂ ÷ T₁)', () => {
    const r = createReactor(base);
    const v0 = Math.hypot(r.a[0]!.vx, r.a[0]!.vy);
    setTemperature(r, 1200);
    expect(Math.hypot(r.a[0]!.vx, r.a[0]!.vy)).toBeCloseTo(v0 * 2, 9);
    expect(r.temperature).toBe(1200);
  });

  it('caps the particle counts and survives a huge time step', () => {
    const r = createReactor({ ...base, a: 10_000, b: 10_000 });
    expect(r.a.length).toBeLessThanOrEqual(150);
    expect(r.b.length).toBeLessThanOrEqual(100);
    stepReactor(r, 5);
    for (const p of r.a) {
      expect(p.x).toBeGreaterThanOrEqual(r.radius - 1e-9);
      expect(p.x).toBeLessThanOrEqual(r.width - r.radius + 1e-9);
    }
  });
});
