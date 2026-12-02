/** Pure helpers for the half-life simulator (PLAN §7.1 #5). */
import { remainingAmount } from '@/lib/chemistry-engine/nuclear';

/** N(t) sampled at `points` evenly spaced times from 0 to `halfLives` × t½. */
export function decayCurve(n0: number, halfLife: number, halfLives: number, points: number): [number, number][] {
  const tMax = halfLives * halfLife;
  return Array.from({ length: points }, (_, i) => {
    const t = (i * tMax) / (points - 1);
    return [t, remainingAmount(n0, t, halfLife)];
  });
}

export function halfLifeMarkers(halfLife: number, count: number): { x: number; label: string }[] {
  return Array.from({ length: count }, (_, i) => ({ x: (i + 1) * halfLife, label: `${i + 1} t½` }));
}

const nice = (v: number) => String(Number(v.toPrecision(4)));

export function halfLifeSummary(o: { name: string; n0: number; t: number; halfLife: number; timeUnit: string; amountUnit: string }): string {
  const left = remainingAmount(o.n0, o.t, o.halfLife);
  const k = o.t / o.halfLife;
  return (
    `${o.name} ครึ่งชีวิต ${nice(o.halfLife)} ${o.timeUnit} เวลาผ่านไป ${nice(o.t)} ${o.timeUnit} คือ ${nice(k)} ครึ่งชีวิต ` +
    `จาก ${nice(o.n0)} ${o.amountUnit} เหลือ ${nice(left)} ${o.amountUnit} (${nice((left / o.n0) * 100)}% ของเริ่มต้น)`
  );
}
