/**
 * Pure helpers for the gas-laws simulator (PLAN §7.1 #15). The state always
 * sits on PV = nRT; each law holds some variables constant ("locked"), lets
 * the learner move others, and computes one dependent variable.
 */
import { CONSTANTS } from '@/lib/chemistry-engine/data/constants';
import { R_ATM, type GasKey, type GasState } from '@/lib/chemistry-engine/gas';

export type GasLawId = 'boyle' | 'charles' | 'gay-lussac' | 'avogadro' | 'combined' | 'ideal';

export interface GasLaw {
  id: GasLawId;
  nameTh: string;
  locked: GasKey[];
  inputs: GasKey[];
  dependent: GasKey;
  /** The relation in words, shown under the picture. */
  ruleTh: string;
}

export const GAS_LAWS: readonly GasLaw[] = [
  { id: 'boyle', nameTh: 'กฎของบอยล์', locked: ['n', 'T'], inputs: ['P'], dependent: 'V', ruleTh: 'n และ T คงที่: P × V คงที่ ความดันเพิ่ม ปริมาตรลด' },
  { id: 'charles', nameTh: 'กฎของชาร์ล', locked: ['n', 'P'], inputs: ['T'], dependent: 'V', ruleTh: 'n และ P คงที่: V ÷ T คงที่ อุณหภูมิ (K) เพิ่ม ปริมาตรเพิ่ม' },
  { id: 'gay-lussac', nameTh: 'กฎของเกย์-ลูสแซก', locked: ['n', 'V'], inputs: ['T'], dependent: 'P', ruleTh: 'n และ V คงที่: P ÷ T คงที่ อุณหภูมิ (K) เพิ่ม ความดันเพิ่ม' },
  { id: 'avogadro', nameTh: 'กฎของอาโวกาโดร', locked: ['P', 'T'], inputs: ['n'], dependent: 'V', ruleTh: 'P และ T คงที่: V ÷ n คงที่ จำนวนโมลเพิ่ม ปริมาตรเพิ่ม' },
  { id: 'combined', nameTh: 'กฎรวมแก๊ส', locked: ['n'], inputs: ['P', 'T'], dependent: 'V', ruleTh: 'n คงที่: PV ÷ T คงที่' },
  { id: 'ideal', nameTh: 'กฎแก๊สอุดมคติ', locked: [], inputs: ['P', 'n', 'T'], dependent: 'V', ruleTh: 'PV = nRT' },
];

export const gasLaw = (id: GasLawId): GasLaw => GAS_LAWS.find((l) => l.id === id)!;

export const UNIT: Record<GasKey, string> = { P: 'atm', V: 'dm³', n: 'mol', T: 'K' };
export const NAME_TH: Record<GasKey, string> = { P: 'ความดัน', V: 'ปริมาตร', n: 'จำนวนโมล', T: 'อุณหภูมิ' };

/** Solves PV = nRT for `key` from the other three. */
function solveFor(s: GasState, key: GasKey): number {
  switch (key) {
    case 'P':
      return (s.n * R_ATM * s.T) / s.V;
    case 'V':
      return (s.n * R_ATM * s.T) / s.P;
    case 'n':
      return (s.P * s.V) / (R_ATM * s.T);
    case 'T':
      return (s.P * s.V) / (s.n * R_ATM);
  }
}

/** K = °C + 273 in every chapter (D-021; the exact offset is 273.15). */
export const CELSIUS_OFFSET = CONSTANTS.CELSIUS_OFFSET_COURSE.value;

/** 1 mol at 1 atm and 273 K (0 °C). */
export function initialGas(): GasState {
  const s = { P: 1, n: 1, T: CELSIUS_OFFSET, V: 0 };
  return { ...s, V: solveFor(s, 'V') };
}

/** Sets one input of the law and recomputes the dependent variable; locked variables never change. */
export function applyChange(s: GasState, lawId: GasLawId, key: GasKey, value: number): GasState {
  const law = gasLaw(lawId);
  if (!law.inputs.includes(key) || !(value > 0) || !Number.isFinite(value)) return s;
  const next = { ...s, [key]: value };
  return { ...next, [law.dependent]: solveFor(next, law.dependent) };
}

export interface GasCurve {
  xKey: GasKey;
  yKey: GasKey;
  points: [number, number][];
}

/** The graph that goes with each law, through the current state. */
export function gasCurve(s: GasState, lawId: GasLawId, steps = 60): GasCurve {
  const range = (lo: number, hi: number) => Array.from({ length: steps + 1 }, (_, i) => lo + ((hi - lo) * i) / steps);
  const [xKey, yKey]: [GasKey, GasKey] =
    lawId === 'boyle' ? ['V', 'P'] : lawId === 'gay-lussac' ? ['T', 'P'] : lawId === 'avogadro' ? ['n', 'V'] : ['T', 'V'];
  const lo = xKey === 'T' ? 0 : s[xKey] * 0.2;
  const hi = s[xKey] * (xKey === 'T' ? 1.6 : 3);
  const xs = range(xKey === 'T' ? Math.max(1, lo) : lo, hi);
  const points = xs.map((x): [number, number] => [x, solveFor({ ...s, [xKey]: x }, yKey)]);
  return { xKey, yKey, points };
}

const f = (x: number, d = 2) => x.toFixed(d);

export function gasSummary(s: GasState, lawId: GasLawId): string {
  const law = gasLaw(lawId);
  return (
    `${law.nameTh} (${law.ruleTh}) · ความดัน ${f(s.P)} atm ปริมาตร ${f(s.V)} dm³ จำนวนโมล ${f(s.n)} mol ` +
    `อุณหภูมิ ${f(s.T, 1)} K (${f(s.T - CELSIUS_OFFSET, 1).replace('-', '−')} °C)`
  );
}

/** The tool's own thresholds (D-020): CK-12 14.11 says real gases deviate most at high pressure and low temperature, with no numbers. */
export const REAL_GAS_P = 4;
export const REAL_GAS_T = 150;

export function realGasNote(s: GasState): string | null {
  if (s.P < REAL_GAS_P && s.T > REAL_GAS_T) return null;
  return `แก๊สจริงจะเบี่ยงเบนจากกฎแก๊สอุดมคติมากขึ้นเมื่อความดันสูงหรืออุณหภูมิต่ำ ค่าที่คำนวณตรงนี้จึงเป็นค่าของแก๊สอุดมคติ (เครื่องนี้เตือนเมื่อ P ≥ ${REAL_GAS_P} atm หรือ T ≤ ${REAL_GAS_T} K)`;
}
