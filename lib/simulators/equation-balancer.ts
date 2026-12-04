/**
 * Pure helpers for the equation-balancer simulator (PLAN §7.1 #13): parse a
 * typed equation, balance it exactly, and count every element on both sides.
 */
import { balanceEquation, type AtomRow } from '@/lib/chemistry-engine/equation/balance';
import { parseEquation } from '@/lib/chemistry-engine/equation/parse';
import type { Species } from '@/lib/chemistry-engine/equation/types';
import { parseFormula } from '@/lib/chemistry-engine/formula/parse';

const SUB = '₀₁₂₃₄₅₆₇₈₉';
const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻' };

/** "SO4^2-" → "SO₄²⁻", "NH4+" → "NH₄⁺"; the number after a hydrate dot stays full size. */
export function prettySpecies(formula: string): string {
  // With ^ the charge is everything after it ("Fe^3+"); without ^ only a final sign is the charge ("NH4+" = NH₄ with 1+).
  const m = formula.includes('^') ? /^(.*)\^(\d*[+-])$/.exec(formula)! : /^(.*?)([+-])?$/.exec(formula)!;
  const body = m[1]!.replace(/(·)(\d+)/g, '$1\u0000$2').replace(/(?<!\u0000)(\d+)/g, (d) => [...d].map((c) => SUB[Number(c)]).join('')).replace(/\u0000/g, '');
  const charge = m[2] ? [...m[2]].map((c) => SUP[c] ?? c).join('') : '';
  return body + charge;
}

export const prettySide = (list: readonly Species[]) => list.map((s) => `${(s.coef ?? 1) === 1 ? '' : s.coef}${prettySpecies(s.formula)}${s.state ? `(${s.state})` : ''}`).join(' + ');

export interface BalancerPreset {
  id: string;
  label: string;
  text: string;
}

/** Equations to try; all balance to one answer. */
export const BALANCER_PRESETS: readonly BalancerPreset[] = [
  { id: 'water', label: 'H₂ + O₂', text: 'H2 + O2 -> H2O' },
  { id: 'propane', label: 'การเผาไหม้โพรเพน', text: 'C3H8 + O2 -> CO2 + H2O' },
  { id: 'rust', label: 'Fe + O₂', text: 'Fe + O2 -> Fe2O3' },
  { id: 'ammonia', label: 'N₂ + H₂', text: 'N2 + H2 -> NH3' },
  { id: 'neutral', label: 'Ca(OH)₂ + H₃PO₄', text: 'Ca(OH)2 + H3PO4 -> Ca3(PO4)2 + H2O' },
  { id: 'copper', label: 'Cu + HNO₃', text: 'Cu + HNO3 -> Cu(NO3)2 + NO + H2O' },
  { id: 'permanganate', label: 'MnO₄⁻ + Fe²⁺ (ไอออน)', text: 'MnO4^- + Fe^2+ + H^+ -> Mn^2+ + Fe^3+ + H2O' },
];

export type BalanceView =
  | { kind: 'parse-error'; summary: string; index: number }
  | { kind: 'not-balanced'; summary: string }
  | { kind: 'balanced'; summary: string; equation: string; table: AtomRow[]; charge: { left: number; right: number } | null; coefficients: number[] };

export function balanceText(text: string): BalanceView {
  const p = parseEquation(text);
  if (!p.ok) return { kind: 'parse-error', summary: `ตัวที่ ${p.error.index + 1}: ${p.error.messageTh}`, index: p.error.index };
  const r = balanceEquation(p.reactants, p.products);
  if (!r.ok) return { kind: 'not-balanced', summary: r.reasonTh };
  const n = p.reactants.length;
  const reactants = p.reactants.map((s, i) => ({ ...s, coef: r.coefficients[i] }));
  const products = p.products.map((s, i) => ({ ...s, coef: r.coefficients[n + i] }));
  const arrow = p.arrow === 'equilibrium' ? '⇌' : '→';
  const equation = `${prettySide(reactants)} ${arrow} ${prettySide(products)}`;
  const chargeOf = (list: Species[]) => list.reduce((sum, s) => {
    const f = parseFormula(s.formula);
    return sum + (f.ok ? f.value.charge : 0) * (s.coef ?? 1);
  }, 0);
  const charged = [...reactants, ...products].some((s) => {
    const f = parseFormula(s.formula);
    return f.ok && f.value.charge !== 0;
  });
  const charge = charged ? { left: chargeOf(reactants), right: chargeOf(products) } : null;
  const counts = r.table.map((row) => `${row.element} ${row.left} = ${row.right}`).join(', ');
  const summary = `ดุลแล้ว: ${equation} · นับอะตอมทั้งสองข้าง ${counts}${charge ? ` · ประจุรวม ${charge.left} = ${charge.right}` : ''}`;
  return { kind: 'balanced', summary, equation, table: r.table, charge, coefficients: r.coefficients };
}
