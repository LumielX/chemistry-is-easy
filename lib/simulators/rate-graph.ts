/**
 * Pure helpers for the rate-graph simulator (PLAN §7.1 #18): average rate
 * between two times, the rate at one time from the slope of the tangent, and
 * an energy diagram with ΔH, Ea and Ea with a catalyst. Rate laws and orders
 * are not taught (outside the curriculum).
 */
import { averageRate, rateFromSlope, tangentSlope } from '@/lib/chemistry-engine/rate';
import { fail, okResult, type Result } from '@/lib/chemistry-engine/result';

export type Point = readonly [number, number];

/** Concentration at time t on the data, joining neighbouring points with straight lines. */
export function valueAt(points: readonly Point[], t: number): number {
  if (!points.length) return Number.NaN;
  if (t <= points[0]![0]) return points[0]![1];
  for (let i = 1; i < points.length; i++) {
    const [x1, y1] = points[i]!;
    if (t <= x1) {
      const [x0, y0] = points[i - 1]!;
      return y0 + ((y1 - y0) * (t - x0)) / (x1 - x0);
    }
  }
  return points[points.length - 1]![1];
}

export interface AverageRateResult {
  c1: number;
  c2: number;
  rate: number;
}

/** Average rate between t1 and t2 read from the data. */
export function averageBetween(points: readonly Point[], t1: number, t2: number, coefficient: number): Result<AverageRateResult> {
  const first = points[0]?.[0] ?? 0;
  const last = points[points.length - 1]?.[0] ?? 0;
  if (t1 < first || t2 > last) return fail(`เลือกเวลาได้ตั้งแต่ ${first} ถึง ${last} เท่านั้น`);
  const c1 = valueAt(points, t1);
  const c2 = valueAt(points, t2);
  const r = averageRate(c1, c2, t1, t2, coefficient);
  return r.ok ? okResult({ c1, c2, rate: r.value }) : r;
}

export interface Tangent {
  t: number;
  c: number;
  slope: number;
  rate: number;
  /** End points of the drawn tangent line, half a window each side. */
  line: [Point, Point];
}

/** The tangent at t from the data's central difference, and the rate it gives. */
export function tangentAt(points: readonly Point[], t: number, coefficient: number, halfWidth: number): Result<Tangent> {
  const s = tangentSlope(points, t);
  if (!s.ok) return s;
  const c = valueAt(points, t);
  const slope = s.value;
  return okResult({
    t,
    c,
    slope,
    rate: rateFromSlope(slope, coefficient),
    line: [
      [t - halfWidth, c - slope * halfWidth],
      [t + halfWidth, c + slope * halfWidth],
    ],
  });
}

/* ------------------------------------------------------------------ */
/* Energy diagram                                                       */
/* ------------------------------------------------------------------ */

export interface EnergyInput {
  /** kJ/mol, products minus reactants. */
  deltaH: number;
  /** kJ/mol, peak minus reactants, without a catalyst. */
  ea: number;
  /** kJ/mol, with a catalyst (must be lower than ea). */
  eaCatalyst: number;
}

export interface EnergyDiagram extends EnergyInput {
  kind: 'exothermic' | 'endothermic' | 'thermoneutral';
  /** Energy relative to the reactants along the reaction path x ∈ [0, 1]. */
  path: Point[];
  pathCatalyst: Point[];
}

/** Flat reactants, a smooth hump up to the peak, down to flat products. */
function profile(deltaH: number, ea: number, steps: number): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = i / steps;
    let y: number;
    if (x <= 0.2) y = 0;
    else if (x <= 0.5) y = (ea * (1 - Math.cos((Math.PI * (x - 0.2)) / 0.3))) / 2;
    else if (x <= 0.8) y = deltaH + ((ea - deltaH) * (1 + Math.cos((Math.PI * (x - 0.5)) / 0.3))) / 2;
    else y = deltaH;
    pts.push([x, y]);
  }
  return pts;
}

export function energyDiagram(input: EnergyInput, steps = 120): Result<EnergyDiagram> {
  const { deltaH, ea, eaCatalyst } = input;
  if (![deltaH, ea, eaCatalyst].every(Number.isFinite)) return fail('ต้องใส่ตัวเลขให้ครบ');
  if (!(ea > 0)) return fail('พลังงานก่อกัมมันต์ต้องมากกว่า 0');
  if (!(ea > deltaH)) return fail('ยอดของแผนภาพต้องสูงกว่าผลิตภัณฑ์: Ea ต้องมากกว่า ΔH');
  if (!(eaCatalyst < ea)) return fail('ตัวเร่งปฏิกิริยาทำให้ Ea ลดลง: Ea เมื่อมีตัวเร่งต้องน้อยกว่า Ea เดิม');
  if (!(eaCatalyst > 0) || !(eaCatalyst > deltaH)) return fail('Ea เมื่อมีตัวเร่งต้องมากกว่า 0 และมากกว่า ΔH');
  return okResult({
    ...input,
    kind: deltaH < 0 ? 'exothermic' : deltaH > 0 ? 'endothermic' : 'thermoneutral',
    path: profile(deltaH, ea, steps),
    pathCatalyst: profile(deltaH, eaCatalyst, steps),
  });
}

export const KIND_TH: Record<EnergyDiagram['kind'], string> = {
  exothermic: 'ปฏิกิริยาคายความร้อน (ΔH ติดลบ)',
  endothermic: 'ปฏิกิริยาดูดความร้อน (ΔH เป็นบวก)',
  thermoneutral: 'ΔH = 0',
};

export function energySummary(d: EnergyDiagram): string {
  const s = (x: number) => (x > 0 ? `+${x}` : String(x).replace('-', '−'));
  return `${KIND_TH[d.kind]} · ΔH = ${s(d.deltaH)} kJ/mol · Ea = ${d.ea} kJ/mol · Ea เมื่อมีตัวเร่ง = ${d.eaCatalyst} kJ/mol (ΔH เท่าเดิม)`;
}
