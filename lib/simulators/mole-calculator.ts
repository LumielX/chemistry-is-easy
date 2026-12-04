/**
 * Pure helpers for the mole-calculator simulator (PLAN §7.1 #9): the "bridge"
 * between mass, moles, particles and gas volume at STP. Gas volume is offered
 * only for substances listed as gases at 0 °C, 1 atm in data/gases-at-stp.ts.
 */
import { ELEMENT_BY_SYMBOL } from '@/lib/chemistry-engine/data/elements';
import { GAS_BY_FORMULA } from '@/lib/chemistry-engine/data/gases-at-stp';
import { ISOTOPIC_COMPOSITION, isotopeShares } from '@/lib/chemistry-engine/data/isotopic-abundance';
import { parseFormula } from '@/lib/chemistry-engine/formula/parse';
import { prettyFormula } from '@/lib/chemistry-engine/formula/pretty';
import {
  averageAtomicMass,
  gasVolumeAtSTP,
  massFromMoles,
  molarMassOf,
  molesFromGasVolume,
  molesFromParticles,
  particlesFromMoles,
} from '@/lib/chemistry-engine/mole';

export type Quantity = 'mass' | 'mol' | 'particles' | 'volume';

export const QUANTITY_LABEL: Record<Quantity, { th: string; unit: string }> = {
  mass: { th: 'มวล', unit: 'g' },
  mol: { th: 'จำนวนโมล', unit: 'mol' },
  particles: { th: 'จำนวนอนุภาค', unit: 'อนุภาค' },
  volume: { th: 'ปริมาตรแก๊สที่ STP', unit: 'dm³' },
};

export const STP_TH = 'STP (0 °C, 1 atm)';

export interface MoleState {
  formula: string;
  molarMass: number;
  mol: number;
  mass: number;
  particles: number;
  /** dm³ at STP; null when the substance is not listed as a gas at STP. */
  volume: number | null;
  from: Quantity;
}

export type SolveResult = { ok: true; value: MoleState } | { ok: false; reasonTh: string; index?: number };

export const isGasAtSTP = (normalizedFormula: string) => GAS_BY_FORMULA.has(normalizedFormula);

export function solve(formula: string, from: Quantity, value: number): SolveResult {
  const parsed = parseFormula(formula);
  if (!parsed.ok) return { ok: false, reasonTh: parsed.error.messageTh, index: parsed.error.index };
  if (parsed.value.charge !== 0) return { ok: false, reasonTh: 'ใส่สูตรของสารที่ไม่มีประจุ' };
  if (!Number.isFinite(value) || value < 0) return { ok: false, reasonTh: 'ปริมาณต้องเป็นจำนวนบวก' };
  const key = parsed.value.normalized;
  const mm = molarMassOf(key);
  if (!mm.ok) return mm;
  const gas = isGasAtSTP(key);
  if (from === 'volume' && !gas) return { ok: false, reasonTh: `ใช้ 22.4 dm³/mol กับ ${key} ไม่ได้ เพราะไม่ใช่แก๊สที่ ${STP_TH}` };
  const mol =
    from === 'mol' ? value : from === 'mass' ? value / mm.value : from === 'particles' ? molesFromParticles(value) : molesFromGasVolume(value);
  const mass = massFromMoles(mol, key);
  if (!mass.ok) return mass;
  return {
    ok: true,
    value: { formula: key, molarMass: mm.value, mol, mass: mass.value, particles: particlesFromMoles(mol), volume: gas ? gasVolumeAtSTP(mol) : null, from },
  };
}

const SUP: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };

/** Three significant figures (trailing zeros kept); whole numbers for 1 000–99 999; a × 10ⁿ outside 0.01–99 999. */
export function formatSci(x: number): string {
  if (x === 0) return '0';
  // Round first: 999.6 becomes 1000, so the exponent must come from the rounded value.
  const r = Number(x.toPrecision(3));
  const e = Math.floor(Math.log10(Math.abs(r)));
  if (e >= 3 && e <= 4) return String(Math.round(x));
  if (e >= -2 && e < 3) return r.toPrecision(3);
  const [m, exp] = r.toExponential(2).split('e');
  return `${m} × 10${String(Number(exp)).replace(/./g, (c) => SUP[c] ?? c)}`;
}

const SUP_DIGITS = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/** Reads "44.8", "3.01e23", "3.01 × 10^23", "3.01x10^-3" or "6.02 × 10²³"; NaN otherwise. */
export function parseAmount(text: string): number {
  const t = text
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (c) => String(SUP_DIGITS.indexOf(c)))
    .replace(/⁻/g, '-')
    .replace(/[−–]/g, '-')
    .replace(/\s+/g, '');
  const m = /^(\d+(?:\.\d*)?|\.\d+)(?:(?:[x×*]10\^?|e)(-?\d+))?$/i.exec(t);
  if (!m) return NaN;
  return Number(m[2] === undefined ? m[1] : `${m[1]}e${m[2]}`);
}

const sub = prettyFormula;

/** Molar mass to 3 decimals, as the atomic weights give it. */
export const formatMolarMass = (m: number) => m.toFixed(3);

export function moleSummary(s: MoleState): string {
  const f = sub(s.formula);
  const base = `${f} มีมวลต่อโมล ${formatMolarMass(s.molarMass)} g/mol: ${formatSci(s.mol)} mol มีมวล ${formatSci(s.mass)} g และมี ${formatSci(s.particles)} อนุภาค`;
  return s.volume === null
    ? `${base} ส่วนปริมาตร 22.4 dm³/mol ใช้ไม่ได้ เพราะ ${f} ไม่ใช่แก๊สที่ ${STP_TH}`
    : `${base} และถ้าเป็นแก๊สที่ ${STP_TH} จะมีปริมาตร ${formatSci(s.volume)} dm³`;
}

/** Elements with NIST isotope data (data/isotopic-abundance.ts). */
export const ISOTOPE_ELEMENTS = Object.keys(ISOTOPIC_COMPOSITION);

export interface IsotopeRow {
  label: string;
  mass: number;
  percent: number;
  /** mass × fraction */
  contribution: number;
}

export function isotopeAverage(symbol: string): { rows: IsotopeRow[]; average: number; tableValue: number } {
  const rows = ISOTOPIC_COMPOSITION[symbol]!.map((i) => ({
    label: `${symbol}-${i.massNumber}`,
    mass: i.mass,
    percent: i.fraction * 100,
    contribution: i.mass * i.fraction,
  }));
  const avg = averageAtomicMass(isotopeShares(symbol));
  if (!avg.ok) throw new Error(avg.reasonTh);
  return { rows, average: avg.value, tableValue: ELEMENT_BY_SYMBOL.get(symbol)!.atomicWeight! };
}

export function isotopeSummary(symbol: string): string {
  const { rows, average, tableValue } = isotopeAverage(symbol);
  const parts = rows.map((r) => `${r.label} มวล ${r.mass.toFixed(3)} มีอยู่ร้อยละ ${Number(r.percent.toFixed(2))}`).join(', ');
  return `${ELEMENT_BY_SYMBOL.get(symbol)!.nameTh} (${symbol}): ${parts} มวลอะตอมเฉลี่ย = ผลรวมของมวล × ร้อยละ ÷ 100 = ${average.toFixed(3)} ซึ่งใกล้เคียงกับมวลอะตอมในตารางธาตุ ${tableValue}`;
}
