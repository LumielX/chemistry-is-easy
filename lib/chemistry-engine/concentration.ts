/**
 * Chapter 5: concentration units, dilution and preparing a solution.
 *
 * Every unit is turned into a small "sample" of the solution (masses in g,
 * volumes in mL, amounts in mol); the relations between those quantities fill
 * in what they can from the extra data given, and the target unit is read back.
 * If the target needs a quantity that cannot be reached, the learner is told
 * which extra value (density, molar mass…) would make the conversion possible.
 */
import { molarMassOf } from './mole';
import { fail, okResult, type Result } from './result';

export type ConcUnit = 'mol/dm3' | 'w/w' | 'w/v' | 'v/v' | 'ppm' | 'ppb' | 'mol/kg' | 'x';

export const CONC_UNIT_TH: Record<ConcUnit, string> = {
  'mol/dm3': 'โมลาริตี (mol/dm³)',
  'w/w': 'ร้อยละโดยมวล (% w/w)',
  'w/v': 'ร้อยละโดยมวลต่อปริมาตร (% w/v)',
  'v/v': 'ร้อยละโดยปริมาตร (% v/v)',
  ppm: 'ส่วนในล้านส่วน (ppm)',
  ppb: 'ส่วนในพันล้านส่วน (ppb)',
  'mol/kg': 'โมแลลิตี (mol/kg)',
  x: 'เศษส่วนโมล',
};

export interface ConcContext {
  /** Solute molar mass (g/mol). */
  molarMass?: number;
  /** Solution density (g/mL = g/cm³). */
  solutionDensity?: number;
  /** Solvent molar mass (g/mol), for mole fraction. */
  solventMolarMass?: number;
  /** Pure solute density (g/mL), for % v/v. */
  soluteDensity?: number;
}

const CTX_TH: Record<keyof ConcContext, string> = {
  molarMass: 'มวลต่อโมลของตัวถูกละลาย',
  solutionDensity: 'ความหนาแน่นของสารละลาย',
  solventMolarMass: 'มวลต่อโมลของตัวทำละลาย',
  soluteDensity: 'ความหนาแน่นของตัวถูกละลาย',
};

interface Sample {
  soluteMass?: number;
  soluteMol?: number;
  soluteVolume?: number;
  solutionMass?: number;
  solutionVolume?: number;
  solventMass?: number;
  solventMol?: number;
}

function startSample(value: number, unit: ConcUnit): Sample {
  switch (unit) {
    case 'mol/dm3':
      return { solutionVolume: 1000, soluteMol: value };
    case 'w/w':
      return { solutionMass: 100, soluteMass: value };
    case 'w/v':
      return { solutionVolume: 100, soluteMass: value };
    case 'v/v':
      return { solutionVolume: 100, soluteVolume: value };
    case 'ppm':
      return { solutionMass: 1e6, soluteMass: value };
    case 'ppb':
      return { solutionMass: 1e9, soluteMass: value };
    case 'mol/kg':
      return { solventMass: 1000, soluteMol: value };
    case 'x':
      return { soluteMol: value, solventMol: 1 - value };
  }
}

/** Applies every relation the context allows until nothing new can be found. */
function fill(start: Sample, ctx: ConcContext): Sample {
  const s = { ...start };
  const { molarMass: M, solutionDensity: rho, solventMolarMass: Ms, soluteDensity: rhoSolute } = ctx;
  for (let changed = true; changed; ) {
    changed = false;
    const set = (k: keyof Sample, v: number | undefined) => {
      if (s[k] === undefined && v !== undefined && Number.isFinite(v)) {
        s[k] = v;
        changed = true;
      }
    };
    if (M) {
      set('soluteMol', s.soluteMass !== undefined ? s.soluteMass / M : undefined);
      set('soluteMass', s.soluteMol !== undefined ? s.soluteMol * M : undefined);
    }
    if (rho) {
      set('solutionMass', s.solutionVolume !== undefined ? s.solutionVolume * rho : undefined);
      set('solutionVolume', s.solutionMass !== undefined ? s.solutionMass / rho : undefined);
    }
    if (rhoSolute) {
      set('soluteMass', s.soluteVolume !== undefined ? s.soluteVolume * rhoSolute : undefined);
      set('soluteVolume', s.soluteMass !== undefined ? s.soluteMass / rhoSolute : undefined);
    }
    if (Ms) {
      set('solventMol', s.solventMass !== undefined ? s.solventMass / Ms : undefined);
      set('solventMass', s.solventMol !== undefined ? s.solventMol * Ms : undefined);
    }
    set('solventMass', s.solutionMass !== undefined && s.soluteMass !== undefined ? s.solutionMass - s.soluteMass : undefined);
    set('solutionMass', s.solventMass !== undefined && s.soluteMass !== undefined ? s.solventMass + s.soluteMass : undefined);
    set('soluteMass', s.solutionMass !== undefined && s.solventMass !== undefined ? s.solutionMass - s.solventMass : undefined);
  }
  return s;
}

function read(s: Sample, unit: ConcUnit): number | undefined {
  const r = (a?: number, b?: number, k = 1) => (a !== undefined && b !== undefined ? (a / b) * k : undefined);
  switch (unit) {
    case 'mol/dm3':
      return r(s.soluteMol, s.solutionVolume, 1000);
    case 'w/w':
      return r(s.soluteMass, s.solutionMass, 100);
    case 'w/v':
      return r(s.soluteMass, s.solutionVolume, 100);
    case 'v/v':
      return r(s.soluteVolume, s.solutionVolume, 100);
    case 'ppm':
      return r(s.soluteMass, s.solutionMass, 1e6);
    case 'ppb':
      return r(s.soluteMass, s.solutionMass, 1e9);
    case 'mol/kg':
      return r(s.soluteMol, s.solventMass, 1000);
    case 'x':
      return s.soluteMol !== undefined && s.solventMol !== undefined ? s.soluteMol / (s.soluteMol + s.solventMol) : undefined;
  }
}

const UPPER: Partial<Record<ConcUnit, number>> = { 'w/w': 100, 'v/v': 100, x: 1, ppm: 1e6, ppb: 1e9 };

export function convertConcentration(value: number, from: ConcUnit, to: ConcUnit, ctx: ConcContext): Result<number> {
  if (!(value > 0)) return fail('ความเข้มข้นต้องมากกว่า 0');
  const upper = UPPER[from];
  if (upper !== undefined && value >= upper) return fail(`${CONC_UNIT_TH[from]} ต้องน้อยกว่า ${upper}`);
  for (const [k, v] of Object.entries(ctx) as [keyof ConcContext, number | undefined][]) {
    if (v !== undefined && !(v > 0)) return fail(`${CTX_TH[k]} ต้องมากกว่า 0`);
  }
  if (from === to) return okResult(value);
  const result = read(fill(startSample(value, from), ctx), to);
  if (result !== undefined) {
    if (!(result > 0) || !Number.isFinite(result)) return fail('ข้อมูลที่ใส่ขัดกันเอง เช่น ตัวถูกละลายหนักกว่าสารละลายทั้งหมด ลองตรวจความหนาแน่นอีกครั้ง');
    return okResult(result);
  }
  // The smallest set of missing values that would make the conversion possible.
  const missing = (Object.keys(CTX_TH) as (keyof ConcContext)[]).filter((k) => ctx[k] === undefined);
  const works = (keys: (keyof ConcContext)[]) => read(fill(startSample(value, from), { ...ctx, ...Object.fromEntries(keys.map((k) => [k, 1])) }), to) !== undefined;
  const subsets = Array.from({ length: 2 ** missing.length - 1 }, (_, i) => missing.filter((_, j) => ((i + 1) >> j) & 1)).sort((x, y) => x.length - y.length);
  const list = (subsets.find(works) ?? missing).map((k) => CTX_TH[k]).join(' และ ');
  return fail(`แปลงจาก ${CONC_UNIT_TH[from]} เป็น ${CONC_UNIT_TH[to]} ต้องรู้${list}เพิ่ม`);
}

export interface DilutionValues {
  c1: number;
  v1: number;
  c2: number;
  v2: number;
}

/** c1V1 = c2V2 with exactly three values known; the solution can only get more dilute. */
export function dilution(known: Partial<DilutionValues>): Result<DilutionValues> {
  const keys = ['c1', 'v1', 'c2', 'v2'] as const;
  const given = keys.filter((k) => known[k] !== undefined);
  if (given.length !== 3) return fail('ใส่ค่าที่รู้ 3 ค่าจาก c₁, V₁, c₂ และ V₂ แล้วจะหาค่าที่เหลือให้');
  if (given.some((k) => !(known[k]! > 0))) return fail('ความเข้มข้นและปริมาตรต้องมากกว่า 0');
  const { c1, v1, c2, v2 } = known;
  const out: DilutionValues =
    c1 === undefined ? { c1: (c2! * v2!) / v1!, v1: v1!, c2: c2!, v2: v2! }
    : v1 === undefined ? { c1, v1: (c2! * v2!) / c1, c2: c2!, v2: v2! }
    : c2 === undefined ? { c1, v1, c2: (c1 * v1) / v2!, v2: v2! }
    : { c1, v1, c2, v2: (c1 * v1) / c2 };
  if (out.c2 > out.c1 + 1e-12) return fail('การเจือจางทำให้สารละลายเข้มข้นขึ้นไม่ได้ c₂ ต้องไม่มากกว่า c₁');
  return okResult(out);
}

/** Mass of solute (g) to make `volumeDm3` of a `conc` mol/dm³ solution. */
export function massToPrepare(conc: number, volumeDm3: number, formula: string): Result<number> {
  if (!(conc > 0) || !(volumeDm3 > 0)) return fail('ความเข้มข้นและปริมาตรต้องมากกว่า 0');
  const M = molarMassOf(formula);
  return M.ok ? okResult(conc * volumeDm3 * M.value) : M;
}

/** mol of solute per kg of solvent. */
export function molality(soluteMol: number, solventKg: number): Result<number> {
  if (!(soluteMol > 0) || !(solventKg > 0)) return fail('จำนวนโมลและมวลของตัวทำละลายต้องมากกว่า 0');
  return okResult(soluteMol / solventKg);
}
