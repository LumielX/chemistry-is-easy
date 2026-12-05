/**
 * Chapter 8: rates from concentration–time data. The rate is always reported
 * as a positive number and divided by the substance's coefficient in the
 * balanced equation, so every substance in a reaction gives the same rate.
 * Rate laws and reaction orders are outside the curriculum (PLAN §7.1 #18).
 */
import { fail, okResult, type Result } from './result';

/** |c₂ − c₁| ÷ (t₂ − t₁) ÷ coefficient. */
export function averageRate(c1: number, c2: number, t1: number, t2: number, coefficient: number): Result<number> {
  if (![c1, c2, t1, t2, coefficient].every(Number.isFinite)) return fail('ต้องใส่ตัวเลขให้ครบทุกช่อง');
  if (c1 < 0 || c2 < 0) return fail('ความเข้มข้นต้องไม่ติดลบ');
  if (!(t2 > t1)) return fail('เวลาตอนหลัง (t₂) ต้องมากกว่าเวลาตอนแรก (t₁)');
  if (!(coefficient > 0)) return fail('เลขสัมประสิทธิ์ต้องมากกว่า 0');
  return okResult(Math.abs(c2 - c1) / (t2 - t1) / coefficient);
}

/**
 * Slope of the curve at time t from the data itself (central difference).
 * At a data point it uses the points on each side; between two data points it
 * uses the chord of that interval. The end points have data on one side only,
 * so they are refused.
 */
export function tangentSlope(points: readonly (readonly [number, number])[], t: number): Result<number> {
  if (points.length < 3) return fail('ต้องมีข้อมูลอย่างน้อย 3 จุด');
  for (let i = 1; i < points.length; i++) {
    if (!(points[i]![0] > points[i - 1]![0])) return fail('เวลาในข้อมูลต้องเพิ่มขึ้นทีละจุด');
  }
  if (!Number.isFinite(t)) return fail('ต้องใส่เวลาเป็นตัวเลข');
  const first = points[0]![0];
  const last = points[points.length - 1]![0];
  if (t <= first || t >= last)
    return fail(`หาความชันได้เฉพาะเวลาที่อยู่ระหว่าง ${first} ถึง ${last} (ไม่รวมปลายทั้งสอง เพราะต้องมีข้อมูลทั้งก่อนและหลังเวลานั้น)`);
  const at = points.findIndex((p) => p[0] === t);
  if (at > 0) {
    const [x0, y0] = points[at - 1]!;
    const [x1, y1] = points[at + 1]!;
    return okResult((y1 - y0) / (x1 - x0));
  }
  const i = points.findIndex((p) => p[0] > t);
  const [x0, y0] = points[i - 1]!;
  const [x1, y1] = points[i]!;
  return okResult((y1 - y0) / (x1 - x0));
}

/** A signed slope (mol/dm³ per s) as a positive rate per coefficient. */
export const rateFromSlope = (slope: number, coefficient: number): number => Math.abs(slope) / coefficient;
