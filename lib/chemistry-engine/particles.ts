/**
 * Chapter 7: a box of point-like particles for the kinetic-theory pictures.
 * Particles move in straight lines and bounce off the walls elastically (speed
 * kept, so the total kinetic energy never changes). They do not collide with
 * each other: the ideal-gas picture. Seeded (mulberry32) so tests and the
 * reduced-motion snapshot are repeatable.
 */
import { mulberry32 } from './random';

export const MAX_PARTICLES = 200;

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface Box {
  particles: Particle[];
  width: number;
  height: number;
  radius: number;
}

export function createBox(opts: { count: number; radius: number; width: number; height: number; speed: number; seed: number }): Box {
  const rand = mulberry32(opts.seed);
  const count = Math.max(0, Math.min(MAX_PARTICLES, Math.floor(opts.count)));
  const r = opts.radius;
  const particles = Array.from({ length: count }, () => {
    const angle = rand() * Math.PI * 2;
    return {
      x: r + rand() * (opts.width - 2 * r),
      y: r + rand() * (opts.height - 2 * r),
      vx: Math.cos(angle) * opts.speed,
      vy: Math.sin(angle) * opts.speed,
    };
  });
  return { particles, width: opts.width, height: opts.height, radius: r };
}

/** Folds a coordinate back into [lo, hi] as a mirror would; returns the new position, whether the velocity flips, and how many bounces. */
function reflect(pos: number, lo: number, hi: number): { pos: number; flip: boolean; bounces: number } {
  const span = hi - lo;
  if (span <= 0) return { pos: lo, flip: false, bounces: 0 };
  const rel = pos - lo;
  const k = Math.floor(rel / span);
  if (k === 0) return { pos, flip: false, bounces: 0 };
  const m = rel - k * span; // 0 ≤ m < span
  const odd = Math.abs(k) % 2 === 1;
  return { pos: lo + (odd ? span - m : m), flip: odd, bounces: Math.abs(k) };
}

/** Advances every particle by dt seconds; returns how many wall collisions happened. */
export function stepBox(box: Box, dt: number): { wallHits: number } {
  let wallHits = 0;
  const r = box.radius;
  for (const p of box.particles) {
    const x = reflect(p.x + p.vx * dt, r, box.width - r);
    const y = reflect(p.y + p.vy * dt, r, box.height - r);
    p.x = x.pos;
    p.y = y.pos;
    if (x.flip) p.vx = -p.vx;
    if (y.flip) p.vy = -p.vy;
    wallHits += x.bounces + y.bounces;
  }
  return { wallHits };
}

/** Σ v² / 2 per unit mass: constant for elastic walls. */
export const kineticEnergy = (box: Box): number => box.particles.reduce((s, p) => s + (p.vx * p.vx + p.vy * p.vy) / 2, 0);
