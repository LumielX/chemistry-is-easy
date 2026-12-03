/**
 * Chapter 4: empirical and molecular formulas from mass or percent-by-mass data.
 * Method: moles of each element = amount ÷ atomic weight, divide by the
 * smallest, then multiply by 1–4 until every ratio is within 0.1 of a whole number.
 */
import { ELEMENT_BY_SYMBOL } from './data/elements';
import { formulaCounts, molarMassOf } from './mole';
import { fail, okResult, type Result } from './result';

export interface ElementAmount {
  symbol: string;
  /** Mass (g) or percent by mass, depending on the mode. */
  value: number;
}

export interface RatioRow {
  symbol: string;
  mol: number;
  /** mol ÷ the smallest mol. */
  ratio: number;
  /** Whole-number subscript after multiplying. */
  multiplied: number;
}

export interface EmpiricalResult {
  formula: string;
  ratios: RatioRow[];
  multiplier: 1 | 2 | 3 | 4;
}

/** How far a ratio may be from a whole number and still count as one. */
export const WHOLE_TOLERANCE = 0.1;
/** Percent data must add up to 100 within this. */
export const PERCENT_TOLERANCE = 0.5;

const formulaFrom = (rows: readonly { symbol: string; n: number }[]) => rows.map((r) => r.symbol + (r.n === 1 ? '' : String(r.n))).join('');

export function empiricalFormula(parts: readonly ElementAmount[], mode: 'percent' | 'mass'): Result<EmpiricalResult> {
  if (parts.length < 2 || parts.length > 4) return fail('ใส่ธาตุ 2–4 ชนิด');
  const symbols = new Set<string>();
  for (const p of parts) {
    if (symbols.has(p.symbol)) return fail(`ใส่ธาตุ ${p.symbol} ซ้ำ`);
    symbols.add(p.symbol);
    const el = ELEMENT_BY_SYMBOL.get(p.symbol);
    if (!el) return fail(`ไม่รู้จักธาตุ ${p.symbol}`);
    if (el.atomicWeight === null) return fail(`${p.symbol} ไม่มีมวลอะตอมมาตรฐาน`);
    if (!(p.value > 0)) return fail(`ปริมาณของ ${p.symbol} ต้องมากกว่า 0`);
  }
  if (mode === 'percent') {
    const sum = parts.reduce((s, p) => s + p.value, 0);
    if (Math.abs(sum - 100) > PERCENT_TOLERANCE) return fail(`ร้อยละโดยมวลรวมกันได้ ${Number(sum.toFixed(2))} ต้องรวมได้ประมาณ 100`);
  }
  const mols = parts.map((p) => ({ symbol: p.symbol, mol: p.value / ELEMENT_BY_SYMBOL.get(p.symbol)!.atomicWeight! }));
  const min = Math.min(...mols.map((m) => m.mol));
  const ratios = mols.map((m) => ({ ...m, ratio: m.mol / min }));
  for (const k of [1, 2, 3, 4] as const) {
    if (ratios.every((r) => Math.abs(r.ratio * k - Math.round(r.ratio * k)) <= WHOLE_TOLERANCE)) {
      const rows = ratios.map((r) => ({ ...r, multiplied: Math.round(r.ratio * k) }));
      return okResult({ formula: formulaFrom(rows.map((r) => ({ symbol: r.symbol, n: r.multiplied }))), ratios: rows, multiplier: k });
    }
  }
  return fail('คูณอัตราส่วนด้วย 2, 3 หรือ 4 แล้วยังไม่ได้จำนวนเต็ม ลองตรวจข้อมูลอีกครั้ง');
}

/** Molecular formula = (empirical formula) × n, where n = molar mass ÷ empirical formula mass. */
export function molecularFormula(empirical: string, molarMass: number): Result<{ formula: string; n: number }> {
  if (!(molarMass > 0)) return fail('มวลโมเลกุลต้องเป็นจำนวนบวก');
  const counts = formulaCounts(empirical);
  if (!counts.ok) return counts;
  const unit = molarMassOf(empirical);
  if (!unit.ok) return unit;
  const exact = molarMass / unit.value;
  const n = Math.round(exact);
  if (n < 1 || Math.abs(exact - n) > WHOLE_TOLERANCE)
    return fail(`มวลโมเลกุล ÷ มวลสูตรเอมพิริคัล = ${exact.toFixed(2)} ไม่ใกล้จำนวนเต็ม ลองตรวจข้อมูลอีกครั้ง`);
  return okResult({ formula: formulaFrom(Object.entries(counts.value).map(([symbol, c]) => ({ symbol, n: c * n }))), n });
}
