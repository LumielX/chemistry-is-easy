/**
 * Exact equation balancer (chapter 6). Each element (and the charge, when any
 * species is an ion) gives one linear equation in the unknown coefficients;
 * the balanced coefficients are the null space of that matrix, found with
 * exact fractions and scaled to the smallest whole numbers.
 */
import { parseFormula } from '../formula/parse';
import { Fraction, gcd, lcm, nullSpace } from '../rational';
import type { Species } from './types';

export const MAX_SPECIES = 10;
export const MAX_ROWS = 12;
export const MAX_COEFFICIENT = 1_000_000;

export interface AtomRow {
  element: string;
  left: number;
  right: number;
}

export type BalanceResult =
  | { ok: true; coefficients: number[]; table: AtomRow[] }
  | { ok: false; kind: 'unbalanceable' | 'multiple' | 'too-large'; reasonTh: string };

const fail = (kind: 'unbalanceable' | 'multiple' | 'too-large', reasonTh: string): BalanceResult => ({ ok: false, kind, reasonTh });

export function balanceEquation(reactants: readonly Species[], products: readonly Species[]): BalanceResult {
  const species = [...reactants, ...products];
  if (reactants.length === 0 || products.length === 0) return fail('unbalanceable', 'ต้องมีทั้งสารตั้งต้นและผลิตภัณฑ์');
  if (species.length > MAX_SPECIES) return fail('too-large', `สมการมีสาร ${species.length} ชนิด เครื่องนี้ดุลได้ไม่เกิน ${MAX_SPECIES} ชนิด`);

  const parsed = species.map((s) => {
    const p = parseFormula(s.formula);
    if (!p.ok) throw new Error(`balanceEquation: bad formula ${s.formula}`);
    return p.value;
  });
  const elements = [...new Set(parsed.flatMap((p) => Object.keys(p.counts)))];
  const charged = parsed.some((p) => p.charge !== 0);
  const rowCount = elements.length + (charged ? 1 : 0);
  if (rowCount > MAX_ROWS) return fail('too-large', `สมการมีธาตุ${charged ? 'และประจุ' : ''}รวม ${rowCount} แถว เครื่องนี้รองรับไม่เกิน ${MAX_ROWS}`);

  const sign = (i: number) => (i < reactants.length ? 1 : -1);
  const matrix = elements.map((el) => parsed.map((p, i) => Fraction.from(sign(i) * (p.counts[el] ?? 0))));
  if (charged) matrix.push(parsed.map((p, i) => Fraction.from(sign(i) * p.charge)));

  const basis = nullSpace(matrix);
  if (basis.length === 0) return fail('unbalanceable', 'ดุลสมการนี้ไม่ได้ จำนวนอะตอมของบางธาตุ (หรือประจุ) ทั้งสองข้างทำให้เท่ากันไม่ได้ ลองตรวจสูตรของสารอีกครั้ง');
  if (basis.length > 1)
    return fail('multiple', 'สมการนี้ดุลได้หลายแบบที่ไม่ขึ้นต่อกัน แปลว่าเป็นปฏิกิริยาซ้อนกันมากกว่าหนึ่งปฏิกิริยา ให้เขียนแยกทีละปฏิกิริยา');

  const v = basis[0]!;
  const scale = v.reduce((acc, f) => lcm(acc, f.den), 1n);
  let ints = v.map((f) => (f.num * scale) / f.den);
  const g = ints.reduce((acc, x) => gcd(acc, x), 0n);
  ints = ints.map((x) => x / g);
  if (ints.some((x) => x < 0n)) ints = ints.map((x) => -x);
  if (ints.some((x) => x <= 0n)) {
    const missing = species.filter((_, i) => ints[i]! <= 0n).map((s) => s.formula);
    return fail('unbalanceable', `ดุลสมการนี้ไม่ได้ เพราะ ${missing.join(', ')} ต้องมีสัมประสิทธิ์เป็นศูนย์หรือติดลบ ลองตรวจว่าเขียนสารถูกข้างหรือไม่`);
  }
  if (ints.some((x) => x > BigInt(MAX_COEFFICIENT))) return fail('too-large', 'สัมประสิทธิ์ที่ได้ใหญ่เกินหนึ่งล้าน ลองตรวจสูตรของสารอีกครั้ง');

  const coefficients = ints.map(Number);
  const table = elements.map((element) => ({
    element,
    left: parsed.slice(0, reactants.length).reduce((s, p, i) => s + coefficients[i]! * (p.counts[element] ?? 0), 0),
    right: parsed.slice(reactants.length).reduce((s, p, i) => s + coefficients[reactants.length + i]! * (p.counts[element] ?? 0), 0),
  }));
  return { ok: true, coefficients, table };
}
