/**
 * Exact rational arithmetic (BigInt) for the equation balancer, so no
 * coefficient is ever the result of floating-point rounding.
 */
const abs = (x: bigint) => (x < 0n ? -x : x);
export const gcd = (a: bigint, b: bigint): bigint => {
  a = abs(a);
  b = abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
};
export const lcm = (a: bigint, b: bigint): bigint => (a === 0n || b === 0n ? 0n : abs(a * b) / gcd(a, b));

export class Fraction {
  readonly num: bigint;
  readonly den: bigint;

  constructor(num: bigint, den: bigint = 1n) {
    if (den === 0n) throw new Error('denominator is zero');
    if (den < 0n) {
      num = -num;
      den = -den;
    }
    const g = gcd(num, den) || 1n;
    this.num = num / g;
    this.den = den / g;
  }

  static from(n: number): Fraction {
    if (!Number.isInteger(n)) throw new Error(`Fraction.from needs an integer, got ${n}`);
    return new Fraction(BigInt(n));
  }

  add(o: Fraction) {
    return new Fraction(this.num * o.den + o.num * this.den, this.den * o.den);
  }
  sub(o: Fraction) {
    return new Fraction(this.num * o.den - o.num * this.den, this.den * o.den);
  }
  mul(o: Fraction) {
    return new Fraction(this.num * o.num, this.den * o.den);
  }
  div(o: Fraction) {
    if (o.num === 0n) throw new Error('division by zero');
    return new Fraction(this.num * o.den, this.den * o.num);
  }
  neg() {
    return new Fraction(-this.num, this.den);
  }
  isZero() {
    return this.num === 0n;
  }
  equals(o: Fraction) {
    return this.num === o.num && this.den === o.den;
  }
  toString() {
    return this.den === 1n ? this.num.toString() : `${this.num}/${this.den}`;
  }
}

const ZERO = new Fraction(0n);
const ONE = new Fraction(1n);

/**
 * Basis of { x : A·x = 0 } via reduced row echelon form. Each basis vector sets
 * one free variable to 1 and the others to 0.
 */
export function nullSpace(matrix: Fraction[][]): Fraction[][] {
  const rows = matrix.map((r) => [...r]);
  const nCols = rows[0]?.length ?? 0;
  const pivotCols: number[] = [];
  let r = 0;
  for (let c = 0; c < nCols && r < rows.length; c++) {
    const p = rows.findIndex((row, i) => i >= r && !row[c]!.isZero());
    if (p < 0) continue;
    [rows[r], rows[p]] = [rows[p]!, rows[r]!];
    const pivot = rows[r]![c]!;
    rows[r] = rows[r]!.map((x) => x.div(pivot));
    for (let i = 0; i < rows.length; i++) {
      if (i === r || rows[i]![c]!.isZero()) continue;
      const k = rows[i]![c]!;
      rows[i] = rows[i]!.map((x, j) => x.sub(k.mul(rows[r]![j]!)));
    }
    pivotCols.push(c);
    r++;
  }
  const free = Array.from({ length: nCols }, (_, c) => c).filter((c) => !pivotCols.includes(c));
  return free.map((f) => {
    const v: Fraction[] = Array.from({ length: nCols }, () => ZERO);
    v[f] = ONE;
    pivotCols.forEach((pc, i) => {
      v[pc] = rows[i]![f]!.neg();
    });
    return v;
  });
}
