/**
 * Pure helpers shared by the ph-indicator, titration and buffer simulators
 * (PLAN §7.1 #21–23). All pH values come from the exact solver in
 * lib/chemistry-engine/acid-base.ts.
 */
import { KW, equivalenceVolume, solvePH, titrationCurve, type AcidBaseSpecies } from '@/lib/chemistry-engine/acid-base';
import type { Indicator } from '@/lib/chemistry-engine/data/indicators';
import { fail, okResult, type Result } from '@/lib/chemistry-engine/result';

const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
/** 3 significant figures, × 10ⁿ outside 0.001–9999. */
export function sci(x: number): string {
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1e-3 && a < 1e4) return Number(x.toPrecision(3)).toString();
  const [m, e] = x.toExponential(2).split('e');
  return `${m} × 10${String(Number(e)).replace(/./g, (c) => SUP[c] ?? c)}`;
}
export const ph2 = (x: number) => x.toFixed(2);

/* ---------------- indicators ---------------- */

export interface IndicatorReading {
  colorTh: string;
  css: string;
  /** True inside the colour-change range. */
  inRange: boolean;
}

/** Colour of an indicator at a pH: acid colour below the range, base colour above, a mix inside. */
export function indicatorColor(ind: Indicator, pH: number): IndicatorReading {
  if (pH < ind.low) return { colorTh: ind.acidColorTh, css: ind.acidCss, inRange: false };
  if (pH > ind.high) return { colorTh: ind.baseColorTh, css: ind.baseCss, inRange: false };
  const t = Math.round((100 * (pH - ind.low)) / (ind.high - ind.low));
  return {
    colorTh: `กำลังเปลี่ยนสี (ระหว่าง${ind.acidColorTh}กับ${ind.baseColorTh})`,
    css: `color-mix(in srgb, ${ind.baseCss} ${t}%, ${ind.acidCss})`,
    inRange: true,
  };
}

/* ---------------- titration ---------------- */

export interface TitrationSetup {
  analyte: AcidBaseSpecies & { volumeCm3: number };
  titrant: AcidBaseSpecies;
}

export interface TitrationView {
  curve: { v: number; pH: number }[];
  veq: number;
  pHeq: number;
  /** First volume at which the pH crosses the middle of the indicator's range; null if never. */
  endPoint: number | null;
  /** End point minus equivalence volume, cm³. */
  endPointError: number | null;
  /** Supplement (เสริม): at half the equivalence volume pH ≈ pKa (or pOH ≈ pKb). */
  half: { v: number; pH: number; pK: number } | null;
}

export function titrationView(s: TitrationSetup, ind: Indicator | null, stepCm3 = 0.05): Result<TitrationView> {
  const { analyte, titrant } = s;
  const acidAnalyte = analyte.kind.endsWith('acid');
  if (acidAnalyte === titrant.kind.endsWith('acid')) return fail('ต้องไทเทรตกรดด้วยเบส หรือเบสด้วยกรด');
  if (titrant.kind.startsWith('weak')) return fail('สารที่อยู่ในบิวเรตต์ต้องเป็นกรดแก่หรือเบสแก่');
  if (!(analyte.c > 0 && titrant.c > 0 && analyte.volumeCm3 > 0)) return fail('ความเข้มข้นและปริมาตรต้องมากกว่า 0');
  const veq = equivalenceVolume(analyte, titrant);
  const max = Math.max(2 * veq, veq + 5);
  const curve = titrationCurve(analyte, titrant, max, Math.max(stepCm3, max / 2000));
  const atEq = titrationCurve(analyte, titrant, veq, veq)[1]!;
  const endPoint = ind ? endPointOf(curve, ind, acidAnalyte) : null;
  let half: TitrationView['half'] = null;
  if (analyte.kind === 'weak-acid' || analyte.kind === 'weak-base') {
    const h = titrationCurve(analyte, titrant, veq / 2, veq / 2)[1]!;
    half = { v: veq / 2, pH: h.pH, pK: -Math.log10(analyte.K!) };
  }
  return okResult({ curve, veq, pHeq: atEq.pH, endPoint, endPointError: endPoint === null ? null : endPoint - veq, half });
}

/** The tool's own rule (no source gives a number): an end point within this many cm³ (about two drops) of equivalence is good enough. */
export const END_POINT_TOLERANCE = 0.1;

/**
 * End point of one indicator on a curve: where the pH crosses the middle of its colour-change range, the in-between
 * colour (Chemguide: methyl orange is orange at 3.7, the middle of 3.1–4.4; Saylor: pKin within about one unit of the
 * equivalence pH).
 */
export function endPointOf(curve: readonly { v: number; pH: number }[], ind: Indicator, acidInFlask: boolean): number | null {
  const mid = (ind.low + ind.high) / 2;
  const past = (pH: number) => (acidInFlask ? pH >= mid : pH <= mid);
  // A real crossing only: if the solution is already past the middle before any titrant goes in, there is no end point.
  if (!curve.length || past(curve[0]!.pH)) return null;
  const hit = curve.find((p) => past(p.pH));
  return hit ? hit.v : null;
}

/** Indicators whose end point lands within END_POINT_TOLERANCE of the equivalence volume. */
export function suitableIndicators(view: TitrationView, list: readonly Indicator[], acidInFlask: boolean): Indicator[] {
  return list.filter((ind) => {
    const e = endPointOf(view.curve, ind, acidInFlask);
    return e !== null && Math.abs(e - view.veq) <= END_POINT_TOLERANCE + 1e-9;
  });
}

/* ---------------- buffer ---------------- */

export interface BufferPair {
  id: string;
  labelTh: string;
  /** The weak partner: a weak acid with its sodium salt, or a weak base with its chloride salt. */
  weak: { kind: 'weak-acid' | 'weak-base'; K: number };
  /** mol/dm³ of the weak acid (or base) and of its salt. */
  cWeak: number;
  cSalt: number;
}

/** Mixture species for a buffer of volume 1 dm³ after adding `added` mol of strong acid (> 0) or strong base (< 0). */
function bufferSpecies(p: BufferPair, added: number): AcidBaseSpecies[] {
  const total = p.cWeak + p.cSalt;
  const out: AcidBaseSpecies[] =
    p.weak.kind === 'weak-acid'
      ? [{ kind: 'weak-acid', c: total, K: p.weak.K }, { kind: 'strong-base', c: p.cSalt }]
      : [{ kind: 'weak-base', c: total, K: p.weak.K }, { kind: 'strong-acid', c: p.cSalt }];
  if (added > 0) out.push({ kind: 'strong-acid', c: added });
  if (added < 0) out.push({ kind: 'strong-base', c: -added });
  return out;
}

const waterSpecies = (added: number): AcidBaseSpecies[] => (added > 0 ? [{ kind: 'strong-acid', c: added }] : added < 0 ? [{ kind: 'strong-base', c: -added }] : []);

export interface BufferPoint {
  added: number;
  bufferPH: number;
  waterPH: number;
  /** The added acid (or base) has used up the partner that removes it: the buffer has "broken". */
  broken: boolean;
}

/**
 * pH of 1 dm³ of buffer and of 1 dm³ of pure water after adding strong acid (+) or base (−), in mol.
 * The buffer breaks when the added H⁺ exceeds its base partner (or the added OH⁻ its acid partner).
 */
export function bufferPoint(p: BufferPair, added: number): Result<BufferPoint> {
  const b = solvePH(bufferSpecies(p, added));
  const w = solvePH(waterSpecies(added));
  if (!b.ok) return b;
  if (!w.ok) return w;
  // The part that removes added H⁺ is the base form: the salt's anion (acid buffer) or the weak base itself.
  const baseForm = p.weak.kind === 'weak-acid' ? p.cSalt : p.cWeak;
  const acidForm = p.weak.kind === 'weak-acid' ? p.cWeak : p.cSalt;
  const broken = added > 0 ? added >= baseForm : added < 0 ? -added >= acidForm : false;
  return okResult({ added, bufferPH: b.value.pH, waterPH: w.value.pH, broken });
}

export { KW };
