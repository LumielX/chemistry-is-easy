/**
 * Chapter 11: balancing redox equations (PLAN §7.1 #25). The learner types a
 * skeleton ionic equation; H⁺, OH⁻ and H₂O are added by the method. Two
 * methods are shown from the same numbers:
 * - half-reactions: split, balance the atom that changes, O with H₂O, H with
 *   H⁺, charge with electrons, equalise electrons, add, cancel; in base, turn
 *   H⁺ into H₂O with OH⁻;
 * - oxidation numbers: the increase equals the decrease, then O and H.
 * The result is checked with the chapter 6 balancer.
 */
import { balanceEquation } from './equation/balance';
import { checkBalance } from './equation/check';
import { parseEquation } from './equation/parse';
import type { ChemEquation, Species } from './equation/types';
import { prettyFormula } from './formula/pretty';
import { parseFormula } from './formula/parse';
import { formatState, oxidationStates } from './oxidation';
import { fail, okResult, type Result } from './result';

export type Medium = 'acid' | 'base';

export interface RedoxStep {
  titleTh: string;
  equation: string;
}

export interface RedoxResult {
  halfSteps: RedoxStep[];
  oxidationNumberSteps: RedoxStep[];
  result: string;
  /** Final species with coefficients. */
  reactants: Species[];
  products: Species[];
  oxidizing: string;
  reducing: string;
  /** Electrons transferred in the balanced equation. */
  electrons: number;
  /** The chapter 6 balancer finds the same coefficients. */
  checkedByBalancer: boolean;
  /** same: the balancer agrees · not-unique: it finds many solutions (e.g. H₂O₂ + MnO₄⁻) so it cannot confirm · different: it disagrees. */
  balancerCheck: 'same' | 'not-unique' | 'different';
}

const AUX = new Set(['H^+', 'H3O^+', 'OH^-', 'H2O']);
const E = 'e^-';

type Side = Map<string, number>;
interface Half {
  left: Side;
  right: Side;
}

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

function countsOf(formula: string): { counts: Record<string, number>; charge: number } {
  if (formula === E) return { counts: {}, charge: -1 };
  const p = parseFormula(formula);
  if (!p.ok) throw new Error(`redox: ${formula}`);
  return p.value;
}

function sideTotals(side: Side): { atoms: Record<string, number>; charge: number } {
  const atoms: Record<string, number> = {};
  let charge = 0;
  for (const [f, n] of side) {
    const c = countsOf(f);
    for (const [s, k] of Object.entries(c.counts)) atoms[s] = (atoms[s] ?? 0) + k * n;
    charge += c.charge * n;
  }
  return { atoms, charge };
}

const add = (side: Side, f: string, n: number) => {
  if (n === 0) return;
  side.set(f, (side.get(f) ?? 0) + n);
};

function termText(f: string, n: number): string {
  const name = f === E ? 'e⁻' : prettyFormula(f);
  return `${n === 1 ? '' : n}${name}`;
}

/** Order: the given species first (in the order typed), then H⁺, OH⁻, H₂O, e⁻. */
function sideText(side: Side, order: string[]): string {
  const keys = [...side.keys()].filter((k) => (side.get(k) ?? 0) > 0);
  const rank = (k: string) => {
    const i = order.indexOf(k);
    if (i >= 0) return i;
    return 100 + ['H^+', 'OH^-', 'H2O', E].indexOf(k);
  };
  return keys
    .sort((a, b) => rank(a) - rank(b))
    .map((k) => termText(k, side.get(k)!))
    .join(' + ');
}

const halfText = (h: Half, order: string[]) => `${sideText(h.left, order)} → ${sideText(h.right, order)}`;

function stateOf(formula: string, symbol: string): number | null {
  const r = oxidationStates(formula);
  if (!r.ok) return null;
  const x = r.value.find((s) => s.symbol === symbol);
  return x ? x.state : null;
}

interface Pair {
  r: string;
  p: string;
  X: string;
  delta: number;
}

/** Balances one half-reaction: the changing atom, other atoms, O with H₂O, H with H⁺, charge with e⁻. */
function balanceHalf(pair: Pair): Result<{ half: Half; stages: Half[]; electrons: number }> {
  const cr = countsOf(pair.r);
  const cp = countsOf(pair.p);
  const nr = cr.counts[pair.X]!;
  const np = cp.counts[pair.X]!;
  const g = gcd(nr, np);
  const a = np / g;
  const b = nr / g;
  const half: Half = { left: new Map([[pair.r, a]]), right: new Map([[pair.p, b]]) };
  const stages: Half[] = [];
  const snap = () => stages.push({ left: new Map(half.left), right: new Map(half.right) });
  snap();
  // Atoms other than X, O and H must already balance.
  const t0l = sideTotals(half.left).atoms;
  const t0r = sideTotals(half.right).atoms;
  for (const s of new Set([...Object.keys(t0l), ...Object.keys(t0r)])) {
    if (s === 'O' || s === 'H') continue;
    if ((t0l[s] ?? 0) !== (t0r[s] ?? 0)) return fail(`ครึ่งปฏิกิริยา ${prettyFormula(pair.r)} → ${prettyFormula(pair.p)} มีธาตุ ${s} ที่ดุลไม่ได้ ให้เขียนเป็นสมการไอออนสุทธิ`);
  }
  const dO = (sideTotals(half.right).atoms.O ?? 0) - (sideTotals(half.left).atoms.O ?? 0);
  if (dO > 0) add(half.left, 'H2O', dO);
  if (dO < 0) add(half.right, 'H2O', -dO);
  snap();
  const dH = (sideTotals(half.right).atoms.H ?? 0) - (sideTotals(half.left).atoms.H ?? 0);
  if (dH > 0) add(half.left, 'H^+', dH);
  if (dH < 0) add(half.right, 'H^+', -dH);
  snap();
  const dq = sideTotals(half.left).charge - sideTotals(half.right).charge;
  if (dq > 0) add(half.left, E, dq);
  if (dq < 0) add(half.right, E, -dq);
  snap();
  return okResult({ half, stages, electrons: Math.abs(dq) });
}

function scale(h: Half, k: number): Half {
  const m = (s: Side) => new Map([...s].map(([f, n]) => [f, n * k] as [string, number]));
  return { left: m(h.left), right: m(h.right) };
}

/** Adds two halves and cancels anything on both sides. */
function combine(a: Half, b: Half): Half {
  const left: Side = new Map();
  const right: Side = new Map();
  for (const h of [a, b]) {
    for (const [f, n] of h.left) add(left, f, n);
    for (const [f, n] of h.right) add(right, f, n);
  }
  for (const f of [...left.keys()]) {
    if (right.has(f)) {
      const m = Math.min(left.get(f)!, right.get(f)!);
      left.set(f, left.get(f)! - m);
      right.set(f, right.get(f)! - m);
    }
  }
  for (const s of [left, right]) for (const [f, n] of [...s]) if (n === 0) s.delete(f);
  return { left, right };
}

/** In base: add OH⁻ to both sides to turn each H⁺ into H₂O, then cancel water. */
function toBase(h: Half): Half {
  const out: Half = { left: new Map(h.left), right: new Map(h.right) };
  for (const [side, other] of [
    [out.left, out.right],
    [out.right, out.left],
  ] as const) {
    const n = side.get('H^+') ?? 0;
    if (n > 0) {
      side.delete('H^+');
      add(side, 'H2O', n);
      add(other, 'OH^-', n);
    }
  }
  return combine(out, { left: new Map(), right: new Map() });
}

/** Divides every coefficient by their common factor; returns the factor too. */
function simplify(h: Half): { half: Half; factor: number } {
  const all = [...h.left.values(), ...h.right.values()];
  const g = all.reduce((x, y) => gcd(x, y), 0) || 1;
  return { half: scale(h, 1 / g), factor: g };
}

export function balanceRedox(text: string, medium: Medium): Result<RedoxResult> {
  const parsed = parseEquation(text.replace(/=>/g, '->'));
  if (!parsed.ok) return fail(parsed.error.messageTh);
  const norm = (s: Species) => {
    const p = parseFormula(s.formula);
    return p.ok ? p.value.normalized : s.formula;
  };
  const reactants = parsed.reactants.map(norm).filter((f) => !AUX.has(f));
  const products = parsed.products.map(norm).filter((f) => !AUX.has(f));
  if (!reactants.length || !products.length) return fail('ต้องมีสารทั้งสองข้างของสมการ');
  for (const f of [...reactants, ...products]) {
    const r = oxidationStates(f);
    if (!r.ok) return fail(`หาเลขออกซิเดชันใน ${prettyFormula(f)} ไม่ได้: ${r.reasonTh}`);
  }

  // Candidate half-reactions: a reactant and a product sharing an element whose state changes. Water typed by the
  // learner may be one end of a half (H₂O₂ → H₂O), but a half made only of H⁺, OH⁻ and H₂O is never chosen.
  const typedR = parsed.reactants.map(norm).filter((f) => f === 'H2O');
  const typedP = parsed.products.map(norm).filter((f) => f === 'H2O');
  const pairs: Pair[] = [];
  for (const r of [...reactants, ...typedR]) {
    for (const p of [...products, ...typedP]) {
      if (AUX.has(r) && AUX.has(p)) continue;
      const cr = countsOf(r).counts;
      const cp = countsOf(p).counts;
      for (const X of Object.keys(cr)) {
        if (!(X in cp)) continue;
        const sr = stateOf(r, X);
        const sp = stateOf(p, X);
        if (sr === null || sp === null) continue;
        if (Math.abs(sp - sr) > 1e-9) pairs.push({ r, p, X, delta: sp - sr });
      }
    }
  }
  if (!pairs.some((p) => p.delta > 0) || !pairs.some((p) => p.delta < 0)) return fail('ไม่มีธาตุที่เลขออกซิเดชันเปลี่ยน (หรือมีแต่เพิ่มหรือลดอย่างเดียว) จึงไม่ใช่ปฏิกิริยารีดอกซ์');
  // Choose one oxidation and one reduction half that together use every species typed.
  let chosen: [Pair, Pair] | null = null;
  for (const ox of pairs.filter((p) => p.delta > 0)) {
    for (const red of pairs.filter((p) => p.delta < 0)) {
      const usedR = new Set([ox.r, red.r]);
      const usedP = new Set([ox.p, red.p]);
      if (reactants.every((f) => usedR.has(f)) && products.every((f) => usedP.has(f))) chosen = [ox, red];
      if (chosen) break;
    }
    if (chosen) break;
  }
  if (!chosen) return fail('แยกเป็นครึ่งปฏิกิริยาออกซิเดชันและรีดักชันที่ใช้สารครบทุกตัวไม่ได้ ให้เขียนเป็นสมการไอออนสุทธิ');
  const [ox, red] = chosen;
  const hOx = balanceHalf(ox);
  if (!hOx.ok) return hOx;
  const hRed = balanceHalf(red);
  if (!hRed.ok) return hRed;

  const order = [...reactants, ...products];
  const eOx = hOx.value.electrons;
  const eRed = hRed.value.electrons;
  const l = (eOx * eRed) / gcd(eOx, eRed);
  const mOx = l / eOx;
  const mRed = l / eRed;
  const sOx = scale(hOx.value.half, mOx);
  const sRed = scale(hRed.value.half, mRed);
  let total = combine(sOx, sRed);
  const halfSteps: RedoxStep[] = [];
  const bothStages = (i: number) => `ออกซิเดชัน: ${halfText(hOx.value.stages[i]!, order)}  ·  รีดักชัน: ${halfText(hRed.value.stages[i]!, order)}`;
  halfSteps.push({ titleTh: 'แยกครึ่งปฏิกิริยาและดุลอะตอมที่ไม่ใช่ O และ H', equation: bothStages(0) });
  halfSteps.push({ titleTh: 'ดุลอะตอม O ด้วย H₂O', equation: bothStages(1) });
  halfSteps.push({ titleTh: 'ดุลอะตอม H ด้วย H⁺', equation: bothStages(2) });
  halfSteps.push({ titleTh: 'ดุลประจุด้วยอิเล็กตรอน', equation: bothStages(3) });
  halfSteps.push({ titleTh: `ทำให้อิเล็กตรอนเท่ากัน (${l} ตัว): คูณออกซิเดชันด้วย ${mOx} และรีดักชันด้วย ${mRed}`, equation: `${halfText(sOx, order)}  ·  ${halfText(sRed, order)}` });
  const simple = simplify(total);
  total = simple.half;
  const electrons = l / simple.factor;
  halfSteps.push({ titleTh: 'รวมสองครึ่งปฏิกิริยาและตัดสิ่งที่เหมือนกันทั้งสองข้าง', equation: halfText(total, order) });
  if (medium === 'base') {
    total = simplify(toBase(total)).half;
    halfSteps.push({ titleTh: 'ในเบส: เติม OH⁻ ทั้งสองข้างเท่ากับ H⁺ ให้รวมเป็น H₂O แล้วตัดน้ำที่ซ้ำ', equation: halfText(total, order) });
  }
  const result = halfText(total, order);

  // Final species and checks.
  const toSpecies = (s: Side): Species[] =>
    [...s.entries()].filter(([f, n]) => f !== E && n > 0).map(([formula, coef]) => ({ formula, coef }));
  const finalR = toSpecies(total.left);
  const finalP = toSpecies(total.right);
  const eq: ChemEquation = { kind: 'chemical', reactants: finalR, products: finalP, arrow: 'forward' };
  if (!checkBalance(eq).balanced) return fail('ดุลไม่สำเร็จ (อะตอมหรือประจุไม่เท่ากัน)');
  const bal = balanceEquation(
    finalR.map((s) => ({ formula: s.formula })),
    finalP.map((s) => ({ formula: s.formula })),
  );
  const mine = [...finalR, ...finalP].map((s) => s.coef!);
  const checkedByBalancer = bal.ok && bal.coefficients.every((c, i) => c * mine[0]! === mine[i]! * bal.coefficients[0]!);
  const balancerCheck: RedoxResult['balancerCheck'] = checkedByBalancer ? 'same' : !bal.ok && bal.kind === 'multiple' ? 'not-unique' : 'different';

  // Oxidation-number method from the same numbers.
  const sOxR = stateOf(ox.r, ox.X)!;
  const sOxP = stateOf(ox.p, ox.X)!;
  const sRedR = stateOf(red.r, red.X)!;
  const sRedP = stateOf(red.p, red.X)!;
  const atomsOx = countsOf(ox.r).counts[ox.X]! * hOx.value.half.left.get(ox.r)!;
  const atomsRed = countsOf(red.r).counts[red.X]! * hRed.value.half.left.get(red.r)!;
  const skeleton: Half = combine({ left: new Map([[ox.r, hOx.value.half.left.get(ox.r)! * mOx]]), right: new Map([[ox.p, hOx.value.half.right.get(ox.p)! * mOx]]) }, { left: new Map([[red.r, hRed.value.half.left.get(red.r)! * mRed]]), right: new Map([[red.p, hRed.value.half.right.get(red.p)! * mRed]]) });
  const oxidationNumberSteps: RedoxStep[] = [
    {
      titleTh: 'หาเลขออกซิเดชันของธาตุที่เปลี่ยน',
      equation: `${ox.X} ใน ${prettyFormula(ox.r)} → ${prettyFormula(ox.p)}: ${formatState(sOxR)} → ${formatState(sOxP)} (เพิ่มขึ้น ${formatState(sOxP - sOxR).replace('+', '')}) · ${red.X} ใน ${prettyFormula(red.r)} → ${prettyFormula(red.p)}: ${formatState(sRedR)} → ${formatState(sRedP)} (ลดลง ${formatState(sRedR - sRedP).replace('+', '')})`,
    },
    {
      titleTh: 'ทำให้เลขออกซิเดชันที่เพิ่มขึ้นทั้งหมดเท่ากับที่ลดลงทั้งหมด',
      equation: `เพิ่มขึ้น ${eOx} ต่อ ${atomsOx} อะตอม × ${mOx} = ${l} · ลดลง ${eRed} ต่อ ${atomsRed} อะตอม × ${mRed} = ${l}  ⇒  ${halfText(skeleton, order)}`,
    },
    { titleTh: medium === 'acid' ? 'ดุล O ด้วย H₂O และดุล H ด้วย H⁺' : 'ดุล O ด้วย H₂O และดุล H ด้วย H⁺ แล้วเปลี่ยน H⁺ เป็น H₂O ด้วย OH⁻', equation: result },
  ];

  return okResult({
    halfSteps,
    oxidationNumberSteps,
    result,
    reactants: finalR,
    products: finalP,
    oxidizing: prettyFormula(red.r),
    reducing: prettyFormula(ox.r),
    electrons,
    checkedByBalancer,
    balancerCheck,
  });
}
