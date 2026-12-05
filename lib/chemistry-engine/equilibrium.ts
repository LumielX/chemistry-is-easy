/**
 * Chapter 9: reaction quotient, equilibrium constant K (concentrations,
 * mol/dm³) and the ICE solver. Pure solids and liquids are left out of Q and
 * K. The ICE solver writes every concentration as c₀ + νξ (ν negative for
 * reactants), turns Q(ξ) = K into a polynomial, and looks for its roots in the
 * range where no concentration is negative (PLAN §7.1 #20).
 */
import type { ChemEquation, Species } from './equation/types';
import { MAX_DEGREE, polyAdd, polyMul, realRootsInInterval } from './roots';

type Chemical = Extract<ChemEquation, { kind: 'chemical' | 'organic' }>;

const counts = (s: Species) => !(s.state === 's' || s.state === 'l');

/** Species in Q and K with signed coefficients (reactants negative), in equation order. */
export function participants(eq: ChemEquation): { formula: string; nu: number }[] {
  if (eq.kind !== 'chemical' && eq.kind !== 'organic') return [];
  const e = eq as Chemical;
  return [
    ...e.reactants.filter(counts).map((s) => ({ formula: s.formula, nu: -(s.coef ?? 1) })),
    ...e.products.filter(counts).map((s) => ({ formula: s.formula, nu: s.coef ?? 1 })),
  ];
}

/** Q = Π[products]^coef ÷ Π[reactants]^coef (missing species count as 0). */
export function reactionQuotient(eq: ChemEquation, conc: Record<string, number>): number {
  let num = 1;
  let den = 1;
  for (const { formula, nu } of participants(eq)) {
    const c = conc[formula] ?? 0;
    if (nu > 0) num *= c ** nu;
    else den *= c ** -nu;
  }
  return num / den;
}

/** Which way the reaction goes to reach equilibrium (relative tolerance 1e-9). */
export function shiftDirection(Q: number, K: number): 'forward' | 'reverse' | 'none' {
  if (Math.abs(Q - K) <= 1e-9 * Math.max(Math.abs(K), Number.MIN_VALUE)) return 'none';
  return Q < K ? 'forward' : 'reverse';
}

/** K of an overall reaction: each step's K, inverted if reversed, raised to its factor, multiplied together. */
export function combineK(steps: readonly { K: number; factor: number; reversed: boolean }[]): number {
  return steps.reduce((acc, s) => {
    if (!(s.K > 0) || !Number.isFinite(s.K)) throw new RangeError('K ต้องมากกว่า 0');
    return acc * (s.reversed ? 1 / s.K : s.K) ** s.factor;
  }, 1);
}

export type SolveFailure = { ok: false; kind: 'no-root' | 'multiple-roots' | 'degree' | 'invalid'; reasonTh: string };

export interface IceRow {
  species: string;
  I: number;
  /** "+2x", "−x" … */
  C: string;
  E: number;
}

export type SolveResult = { ok: true; extent: number; conc: Record<string, number>; ice: IceRow[] } | SolveFailure;

/** One physical root is the answer; none or several are reported as they are, never chosen silently. */
export function chooseRoot(roots: readonly number[]): { ok: true; root: number } | SolveFailure {
  if (roots.length === 1) return { ok: true, root: roots[0]! };
  if (roots.length === 0) return { ok: false, kind: 'no-root', reasonTh: 'ไม่พบค่า x ที่ทำให้ความเข้มข้นทุกตัวไม่ติดลบและ Q = K' };
  return { ok: false, kind: 'multiple-roots', reasonTh: `พบค่า x ที่เป็นไปได้ ${roots.length} ค่า (${roots.map((r) => Number(r.toPrecision(4))).join(', ')}) จึงไม่เลือกให้` };
}

const signedTerm = (nu: number) => `${nu > 0 ? '+' : '−'}${Math.abs(nu) === 1 ? '' : Math.abs(nu)}x`;

/**
 * Concentrations at equilibrium from initial concentrations (missing = 0) and K.
 * `extent` is ξ in mol/dm³ (negative when the reaction runs backwards).
 */
export function solveEquilibrium(eq: ChemEquation, K: number, initial: Record<string, number>): SolveResult {
  if (!(K > 0) || !Number.isFinite(K)) return { ok: false, kind: 'invalid', reasonTh: 'ค่าคงที่สมดุล K ต้องเป็นจำนวนบวก' };
  const parts = participants(eq);
  if (!parts.length) return { ok: false, kind: 'invalid', reasonTh: 'ไม่มีสารที่อยู่ในนิพจน์ K (ของแข็งและของเหลวไม่นับ)' };
  const c0 = parts.map((p) => initial[p.formula] ?? 0);
  if (c0.some((c) => !(c >= 0) || !Number.isFinite(c))) return { ok: false, kind: 'invalid', reasonTh: 'ความเข้มข้นเริ่มต้นต้องไม่ติดลบ' };

  // Range of ξ that keeps every concentration ≥ 0.
  let lo = -Infinity;
  let hi = Infinity;
  parts.forEach((p, i) => {
    if (p.nu < 0) hi = Math.min(hi, c0[i]! / -p.nu);
    else lo = Math.max(lo, -c0[i]! / p.nu);
  });
  if (!(hi > lo)) return { ok: false, kind: 'no-root', reasonTh: 'ไม่มีสารตั้งต้นหรือผลิตภัณฑ์ให้เกิดปฏิกิริยา ความเข้มข้นจึงเปลี่ยนไม่ได้' };
  // One side of K has no species (e.g. CaCO₃(s) ⇌ CaO(s) + CO₂(g), K = [CO₂]): the solids are assumed to be enough,
  // so that end of the range is open. Widen it by doubling until it brackets Q = K.
  const lnQ = (x: number) => parts.reduce((s2, p, i) => s2 + p.nu * Math.log(c0[i]! + p.nu * x), 0);
  if (!Number.isFinite(hi)) {
    let d = 1;
    while (lnQ(lo + d) < Math.log(K) && d < 1e300) d *= 2;
    hi = lo + d;
  }
  if (!Number.isFinite(lo)) {
    let d = 1;
    while (lnQ(hi - d) > Math.log(K) && d < 1e300) d *= 2;
    lo = hi - d;
  }

  // Π(products) − K·Π(reactants) as a polynomial in ξ.
  let prod: number[] = [1];
  let reac: number[] = [1];
  parts.forEach((p, i) => {
    const factor = [p.nu > 0 ? 1 : -1, c0[i]! / Math.abs(p.nu)];
    for (let k = 0; k < Math.abs(p.nu); k++) {
      if (p.nu > 0) prod = polyMul(prod, factor);
      else reac = polyMul(reac, factor);
    }
  });
  // Scale each linear factor by |ν| (c0 + νξ = |ν|(c0/|ν| ± ξ)); collect the constants.
  const scaleProd = parts.filter((p) => p.nu > 0).reduce((s, p) => s * p.nu ** p.nu, 1);
  const scaleReac = parts.filter((p) => p.nu < 0).reduce((s, p) => s * (-p.nu) ** -p.nu, 1);
  const poly = polyAdd(
    prod.map((c) => c * scaleProd),
    reac.map((c) => -K * c * scaleReac),
  );
  const degree = poly.length - 1;
  if (degree > MAX_DEGREE)
    return { ok: false, kind: 'degree', reasonTh: `สมการที่ต้องแก้เป็นพหุนามดีกรี ${degree} เครื่องนี้แก้ได้ถึงดีกรี ${MAX_DEGREE}` };

  const concAt = (x: number) => parts.map((p, i) => c0[i]! + p.nu * x);
  const inside = (x: number) => concAt(x).every((c) => c > 0);
  const width = hi - lo;
  // The polynomial only counts the roots: Q rises strictly with ξ, so more than one would mean a fault.
  const polyRoots = realRootsInInterval(poly, lo, hi)
    .filter(inside)
    .filter((r, i, arr) => i === 0 || r - arr[i - 1]! > 1e-6 * width);
  // chooseRoot always fails for 0 or 2+ roots, so the cast below is safe.
  if (polyRoots.length > 1) return chooseRoot(polyRoots) as SolveFailure;

  // The value itself comes from bisection on ln Q − ln K, measured from the nearer end of the range, so a
  // species that is almost used up is |ν|·y exactly instead of c₀ − |ν|ξ (which loses digits when K is huge or tiny).
  const zeroAt = (end: number) => parts.map((p, i) => Math.abs(c0[i]! + p.nu * end) <= 1e-15 * Math.max(c0[i]!, Math.abs(p.nu * end)));
  const zHi = zeroAt(hi);
  const zLo = zeroAt(lo);
  const fromHi = (y: number) => parts.map((p, i) => (zHi[i] ? 0 : c0[i]! + p.nu * hi) - p.nu * y);
  const fromLo = (z: number) => parts.map((p, i) => (zLo[i] ? 0 : c0[i]! + p.nu * lo) + p.nu * z);
  const g = (c: number[]) => parts.reduce((sum, p, i) => sum + p.nu * Math.log(c[i]!), 0) - Math.log(K);
  const half = width / 2;
  const upper = g(fromLo(half)) < 0; // root lies between the middle and hi
  const at = upper ? fromHi : fromLo;
  // In y (from hi) g falls as y grows; in z (from lo) g rises as z grows.
  let a = 0;
  let b = half;
  for (let i = 0; i < 2000; i++) {
    const m = (a + b) / 2;
    if (m === a || m === b) break;
    const v = g(at(m));
    if ((upper ? -v : v) < 0) a = m;
    else b = m;
  }
  const t = (a + b) / 2;
  const E0 = at(t);
  if (!E0.every((c) => c > 0) || !(Math.abs(g(E0)) < 1e-6)) return chooseRoot([]) as SolveFailure;
  const chosen = chooseRoot([upper ? hi - t : lo + t]);
  if (!chosen.ok) return chosen;

  const x = chosen.root;
  const E = E0;
  const conc: Record<string, number> = {};
  parts.forEach((p, i) => (conc[p.formula] = E[i]!));
  return {
    ok: true,
    extent: x,
    conc,
    ice: parts.map((p, i) => ({ species: p.formula, I: c0[i]!, C: signedTerm(p.nu), E: E[i]! })),
  };
}
