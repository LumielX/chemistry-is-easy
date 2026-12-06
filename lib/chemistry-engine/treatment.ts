/**
 * Chapter 14: treating a hypothetical acidic wastewater with a base (D-029).
 *
 * Model (per litre, 25 °C): a strong acid (as HCl) plus metal ions (as chlorides).
 * Adding NaOH or Ca(OH)₂ raises the pH; a metal ion precipitates as its hydroxide
 * when [Mⁿ⁺][OH⁻]ⁿ would exceed Ksp, and then stays at Ksp/[OH⁻]ⁿ. Lime dissolves
 * only up to the Ksp of Ca(OH)₂. pH comes from the charge balance
 *   [H⁺] + [Na⁺] + 2[Ca²⁺] + Σ n[Mⁿ⁺] = [Cl⁻] + [OH⁻],
 * which rises steadily with [H⁺], so it is solved by bisection on log[H⁺].
 * Amphoteric re-dissolving at high pH is not modelled (the scenarios cap pH).
 */
import { CONSTANTS } from './data/constants';
import { KSP_CAOH2, METAL_HYDROXIDES, REAGENTS, type MetalId, type ReagentId, type Scenario } from './data/treatment-scenarios';
import { molarMassOf } from './mole';
import { fail, okResult, type Result } from './result';

const KW = CONSTANTS.KW_25C.value;
const HYPOTHETICAL = 'ค่าสมมุติในโจทย์';

export interface Action {
  reagentId: ReagentId;
  massG: number;
}

export interface TreatmentState {
  pH: number;
  /** Metal left dissolved, mg/L. */
  remainingMgPerL: Partial<Record<MetalId, number>>;
  /** Hydroxide precipitated, mol in the whole volume. */
  precipitatedMol: Partial<Record<MetalId, number>>;
  /** Ca(OH)₂ that stays undissolved, g. */
  undissolvedLimeG: number;
}

const mm = (formula: string): number => {
  const r = molarMassOf(formula);
  if (!r.ok) throw new Error(`molar mass of ${formula}: ${r.reasonTh}`);
  return r.value;
};
const reagentOf = (id: string) => REAGENTS.find((r) => r.id === id);
const metalOf = (id: MetalId) => METAL_HYDROXIDES.find((m) => m.id === id)!;

/** Metal ions in mol/L with their data. */
function metalsOf(s: Scenario) {
  return s.metals.map((x) => {
    const m = metalOf(x.id);
    return { ...m, total: x.mgPerL / 1000 / mm(m.symbol) };
  });
}

const dissolved = (total: number, ksp: number, n: number, oh: number) => Math.min(total, ksp / oh ** n);

/** pH and what is left after all the additions. */
export function solveTreatment(s: Scenario, actions: readonly Action[]): Result<TreatmentState> {
  let na = 0;
  let ca = 0;
  for (const a of actions) {
    const r = reagentOf(a.reagentId);
    if (!r) return fail(`ไม่รู้จักสาร ${a.reagentId}`);
    if (!(a.massG >= 0)) return fail('มวลของสารต้องไม่ติดลบ');
    const mol = a.massG / mm(r.formula) / s.volumeL;
    if (r.id === 'NaOH') na += mol;
    else ca += mol;
  }
  const metals = metalsOf(s);
  const chloride = s.acidMolPerL + metals.reduce((t, m) => t + m.charge * m.total, 0);
  const balance = (logH: number) => {
    const h = 10 ** logH;
    const oh = KW / h;
    const cations = h + na + 2 * dissolved(ca, KSP_CAOH2, 2, oh) + metals.reduce((t, m) => t + m.charge * dissolved(m.total, m.ksp, m.charge, oh), 0);
    return cations - (chloride + oh);
  };
  let lo = -15;
  let hi = 1;
  if (balance(lo) > 0 || balance(hi) < 0) return fail('คำนวณ pH ไม่ได้ในช่วง pH −1 ถึง 15');
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (balance(mid) < 0) lo = mid;
    else hi = mid;
  }
  const h = 10 ** ((lo + hi) / 2);
  const oh = KW / h;
  const remainingMgPerL: TreatmentState['remainingMgPerL'] = {};
  const precipitatedMol: TreatmentState['precipitatedMol'] = {};
  for (const m of metals) {
    const left = dissolved(m.total, m.ksp, m.charge, oh);
    remainingMgPerL[m.id] = left * mm(m.symbol) * 1000;
    precipitatedMol[m.id] = (m.total - left) * s.volumeL;
  }
  const limeLeft = Math.max(0, ca - dissolved(ca, KSP_CAOH2, 2, oh));
  return okResult({ pH: -Math.log10(h), remainingMgPerL, precipitatedMol, undissolvedLimeG: limeLeft * s.volumeL * mm('Ca(OH)2') });
}

export interface Dose {
  mol: number;
  massG: number;
  /** Hypothetical cost in baht. */
  cost: number;
}

const doseOf = (reagentId: ReagentId, ohMol: number): Dose => {
  const r = reagentOf(reagentId)!;
  const mol = ohMol / r.ohPerUnit;
  const massG = mol * mm(r.formula);
  return { mol, massG, cost: (massG / 1000) * r.priceBahtPerKg };
};

/** Base needed to bring the whole volume to `targetPH`, including the OH⁻ taken by precipitation. */
export function neutralizerDose(s: Scenario, reagentId: string, targetPH: number): Result<Dose> {
  const r = reagentOf(reagentId);
  if (!r) return fail(`ไม่รู้จักสาร ${reagentId}`);
  if (!(targetPH > 0 && targetPH < 14)) return fail('pH เป้าหมายต้องอยู่ระหว่าง 0 ถึง 14');
  const h = 10 ** -targetPH;
  const oh = KW / h;
  const perL = s.acidMolPerL + metalsOf(s).reduce((t, m) => t + m.charge * (m.total - dissolved(m.total, m.ksp, m.charge, oh)), 0) + oh - h;
  if (perL < 0) return fail('น้ำเสียมี pH สูงกว่าเป้าหมายอยู่แล้ว ไม่ต้องเติมเบส');
  if (r.id === 'CaOH2' && perL / 2 > KSP_CAOH2 / oh ** 2) return fail(`Ca(OH)₂ ละลายได้ไม่พอที่จะทำให้ pH ถึง ${targetPH}`);
  return okResult(doseOf(r.id, perL * s.volumeL));
}

/**
 * Chapter 6 stoichiometry: base that matches the metal ions alone (Mⁿ⁺ : OH⁻ = 1 : n).
 * `remainingMgPerL` is the total metal left if that amount is added on top of the
 * amount that matches the acid, i.e. at the equivalence point.
 */
export function precipitantDose(s: Scenario, reagentId: string): Result<Dose & { remainingMgPerL: number }> {
  const r = reagentOf(reagentId);
  if (!r) return fail(`ไม่รู้จักสาร ${reagentId}`);
  const metalOH = metalsOf(s).reduce((t, m) => t + m.charge * m.total, 0) * s.volumeL;
  const dose = doseOf(r.id, metalOH);
  const acid = doseOf(r.id, s.acidMolPerL * s.volumeL);
  const state = solveTreatment(s, [{ reagentId: r.id, massG: acid.massG + dose.massG }]);
  if (!state.ok) return state;
  const remaining = Object.values(state.value.remainingMgPerL).reduce((t, x) => t + (x ?? 0), 0);
  return okResult({ ...dose, remainingMgPerL: remaining });
}

/** The scenario's pass criteria as text; every line says the values are hypothetical. */
export function criteriaTh(s: Scenario): string[] {
  return [
    `pH ${s.pHMin}–${s.pHMax} (${HYPOTHETICAL})`,
    ...s.metals.map((m) => `${metalOf(m.id).ionTh} ไม่เกิน ${s.limits[m.id]} mg/L (${HYPOTHETICAL})`),
  ];
}

const fmt = (x: number) => (x >= 0.01 ? x.toFixed(2) : x.toExponential(1));

export function evaluate(s: Scenario, actions: readonly Action[]): { passes: boolean; failsTh: string[]; totalCost: number; state: TreatmentState | null } {
  const totalCost = actions.reduce((t, a) => t + ((reagentOf(a.reagentId)?.priceBahtPerKg ?? 0) * a.massG) / 1000, 0);
  const r = solveTreatment(s, actions);
  if (!r.ok) return { passes: false, failsTh: [r.reasonTh], totalCost, state: null };
  const failsTh: string[] = [];
  const { pH, remainingMgPerL } = r.value;
  if (pH < s.pHMin || pH > s.pHMax) failsTh.push(`pH ${pH.toFixed(2)} อยู่นอกเกณฑ์ ${s.pHMin}–${s.pHMax} (${HYPOTHETICAL})`);
  for (const m of s.metals) {
    const left = remainingMgPerL[m.id] ?? 0;
    const limit = s.limits[m.id];
    if (limit !== undefined && left > limit) failsTh.push(`${metalOf(m.id).ionTh} เหลือ ${fmt(left)} mg/L เกินเกณฑ์ ${limit} mg/L (${HYPOTHETICAL})`);
  }
  return { passes: failsTh.length === 0, failsTh, totalCost, state: r.value };
}
