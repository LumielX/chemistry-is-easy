/**
 * Chapter 9: real roots of a polynomial of degree ≤ 4 inside an interval
 * (PLAN §7.1 #20). Coefficients run from the highest power down. Method: the
 * roots of the derivative split [lo, hi] into pieces on which the polynomial
 * is monotonic; each piece holds at most one root, found by bisection. A root
 * where the polynomial only touches zero (a double root) sits on a derivative
 * root and is caught there.
 */

export const MAX_DEGREE = 4;

/** Drops leading zero coefficients (keeps at least one). */
function trim(p: readonly number[]): number[] {
  let i = 0;
  while (i < p.length - 1 && p[i] === 0) i++;
  return p.slice(i);
}

export function evalPoly(p: readonly number[], x: number): number {
  let y = 0;
  for (const c of p) y = y * x + c;
  return y;
}

export function polyMul(a: readonly number[], b: readonly number[]): number[] {
  const out = new Array<number>(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => (out[i + j]! += x * y)));
  return out;
}

export const polyAdd = (a: readonly number[], b: readonly number[]): number[] => {
  const n = Math.max(a.length, b.length);
  const pa = [...new Array<number>(n - a.length).fill(0), ...a];
  const pb = [...new Array<number>(n - b.length).fill(0), ...b];
  return pa.map((x, i) => x + pb[i]!);
};

/** (x − r₁)(x − r₂)… */
export const polyFromRoots = (roots: readonly number[]): number[] => roots.reduce<number[]>((p, r) => polyMul(p, [1, -r]), [1]);

const derivative = (p: readonly number[]): number[] => {
  const n = p.length - 1;
  return n <= 0 ? [0] : p.slice(0, -1).map((c, i) => c * (n - i));
};

/** Size of the terms of p at x, to judge "close enough to zero". */
const scale = (p: readonly number[], x: number): number => p.reduce((s, c, i) => s + Math.abs(c) * Math.abs(x) ** (p.length - 1 - i), 0);

function bisect(p: readonly number[], a: number, b: number): number {
  let fa = evalPoly(p, a);
  for (let i = 0; i < 200 && b - a > 0; i++) {
    const m = (a + b) / 2;
    if (m === a || m === b) break;
    const fm = evalPoly(p, m);
    if (fm === 0) return m;
    if (Math.sign(fm) === Math.sign(fa)) {
      a = m;
      fa = fm;
    } else b = m;
  }
  return (a + b) / 2;
}

/** All distinct real roots in [lo, hi], in increasing order. */
export function realRootsInInterval(poly: readonly number[], lo: number, hi: number): number[] {
  const p = trim(poly);
  const degree = p.length - 1;
  if (degree > MAX_DEGREE) throw new RangeError(`degree ${degree} > ${MAX_DEGREE}`);
  if (!(hi >= lo)) return [];
  if (degree === 0) return [];
  if (degree === 1) {
    const x = -p[1]! / p[0]!;
    return x >= lo && x <= hi ? [x] : [];
  }
  const crit = realRootsInInterval(derivative(p), lo, hi);
  const knots = [lo, ...crit.filter((c) => c > lo && c < hi), hi];
  const roots: number[] = [];
  const tol = 1e-12;
  // Relative to the size of the terms at x, so scaling the whole polynomial (tiny K, tiny concentrations) changes nothing.
  const near = (x: number) => Math.abs(evalPoly(p, x)) <= tol * scale(p, x);
  for (let i = 0; i < knots.length; i++) {
    const a = knots[i]!;
    if (near(a)) roots.push(a);
    if (i === knots.length - 1) break;
    const b = knots[i + 1]!;
    const fa = evalPoly(p, a);
    const fb = evalPoly(p, b);
    if (!near(a) && !near(b) && Math.sign(fa) !== Math.sign(fb)) roots.push(bisect(p, a, b));
  }
  // Merge roots closer than a tiny fraction of the interval (one root found from two sides).
  const width = Math.max(1e-300, hi - lo, Math.abs(hi), Math.abs(lo));
  return roots
    .sort((x, y) => x - y)
    .filter((x, i, arr) => i === 0 || x - arr[i - 1]! > 1e-9 * width);
}
