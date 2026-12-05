/**
 * Chapter 7: gas laws for an ideal gas, Dalton's partial pressures and Graham's
 * law. Units: P in atm, V in dm³, n in mol, T in K. R in dm³·atm/(mol·K) is the
 * CODATA value in J/(mol·K) divided by 101.325 J per dm³·atm (1 atm = 101 325 Pa,
 * BIPM), so no rounded R is baked in.
 */
import { CONSTANTS } from './data/constants';
import { fail, okResult, type Result } from './result';

export const R_ATM = CONSTANTS.R.value / (CONSTANTS.ATM_IN_PA.value / 1000);

export interface GasState {
  /** atm */
  P: number;
  /** dm³ */
  V: number;
  /** mol */
  n: number;
  /** K */
  T: number;
}
export type GasKey = keyof GasState;

const NAME_TH: Record<GasKey, string> = { P: 'ความดัน', V: 'ปริมาตร', n: 'จำนวนโมล', T: 'อุณหภูมิ' };
const KEYS: GasKey[] = ['P', 'V', 'n', 'T'];

/** Every given value must be a positive, finite number (T in kelvin must be above 0 K). */
function checkKnown(s: Partial<GasState>, skip?: GasKey): string | null {
  for (const k of KEYS) {
    if (k === skip) continue;
    const v = s[k];
    if (v === undefined) return `ต้องรู้${NAME_TH[k]}ด้วย`;
    if (!Number.isFinite(v) || v <= 0) return k === 'T' ? 'อุณหภูมิในหน่วยเคลวินต้องมากกว่า 0 K' : `${NAME_TH[k]}ต้องมากกว่า 0`;
  }
  return null;
}

/** PV = nRT for the one unknown. */
export function solveIdealGas(known: Partial<GasState>, unknown: GasKey): Result<number> {
  if (known[unknown] !== undefined) return fail(`${NAME_TH[unknown]}ให้มาแล้ว ให้เลือกหาค่าอื่น`);
  const bad = checkKnown(known, unknown);
  if (bad) return fail(bad);
  const { P, V, n, T } = known as GasState;
  switch (unknown) {
    case 'P':
      return okResult((n * R_ATM * T) / V);
    case 'V':
      return okResult((n * R_ATM * T) / P);
    case 'n':
      return okResult((P * V) / (R_ATM * T));
    case 'T':
      return okResult((P * V) / (n * R_ATM));
  }
}

/** P₁V₁/(n₁T₁) = P₂V₂/(n₂T₂): state 1 fully known, state 2 known except `unknown`. */
export function combinedGasLaw(s1: GasState, s2: Partial<GasState>, unknown: GasKey): Result<number> {
  const bad1 = checkKnown(s1);
  if (bad1) return fail(`สถานะที่ 1: ${bad1}`);
  if (s2[unknown] !== undefined) return fail(`${NAME_TH[unknown]}ของสถานะที่ 2 ให้มาแล้ว ให้เลือกหาค่าอื่น`);
  const bad2 = checkKnown(s2, unknown);
  if (bad2) return fail(bad2);
  const k = (s1.P * s1.V) / (s1.n * s1.T);
  const { P, V, n, T } = s2 as GasState;
  switch (unknown) {
    case 'P':
      return okResult((k * n * T) / V);
    case 'V':
      return okResult((k * n * T) / P);
    case 'n':
      return okResult((P * V) / (k * T));
    case 'T':
      return okResult((P * V) / (k * n));
  }
}

/** Dalton: each gas's share of the total pressure is its mole fraction. */
export function partialPressures(totalP: number, moles: readonly number[]): number[] {
  const sum = moles.reduce((a, b) => a + b, 0);
  return moles.map((m) => (totalP * m) / sum);
}

/** Graham: rate₁ / rate₂ = √(M₂ / M₁). */
export const grahamRateRatio = (m1: number, m2: number): number => Math.sqrt(m2 / m1);

/** Distance from gas 1's end where two gases released at opposite ends meet (simple Graham model). */
export function meetingPoint(m1: number, m2: number, lengthCm: number): number {
  const r = grahamRateRatio(m1, m2);
  return (lengthCm * r) / (r + 1);
}
