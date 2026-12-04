/**
 * Pure helpers for the limiting-reagent simulator (PLAN §7.1 #14): amounts of
 * each reactant given as moles, grams, gas volume at STP or solution
 * concentration × volume; the limiting reagent, theoretical yield, leftovers
 * and percent yield; and a particle picture capped at MAX_DRAWN per kind.
 */
import { balanceEquation } from '@/lib/chemistry-engine/equation/balance';
import { parseEquation } from '@/lib/chemistry-engine/equation/parse';
import type { Species } from '@/lib/chemistry-engine/equation/types';
import { molarMassOf, molesFromGasVolume, molesFromMass } from '@/lib/chemistry-engine/mole';
import type { Result } from '@/lib/chemistry-engine/result';
import { limitingReagent, percentYield, type LimitingResult } from '@/lib/chemistry-engine/stoichiometry';
import { isGasAtSTP } from './mole-calculator';
import { prettySpecies } from './equation-balancer';

export const MAX_DRAWN = 60;

export type AmountUnit = 'mol' | 'g' | 'dm3' | 'solution';
export interface AmountInput {
  unit: AmountUnit;
  /** mol, g, dm³ at STP, or mol/dm³ for 'solution'. */
  value: number;
  /** mL of solution, for 'solution'. */
  volumeMl?: number;
}

export const UNIT_TH: Record<AmountUnit, string> = {
  mol: 'จำนวนโมล (mol)',
  g: 'มวล (g)',
  dm3: 'ปริมาตรแก๊สที่ STP (dm³)',
  solution: 'สารละลาย (mol/dm³ × mL)',
};

export interface ReactionPreset {
  id: string;
  label: string;
  equation: string;
  inputs: AmountInput[];
  productIndex: number;
}

/** Problem values (ค่าในโจทย์), not data. */
export const REACTIONS: readonly ReactionPreset[] = [
  { id: 'water', label: 'H₂ + O₂ → H₂O', equation: 'H2 + O2 -> H2O', inputs: [{ unit: 'mol', value: 2 }, { unit: 'mol', value: 2 }], productIndex: 0 },
  { id: 'ammonia', label: 'N₂ + H₂ → NH₃ (แก๊ส STP)', equation: 'N2 + H2 -> NH3', inputs: [{ unit: 'dm3', value: 11.2 }, { unit: 'dm3', value: 22.4 }], productIndex: 0 },
  { id: 'iron', label: 'Fe₂O₃ + CO → Fe (มวล)', equation: 'Fe2O3 + CO -> Fe + CO2', inputs: [{ unit: 'g', value: 160 }, { unit: 'g', value: 56 }], productIndex: 0 },
  { id: 'neutral', label: 'NaOH + HCl (สารละลาย)', equation: 'NaOH + HCl -> NaCl + H2O', inputs: [{ unit: 'solution', value: 0.1, volumeMl: 50 }, { unit: 'solution', value: 0.2, volumeMl: 20 }], productIndex: 0 },
];

/** Particles to draw per kind, never more than MAX_DRAWN, with a note giving the real numbers when scaled. */
export function particleCounts(mol: readonly number[]): { counts: number[]; noteTh: string | null } {
  const max = Math.max(...mol);
  if (max <= MAX_DRAWN && mol.every((m) => Number.isInteger(m))) return { counts: [...mol], noteTh: null };
  const scale = max / MAX_DRAWN;
  const counts = mol.map((m) => (m > 0 ? Math.max(1, Math.round(m / scale)) : 0));
  const fmt = (x: number) => String(Number(x.toPrecision(3)));
  return { counts, noteTh: `ภาพย่อส่วน: อนุภาคแต่ละจุดแทนประมาณ ${fmt(scale)} mol (จำนวนจริง ${mol.map(fmt).join(' : ')} mol)` };
}

export type LimitingState =
  | { ok: false; reasonTh: string; index?: number }
  | {
      ok: true;
      reactants: Species[];
      products: Species[];
      molIn: number[];
      result: LimitingResult;
      /** g of each product. */
      theoreticalMass: number[];
      percent?: Result<number>;
      summary: string;
    };

export function limitingState(q: { equation: string; inputs: readonly AmountInput[]; productIndex: number; actualMass?: number }): LimitingState {
  const p = parseEquation(q.equation);
  if (!p.ok) return { ok: false, reasonTh: p.error.messageTh, index: p.error.index };
  const b = balanceEquation(p.reactants, p.products);
  if (!b.ok) return { ok: false, reasonTh: b.reasonTh };
  const n = p.reactants.length;
  const reactants = p.reactants.map((s, i) => ({ ...s, coef: b.coefficients[i] }));
  const products = p.products.map((s, i) => ({ ...s, coef: b.coefficients[n + i] }));
  if (q.inputs.length !== n) return { ok: false, reasonTh: `ใส่ปริมาณให้สารตั้งต้นครบ ${n} ชนิด` };

  const molIn: number[] = [];
  for (const [i, inp] of q.inputs.entries()) {
    const f = reactants[i]!.formula;
    if (!(inp.value > 0)) return { ok: false, reasonTh: `ปริมาณของ ${prettySpecies(f)} ต้องมากกว่า 0` };
    if (inp.unit === 'mol') molIn.push(inp.value);
    else if (inp.unit === 'g') {
      const m = molesFromMass(inp.value, f);
      if (!m.ok) return { ok: false, reasonTh: m.reasonTh };
      molIn.push(m.value);
    } else if (inp.unit === 'dm3') {
      if (!isGasAtSTP(f)) return { ok: false, reasonTh: `${prettySpecies(f)} ไม่ใช่แก๊สที่ STP (0 °C, 1 atm) จึงใช้ 22.4 dm³/mol ไม่ได้` };
      molIn.push(molesFromGasVolume(inp.value));
    } else {
      if (!(inp.volumeMl! > 0)) return { ok: false, reasonTh: `ปริมาตรสารละลายของ ${prettySpecies(f)} ต้องมากกว่า 0` };
      molIn.push(inp.value * (inp.volumeMl! / 1000));
    }
  }

  const result = limitingReagent({ reactants, products }, molIn);
  const theoreticalMass = products.map((s, i) => {
    const M = molarMassOf(s.formula);
    return M.ok ? result.productMol[i]! * M.value : NaN;
  });
  const pi = q.productIndex >= 0 && q.productIndex < products.length ? q.productIndex : 0;
  const target = products[pi]!;
  const massKnown = Number.isFinite(theoreticalMass[pi]!);
  const percent = q.actualMass !== undefined && massKnown ? percentYield(q.actualMass, theoreticalMass[pi]!) : undefined;
  const fmt = (x: number) => String(Number(x.toPrecision(4)));
  const lim = reactants[result.limitingIndex]!;
  const left = reactants
    .map((s, i) => (result.excessMol[i]! > 0 ? `${prettySpecies(s.formula)} เหลือ ${fmt(result.excessMol[i]!)} mol` : null))
    .filter(Boolean)
    .join(', ');
  const head = result.exact
    ? 'สารตั้งต้นทุกตัวมีอัตราส่วนพอดีกับสมการ จึงทำปฏิกิริยาพอดี หมดพร้อมกัน ไม่มีสารเหลือ'
    : `${prettySpecies(lim.formula)} เป็นสารกำหนดปริมาณ (หมดก่อน)`;
  const made = massKnown
    ? `เกิด ${prettySpecies(target.formula)} ${fmt(result.productMol[pi]!)} mol = ${fmt(theoreticalMass[pi]!)} g (ผลได้ทางทฤษฎี)`
    : `เกิด ${prettySpecies(target.formula)} ${fmt(result.productMol[pi]!)} mol (หามวลไม่ได้ เพราะมีธาตุที่ไม่มีมวลอะตอมมาตรฐาน)`;
  let summary = `${head} · ${made}${left ? ` · ${left}` : ''}`;
  if (percent) summary += percent.ok ? ` · ผลได้ร้อยละ ${percent.value.toFixed(1)}%` : ` · ${percent.reasonTh}`;
  return { ok: true, reactants, products, molIn, result, theoreticalMass, ...(percent ? { percent } : {}), summary };
}
