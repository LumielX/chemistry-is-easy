/**
 * Pure helpers for the empirical-formula simulator (PLAN §7.1 #10).
 * Example percents are computed from each compound's formula with the IUPAC
 * standard atomic weights and rounded to one decimal, the way problems state
 * them — no value is typed in by hand.
 */
import { empiricalFormula, molecularFormula, type ElementAmount, type EmpiricalResult } from '@/lib/chemistry-engine/empirical';
import { formulaCounts, molarMassOf, percentByMass } from '@/lib/chemistry-engine/mole';
import type { Result } from '@/lib/chemistry-engine/result';

/** Plain digits → Unicode subscripts, for formulas drawn outside KaTeX. */
export const sub = (formula: string) => formula.replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]!);

export interface Example {
  id: string;
  nameTh: string;
  /** The compound the percents are computed from. */
  molecular: string;
  empirical: string;
  /** g/mol from atomic weights, 2 decimals; null for ionic compounds (no molecule). */
  molarMass: number | null;
}

const round = (x: number, d: number) => Math.round(x * 10 ** d) / 10 ** d;
const mm = (f: string) => {
  const r = molarMassOf(f);
  if (!r.ok) throw new Error(r.reasonTh);
  return round(r.value, 2);
};

export const EXAMPLES: readonly Example[] = [
  { id: 'glucose', nameTh: 'กลูโคส', molecular: 'C6H12O6', empirical: 'CH2O', molarMass: mm('C6H12O6') },
  { id: 'benzene', nameTh: 'เบนซีน', molecular: 'C6H6', empirical: 'CH', molarMass: mm('C6H6') },
  { id: 'hydrogen-peroxide', nameTh: 'ไฮโดรเจนเพอร์ออกไซด์', molecular: 'H2O2', empirical: 'HO', molarMass: mm('H2O2') },
  { id: 'butane', nameTh: 'บิวเทน', molecular: 'C4H10', empirical: 'C2H5', molarMass: mm('C4H10') },
  { id: 'iron-oxide', nameTh: 'เหล็ก(III) ออกไซด์', molecular: 'Fe2O3', empirical: 'Fe2O3', molarMass: null },
];

/** Percent by mass of each element of the example, rounded to 1 decimal, in formula order. */
export function examplePercents(ex: Example): ElementAmount[] {
  const counts = formulaCounts(ex.molecular);
  if (!counts.ok) throw new Error(counts.reasonTh);
  return Object.keys(counts.value).map((symbol) => {
    const p = percentByMass(ex.molecular, symbol);
    if (!p.ok) throw new Error(p.reasonTh);
    return { symbol, value: round(p.value, 1) };
  });
}

export interface Analysis {
  mode: 'percent' | 'mass';
  parts: ElementAmount[];
  percentSum: number;
  empirical: Result<EmpiricalResult>;
  /** null when no molar mass was given. */
  molecular: Result<{ formula: string; n: number }> | null;
  molarMass?: number;
}

export function analyse(parts: readonly ElementAmount[], mode: 'percent' | 'mass', molarMass?: number | null): Analysis {
  const empirical = empiricalFormula(parts, mode);
  const molecular = molarMass && empirical.ok ? molecularFormula(empirical.value.formula, molarMass) : null;
  return {
    mode,
    parts: [...parts],
    percentSum: parts.reduce((s, p) => s + p.value, 0),
    empirical,
    molecular,
    ...(molarMass ? { molarMass } : {}),
  };
}

const fmt = (x: number, d = 3) => String(Number(x.toFixed(d)));

export function empiricalSummary(a: Analysis): string {
  if (!a.empirical.ok) return a.empirical.reasonTh;
  const e = a.empirical.value;
  const unit = a.mode === 'percent' ? ' (คิดจากสาร 100 g)' : '';
  const mol = e.ratios.map((r) => `${r.symbol} ${fmt(r.mol)} mol`).join(', ');
  const ratio = e.ratios.map((r) => fmt(r.ratio, 2)).join(' : ');
  const times = e.multiplier === 1 ? '' : ` คูณด้วย ${e.multiplier} ได้ ${e.ratios.map((r) => r.multiplied).join(' : ')}`;
  let text = `จำนวนโมล${unit} ${mol} หารด้วยค่าน้อยที่สุดได้อัตราส่วน ${ratio}${times} สูตรเอมพิริคัลคือ ${sub(e.formula)}`;
  if (a.molecular) {
    text += a.molecular.ok
      ? ` มวลโมเลกุล ${fmt(a.molarMass!, 2)} g/mol จึงได้ n = ${a.molecular.value.n} สูตรโมเลกุลคือ ${sub(a.molecular.value.formula)}`
      : ` ${a.molecular.reasonTh}`;
  }
  return text;
}
