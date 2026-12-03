/**
 * Chapter 4: the mole. Conversions use the curriculum constants
 * (6.02 × 10²³ per mol, 22.4 dm³/mol for a gas at STP; data/constants.ts)
 * and molar masses from the IUPAC standard atomic weights (data/elements.ts).
 */
import { CONSTANTS } from './data/constants';
import { ELEMENT_BY_SYMBOL } from './data/elements';
import { parseFormula } from './formula/parse';
import { fail, okResult, type Result } from './result';

const N_A = CONSTANTS.N_A_CURRICULUM.value;
const V_STP = CONSTANTS.MOLAR_VOLUME_STP.value;

export const particlesFromMoles = (mol: number): number => mol * N_A;
export const molesFromParticles = (particles: number): number => particles / N_A;
/** Volume (dm³) of an ideal gas at STP (0 °C, 1 atm). Only meaningful for gases. */
export const gasVolumeAtSTP = (mol: number): number => mol * V_STP;
export const molesFromGasVolume = (volumeDm3: number): number => volumeDm3 / V_STP;

/** Element counts of a formula, or the parser's Thai message. */
export function formulaCounts(formula: string): Result<Record<string, number>> {
  const r = parseFormula(formula);
  if (!r.ok) return fail(r.error.messageTh);
  if (Object.keys(r.value.counts).length === 0) return fail('สูตรนี้ไม่มีธาตุ');
  return okResult(r.value.counts);
}

/** Molar mass (g/mol) from the standard atomic weights; refuses elements that have none. */
export function molarMassOf(formula: string): Result<number> {
  const c = formulaCounts(formula);
  if (!c.ok) return c;
  let total = 0;
  for (const [symbol, n] of Object.entries(c.value)) {
    const w = ELEMENT_BY_SYMBOL.get(symbol)?.atomicWeight ?? null;
    if (w === null) return fail(`${symbol} ไม่มีมวลอะตอมมาตรฐาน (ไม่มีไอโซโทปเสถียร) จึงหามวลโมเลกุลไม่ได้`);
    total += w * n;
  }
  return okResult(total);
}

export function molesFromMass(massG: number, formula: string): Result<number> {
  if (!(massG >= 0)) return fail('มวลต้องเป็นจำนวนบวก');
  const m = molarMassOf(formula);
  return m.ok ? okResult(massG / m.value) : m;
}

export function massFromMoles(mol: number, formula: string): Result<number> {
  if (!(mol >= 0)) return fail('จำนวนโมลต้องเป็นจำนวนบวก');
  const m = molarMassOf(formula);
  return m.ok ? okResult(mol * m.value) : m;
}

/** Percent by mass of one element in a compound. */
export function percentByMass(formula: string, symbol: string): Result<number> {
  const c = formulaCounts(formula);
  if (!c.ok) return c;
  const n = c.value[symbol];
  if (!n) return fail(`${formula} ไม่มีธาตุ ${symbol}`);
  const total = molarMassOf(formula);
  if (!total.ok) return total;
  return okResult(((ELEMENT_BY_SYMBOL.get(symbol)!.atomicWeight! * n) / total.value) * 100);
}

export interface IsotopeShare {
  /** Isotope mass (u). */
  mass: number;
  /** Abundance (%). All shares must add up to 100. */
  abundancePercent: number;
}

/** Average atomic mass = Σ(mass × abundance) ÷ 100. */
export function averageAtomicMass(isotopes: readonly IsotopeShare[]): Result<number> {
  if (isotopes.length === 0) return fail('ต้องมีไอโซโทปอย่างน้อยหนึ่งชนิด');
  if (isotopes.some((i) => !(i.mass > 0) || !(i.abundancePercent >= 0))) return fail('มวลและปริมาณร้อยละต้องเป็นจำนวนบวก');
  const sum = isotopes.reduce((s, i) => s + i.abundancePercent, 0);
  if (Math.abs(sum - 100) > 0.01) return fail(`ปริมาณร้อยละของไอโซโทปรวมกันได้ ${Number(sum.toFixed(4))} ต้องรวมได้ 100`);
  return okResult(isotopes.reduce((s, i) => s + i.mass * i.abundancePercent, 0) / 100);
}
