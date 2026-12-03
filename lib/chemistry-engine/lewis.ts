/**
 * Electron bookkeeping for Lewis structures (chapter 3): valence electrons of
 * main-group atoms, totals for molecules and ions, and formal charge.
 * Shapes and polarity live with the molecule data (see data/molecules.ts).
 */
import { ELEMENT_BY_SYMBOL } from './data/elements';
import { parseFormula } from './formula/parse';
import { fail, okResult, type Result } from './result';

/** Valence electrons of a main-group atom: groups 1–2 → group, 13–18 → group − 10, He → 2. Null otherwise. */
export function valenceElectrons(symbol: string): number | null {
  const e = ELEMENT_BY_SYMBOL.get(symbol);
  if (!e || e.group === null) return null;
  if (symbol === 'He') return 2;
  if (e.group <= 2) return e.group;
  if (e.group >= 13) return e.group - 10;
  return null;
}

/** Total valence electrons of a formula, e.g. "CO3^2-" → 24 (the charge adds or removes electrons). */
export function valenceElectronTotal(formula: string): Result<number> {
  const p = parseFormula(formula);
  if (!p.ok) return fail(p.error.messageTh);
  let total = 0;
  for (const [sym, n] of Object.entries(p.value.counts)) {
    const v = valenceElectrons(sym);
    if (v === null) return fail(`นับเวเลนซ์อิเล็กตรอนของ ${sym} ด้วยวิธีนี้ไม่ได้ (ใช้ได้กับธาตุหมู่หลักเท่านั้น)`);
    total += v * n;
  }
  return okResult(total - p.value.charge);
}

/** Formal charge = valence electrons − lone-pair electrons − (bonding electrons ÷ 2). */
export function formalCharge(a: { valence: number; loneElectrons: number; bondingElectrons: number }): number {
  return a.valence - a.loneElectrons - a.bondingElectrons / 2;
}
