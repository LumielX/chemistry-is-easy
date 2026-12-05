import { describe, expect, it } from 'vitest';
import { MAX_PARTICLES, createBox, kineticEnergy, stepBox } from '@/lib/chemistry-engine/particles';

const opts = { count: 80, radius: 3, width: 400, height: 300, speed: 120, seed: 7 };

describe('particle box', () => {
  it('keeps every particle inside the box over 1000 steps', () => {
    const box = createBox(opts);
    for (let i = 0; i < 1000; i++) stepBox(box, 1 / 60);
    for (const p of box.particles) {
      expect(p.x).toBeGreaterThanOrEqual(box.radius);
      expect(p.x).toBeLessThanOrEqual(box.width - box.radius);
      expect(p.y).toBeGreaterThanOrEqual(box.radius);
      expect(p.y).toBeLessThanOrEqual(box.height - box.radius);
    }
  });

  it('wall collisions are elastic: total kinetic energy stays constant within 1e-9', () => {
    const box = createBox(opts);
    const ke0 = kineticEnergy(box);
    for (let i = 0; i < 1000; i++) stepBox(box, 1 / 60);
    expect(Math.abs(kineticEnergy(box) - ke0) / ke0).toBeLessThan(1e-9);
  });

  it('counts wall hits, and even a huge time step cannot push a particle out', () => {
    const box = createBox(opts);
    let hits = 0;
    for (let i = 0; i < 120; i++) hits += stepBox(box, 1 / 60).wallHits;
    expect(hits).toBeGreaterThan(0);
    stepBox(box, 50);
    expect(box.particles.every((p) => p.x >= box.radius && p.x <= box.width - box.radius)).toBe(true);
  });

  it('the same seed gives the same positions', () => {
    const a = createBox(opts);
    const b = createBox(opts);
    for (let i = 0; i < 100; i++) {
      stepBox(a, 1 / 60);
      stepBox(b, 1 / 60);
    }
    expect(a.particles).toEqual(b.particles);
    expect(createBox({ ...opts, seed: 8 }).particles).not.toEqual(createBox(opts).particles);
  });

  it(`caps the number of particles at ${200}`, () => {
    expect(MAX_PARTICLES).toBe(200);
    expect(createBox({ ...opts, count: 5000 }).particles).toHaveLength(200);
  });

  it('a faster speed (higher temperature) hits the walls more often', () => {
    const slow = createBox({ ...opts, speed: 60 });
    const fast = createBox({ ...opts, speed: 240 });
    let a = 0;
    let b = 0;
    for (let i = 0; i < 300; i++) {
      a += stepBox(slow, 1 / 60).wallHits;
      b += stepBox(fast, 1 / 60).wallHits;
    }
    expect(b).toBeGreaterThan(a);
  });
});
