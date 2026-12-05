/**
 * Chapter 11: oxidation numbers by the textbook rules, applied in priority
 * order: F −1; group 1 metals +1; group 2 metals +2; H +1 (−1 when bonded
 * only to metals); O −2; Cl, Br, I −1 (when no O or F is present); the sum
 * equals the charge. When the rules over-fix a formula (H₂O₂, OF₂, KO₂) the
 * lowest-priority rule gives way and that element is found from the sum. When
 * two elements are left unknown, the formula is split into a common
 * polyatomic ion and the rest (Cu(NO₃)₂, NH₄NO₃). A fractional result (Fe₃O₄)
 * is an average over atoms and is marked so.
 */
import { ELEMENT_BY_SYMBOL } from './data/elements';
import { parseFormula } from './formula/parse';
import { fail, okResult, type Result } from './result';

export interface OxidationState {
  symbol: string;
  /** Number of these atoms in the formula (or in its part). */
  count: number;
  state: number;
  /** True when the value is a fraction: the average of atoms that may differ. */
  average: boolean;
  /** For a salt split into ions: which ion the atoms belong to, e.g. "NO3^-". */
  part?: string;
}

const HALOGENS = new Set(['Cl', 'Br', 'I']);

function groupOf(symbol: string): number | null {
  return ELEMENT_BY_SYMBOL.get(symbol)?.group ?? null;
}
/** PubChem group-block names for metals (Alkali metal, Transition metal, Lanthanide …); not Metalloid or Nonmetal. */
const isMetal = (symbol: string) => {
  const b = ELEMENT_BY_SYMBOL.get(symbol)?.groupBlock ?? '';
  return /metal|lanthanide|actinide/i.test(b) && !/nonmetal|metalloid/i.test(b);
};

/** Rule value for one element in this formula, or null if no rule fixes it. Lower priority number = stronger rule. */
function rule(symbol: string, counts: Record<string, number>): { value: number; priority: number } | null {
  const others = Object.keys(counts).filter((s) => s !== symbol);
  if (symbol === 'F') return { value: -1, priority: 0 };
  const g = groupOf(symbol);
  if (g === 1 && symbol !== 'H') return { value: 1, priority: 1 };
  if (g === 2) return { value: 2, priority: 1 };
  if (symbol === 'H') return { value: others.length > 0 && others.every(isMetal) ? -1 : 1, priority: 2 };
  if (symbol === 'O') return { value: -2, priority: 3 };
  if (HALOGENS.has(symbol) && !('O' in counts) && !('F' in counts)) return { value: -1, priority: 4 };
  return null;
}

/** Plain rule-based solve for one formula (no splitting). */
function solveSimple(counts: Record<string, number>, charge: number): Result<OxidationState[]> {
  const symbols = Object.keys(counts);
  if (symbols.length === 1) {
    const s = symbols[0]!;
    const v = charge / counts[s]!;
    return okResult([{ symbol: s, count: counts[s]!, state: v, average: !Number.isInteger(v) }]);
  }
  const fixed = new Map<string, { value: number; priority: number }>();
  for (const s of symbols) {
    const r = rule(s, counts);
    if (r) fixed.set(s, r);
  }
  let unknown = symbols.filter((s) => !fixed.has(s));
  // Everything fixed but the sum is off: the weakest rule gives way (peroxides, OF₂, superoxides).
  if (unknown.length === 0) {
    const sum = symbols.reduce((t, s) => t + fixed.get(s)!.value * counts[s]!, 0);
    if (Math.abs(sum - charge) > 1e-9) {
      const weakest = [...fixed.entries()].sort((a, b) => b[1].priority - a[1].priority)[0]![0];
      fixed.delete(weakest);
      unknown = [weakest];
    }
  }
  if (unknown.length > 1) return fail(`กฎหาเลขออกซิเดชันของ ${unknown.join(' และ ')} พร้อมกันไม่ได้`);
  const out: OxidationState[] = symbols
    .filter((s) => fixed.has(s))
    .map((s) => ({ symbol: s, count: counts[s]!, state: fixed.get(s)!.value, average: false }));
  if (unknown.length === 1) {
    const u = unknown[0]!;
    const rest = out.reduce((t, x) => t + x.state * x.count, 0);
    const v = (charge - rest) / counts[u]!;
    out.push({ symbol: u, count: counts[u]!, state: v, average: !Number.isInteger(Math.round(v * 1e9) / 1e9) });
  }
  // Keep the formula's own element order.
  return okResult(symbols.map((s) => out.find((x) => x.symbol === s)!));
}

/** Common polyatomic ions used to split salts (formula as the parser reads it, and its charge). */
const IONS: { formula: string; counts: Record<string, number>; charge: number }[] = [
  ['NO3^-', -1],
  ['NO2^-', -1],
  ['SO4^2-', -2],
  ['SO3^2-', -2],
  ['CO3^2-', -2],
  ['PO4^3-', -3],
  ['ClO3^-', -1],
  ['ClO4^-', -1],
  ['CrO4^2-', -2],
  ['Cr2O7^2-', -2],
  ['MnO4^-', -1],
  ['OH^-', -1],
  ['NH4^+', 1],
].map(([f, c]) => ({ formula: f as string, counts: parseFormula(f as string).ok ? (parseFormula(f as string) as { ok: true; value: { counts: Record<string, number> } }).value.counts : {}, charge: c as number }));

function trySplit(counts: Record<string, number>, charge: number): OxidationState[] | null {
  for (const ion of IONS) {
    for (let m = 1; m <= 4; m++) {
      const rest: Record<string, number> = { ...counts };
      let ok = true;
      for (const [s, n] of Object.entries(ion.counts)) {
        rest[s] = (rest[s] ?? 0) - n * m;
        if (rest[s]! < 0) ok = false;
        if (rest[s] === 0) delete rest[s];
      }
      if (!ok || Object.keys(rest).length === 0) continue;
      const restCharge = charge - ion.charge * m;
      const restSyms = Object.keys(rest);
      // The rest must be one element (a metal cation or H) or another ion from the list (NH₄⁺ in NH₄NO₃).
      const other = IONS.find((o) => o !== ion && Object.keys(o.counts).length === restSyms.length && restSyms.every((s) => rest[s]! % o.counts[s]! === 0 && rest[s]! / o.counts[s]! === rest[restSyms[0]!]! / o.counts[restSyms[0]!]!));
      let restStates: OxidationState[] | null = null;
      if (restSyms.length === 1) {
        const r = solveSimple(rest, restCharge);
        // Reject a split that breaks the rules for the rest (K₂MnO₄ on MnO₄⁻ would leave K +½).
        const sane = r.ok && r.value.every((x) => {
          const fixed = rule(x.symbol, counts);
          return Number.isInteger(Math.round(x.state * 1e9) / 1e9) && (!fixed || fixed.priority > 1 || fixed.value === x.state);
        });
        restStates = sane && r.ok ? r.value : null;
      } else if (other) {
        const k = rest[restSyms[0]!]! / other.counts[restSyms[0]!]!;
        if (Math.abs(other.charge * k - restCharge) < 1e-9) {
          const r = solveSimple(other.counts, other.charge);
          restStates = r.ok ? r.value.map((x) => ({ ...x, count: x.count * k, part: other.formula })) : null;
        }
      }
      const ionStates = solveSimple(ion.counts, ion.charge);
      if (restStates && ionStates.ok) return [...restStates, ...ionStates.value.map((x) => ({ ...x, count: x.count * m, part: ion.formula }))];
    }
  }
  return null;
}

export function oxidationStates(formula: string): Result<OxidationState[]> {
  const p = parseFormula(formula);
  if (!p.ok) return fail(p.error.messageTh);
  const { counts, charge } = p.value;
  // Salts made of a known ion are split first, so an element in two ions (N in NH₄NO₃) gets both values.
  if (Object.keys(counts).length >= 3) {
    const split = trySplit(counts, charge);
    if (split) return okResult(split);
  }
  const simple = solveSimple(counts, charge);
  if (simple.ok) return simple;
  const split = trySplit(counts, charge);
  return split ? okResult(split) : simple;
}

/** "+7", "−1", "0", "+8/3" */
export function formatState(v: number): string {
  if (Math.abs(v) < 1e-12) return '0';
  const sign = v > 0 ? '+' : '−';
  const a = Math.abs(v);
  if (Number.isInteger(Math.round(a * 1e9) / 1e9)) return `${sign}${Math.round(a)}`;
  for (let d = 2; d <= 12; d++) {
    const n = a * d;
    if (Math.abs(n - Math.round(n)) < 1e-9) return `${sign}${Math.round(n)}/${d}`;
  }
  return `${sign}${a.toFixed(2)}`;
}
