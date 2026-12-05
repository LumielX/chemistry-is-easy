/**
 * Chapter 8: a 2D collision model for a hypothetical reaction A + B → C
 * (PLAN §7.1 #17, D-008). A moves (as in a solution or a gas); B is a solid
 * made of touching atoms, as one lump or as several small pieces, so only
 * atoms on the outside can be hit. An A–B collision makes C only when BOTH
 * - A meets B with its reactive side, within the orientation window, AND
 * - the collision energy ½(v ÷ V₀)² is at least the activation energy.
 * Energies are in the model's own units: at 300 K the mean energy is 1 unit.
 * A catalyst lowers the activation energy (CATALYST_EA_FACTOR, the model's own
 * choice). Speeds are drawn from the 2D thermal distribution, and A takes a
 * new speed for the current temperature each time it hits a wall, so the
 * temperature is held by the walls. A does not collide with A.
 */
import { mulberry32 } from './random';

export const MAX_A = 150;
export const MAX_B = 100;
export const REF_TEMPERATURE = 300;
/** Speed scale V₀ (model units per second) at 300 K. */
export const V0 = 110;
/** A catalyst halves the activation energy in this model. */
export const CATALYST_EA_FACTOR = 0.5;
export const BOX_W = 400;
export const BOX_H = 300;
export const RADIUS = 6;

export type Surface = 'lump' | 'pieces';

export interface ReactorOptions {
  a: number;
  b: number;
  /** K. */
  temperature: number;
  /** Model energy units. */
  activationEnergy: number;
  /** Degrees (0–360) of A's outline that can react. */
  orientationWindow: number;
  catalyst: boolean;
  surface: Surface;
  seed: number;
}

export interface Mover {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Direction the reactive side faces (rad) and its turning rate (rad/s). */
  angle: number;
  spin: number;
}

export interface Atom {
  x: number;
  y: number;
  alive: boolean;
}

export interface Reactor {
  a: Mover[];
  b: Atom[];
  c: Mover[];
  width: number;
  height: number;
  radius: number;
  temperature: number;
  activationEnergy: number;
  orientationWindow: number;
  catalyst: boolean;
  surface: Surface;
  time: number;
  rand: () => number;
}

export const effectiveEa = (o: { activationEnergy: number; catalyst: boolean }): number =>
  o.catalyst ? o.activationEnergy * CATALYST_EA_FACTOR : o.activationEnergy;

/** Collision energy of A against a fixed atom, in model units. */
export const collisionEnergy = (vx: number, vy: number): number => ((vx * vx + vy * vy) / (V0 * V0)) / 2;

/** One velocity from the 2D thermal distribution at temperature T (each component normal with σ = V₀√(T/300)). */
function thermalVelocity(rand: () => number, temperature: number): [number, number] {
  const sigma = V0 * Math.sqrt(temperature / REF_TEMPERATURE);
  const speed = sigma * Math.sqrt(-2 * Math.log(1 - rand()));
  const dir = rand() * Math.PI * 2;
  return [speed * Math.cos(dir), speed * Math.sin(dir)];
}

/** Square-ish blocks of touching atoms: one in the middle, or four spread out. */
function buildSolid(count: number, surface: Surface, r: number): Atom[] {
  const pieces = surface === 'pieces' ? 4 : 1;
  const centres: [number, number][] =
    pieces === 1
      ? [[BOX_W / 2, BOX_H / 2]]
      : [
          [BOX_W * 0.3, BOX_H * 0.3],
          [BOX_W * 0.7, BOX_H * 0.3],
          [BOX_W * 0.3, BOX_H * 0.7],
          [BOX_W * 0.7, BOX_H * 0.7],
        ];
  const atoms: Atom[] = [];
  for (let p = 0; p < pieces; p++) {
    const n = Math.floor(count / pieces) + (p < count % pieces ? 1 : 0);
    const side = Math.ceil(Math.sqrt(n));
    const [cx, cy] = centres[p]!;
    for (let k = 0; k < n; k++) {
      const col = k % side;
      const row = Math.floor(k / side);
      atoms.push({ x: cx + (col - (side - 1) / 2) * 2 * r, y: cy + (row - (side - 1) / 2) * 2 * r, alive: true });
    }
  }
  return atoms;
}

export function createReactor(o: ReactorOptions): Reactor {
  const rand = mulberry32(o.seed);
  const r = RADIUS;
  const b = buildSolid(Math.max(0, Math.min(MAX_B, Math.floor(o.b))), o.surface, r);
  const nA = Math.max(0, Math.min(MAX_A, Math.floor(o.a)));
  const a: Mover[] = [];
  let tries = 0;
  while (a.length < nA && tries < nA * 200) {
    tries++;
    const x = r + rand() * (BOX_W - 2 * r);
    const y = r + rand() * (BOX_H - 2 * r);
    if (b.some((t) => (t.x - x) ** 2 + (t.y - y) ** 2 < (2.2 * r) ** 2)) continue;
    const [vx, vy] = thermalVelocity(rand, o.temperature);
    a.push({ x, y, vx, vy, angle: rand() * Math.PI * 2, spin: (rand() - 0.5) * 6 });
  }
  return {
    a,
    b,
    c: [],
    width: BOX_W,
    height: BOX_H,
    radius: r,
    temperature: o.temperature,
    activationEnergy: o.activationEnergy,
    orientationWindow: o.orientationWindow,
    catalyst: o.catalyst,
    surface: o.surface,
    time: 0,
    rand,
  };
}

/** Changes the temperature now: every moving particle's speed scales by √(T₂ ÷ T₁). */
export function setTemperature(r: Reactor, temperature: number): void {
  if (!(temperature > 0) || temperature === r.temperature) return;
  const k = Math.sqrt(temperature / r.temperature);
  for (const p of [...r.a, ...r.c]) {
    p.vx *= k;
    p.vy *= k;
  }
  r.temperature = temperature;
}

/** Smallest signed difference between two angles, in degrees (0–180). */
function angleGap(a: number, b: number): number {
  const d = Math.abs((((a - b) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI);
  return (d * 180) / Math.PI;
}

/** Moves a particle and bounces it off the walls; returns true if it hit a wall. */
function move(p: Mover, dt: number, r: Reactor): boolean {
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  p.angle += p.spin * dt;
  let hit = false;
  const lo = r.radius;
  if (p.x < lo || p.x > r.width - lo) {
    p.x = Math.min(r.width - lo, Math.max(lo, p.x));
    p.vx = p.x <= lo ? Math.abs(p.vx) : -Math.abs(p.vx);
    hit = true;
  }
  if (p.y < lo || p.y > r.height - lo) {
    p.y = Math.min(r.height - lo, Math.max(lo, p.y));
    p.vy = p.y <= lo ? Math.abs(p.vy) : -Math.abs(p.vy);
    hit = true;
  }
  return hit;
}

/** Takes a new thermal speed after a wall hit, keeping the direction away from the wall. */
function thermalise(p: Mover, r: Reactor): void {
  const [vx, vy] = thermalVelocity(r.rand, r.temperature);
  const speed = Math.hypot(vx, vy);
  const dir = Math.hypot(p.vx, p.vy) || 1;
  p.vx = (p.vx / dir) * speed;
  p.vy = (p.vy / dir) * speed;
}

/** Advances the reactor by dt seconds (split into small sub-steps); returns A–B collisions and reactions in that time. */
export function stepReactor(r: Reactor, dt: number): { collisions: number; reactions: number } {
  let collisions = 0;
  let reactions = 0;
  if (!(dt > 0)) return { collisions, reactions };
  const ea = effectiveEa(r);
  const twoR = 2 * r.radius;
  const vmax = Math.max(1, ...r.a.map((p) => Math.hypot(p.vx, p.vy)), ...r.c.map((p) => Math.hypot(p.vx, p.vy)));
  const steps = Math.min(2000, Math.max(1, Math.ceil((vmax * dt) / (r.radius / 2))));
  const h = dt / steps;
  for (let s = 0; s < steps; s++) {
    for (const p of r.c) if (move(p, h, r)) thermalise(p, r);
    for (let i = r.a.length - 1; i >= 0; i--) {
      const p = r.a[i]!;
      if (move(p, h, r)) thermalise(p, r);
      for (const t of r.b) {
        if (!t.alive) continue;
        const dx = p.x - t.x;
        const dy = p.y - t.y;
        const d2 = dx * dx + dy * dy;
        if (d2 >= twoR * twoR) continue;
        const d = Math.sqrt(d2) || 1e-9;
        const nx = dx / d;
        const ny = dy / d;
        const vn = p.vx * nx + p.vy * ny;
        if (vn >= 0) continue; // already moving apart
        collisions++;
        const facing = angleGap(p.angle, Math.atan2(-ny, -nx)) <= r.orientationWindow / 2;
        if (facing && collisionEnergy(p.vx, p.vy) >= ea) {
          reactions++;
          t.alive = false;
          r.a.splice(i, 1);
          r.c.push({ x: t.x, y: t.y, vx: p.vx, vy: p.vy, angle: p.angle, spin: p.spin });
          break;
        }
        // Not effective: bounce off elastically and step out of the overlap.
        p.vx -= 2 * vn * nx;
        p.vy -= 2 * vn * ny;
        p.x = t.x + nx * twoR;
        p.y = t.y + ny * twoR;
        break;
      }
    }
  }
  r.time += dt;
  return { collisions, reactions };
}
