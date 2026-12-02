/**
 * Radioactive decay (chapter 2): N = N0 × (1/2)^(t / t½). Any consistent unit
 * of time works, as long as t and t½ use the same one.
 */
import { mulberry32 } from './random';
import { fail, okResult, type Result } from './result';

export function remainingAmount(n0: number, t: number, halfLife: number): number {
  return n0 * 0.5 ** (t / halfLife);
}

/** Time for n0 to fall to n: t = t½ × log2(n0 / n). */
export function elapsedTime(n0: number, n: number, halfLife: number): Result<number> {
  if (!(halfLife > 0)) return fail('ครึ่งชีวิตต้องมากกว่าศูนย์');
  if (!(n0 > 0)) return fail('ปริมาณเริ่มต้นต้องมากกว่าศูนย์');
  if (!(n > 0)) return fail('สารกัมมันตรังสีไม่ลดลงจนเป็นศูนย์พอดี ปริมาณที่เหลือต้องมากกว่าศูนย์');
  if (n > n0) return fail('ปริมาณที่เหลือมากกว่าปริมาณเริ่มต้นไม่ได้ เพราะการสลายตัวทำให้สารลดลงเท่านั้น');
  return okResult(halfLife * Math.log2(n0 / n));
}

/** Largest simulation the browser should run in one go (nuclei × steps). */
export const MAX_DECAY_WORK = 2_000_000;

/**
 * Decays `n0` nuclei one by one: in each step of length `dt`, every remaining
 * nucleus decays with probability 1 − (1/2)^(dt / t½). Returns the count after
 * each step, starting with n0 (length steps + 1).
 */
export function simulateDecay(n0: number, halfLife: number, dt: number, steps: number, seed: number): number[] {
  if (!Number.isInteger(n0) || n0 < 0 || !Number.isInteger(steps) || steps < 0 || !(halfLife > 0) || !(dt > 0)) {
    throw new Error('simulateDecay: n0 and steps must be whole numbers ≥ 0, halfLife and dt > 0');
  }
  if (n0 * steps > MAX_DECAY_WORK) throw new Error(`simulateDecay: n0 × steps must not exceed ${MAX_DECAY_WORK}`);
  const p = 1 - 0.5 ** (dt / halfLife);
  const rand = mulberry32(seed);
  const out = [n0];
  let n = n0;
  for (let s = 0; s < steps; s++) {
    let decayed = 0;
    for (let i = 0; i < n; i++) if (rand() < p) decayed++;
    n -= decayed;
    out.push(n);
  }
  return out;
}
