/**
 * Pure helpers for the solution-prep simulator (PLAN §7.1 #11): preparing a
 * solution of given molarity from a pure solid (CK-12 §16.9), diluting a stock
 * solution (Harvey §2.5) and converting between concentration units in water.
 * No concentrated acids are offered (DECISIONS D-017): when a conversion needs
 * the solution's density, the learner types it in.
 */
import { convertConcentration, dilution, type ConcContext, type ConcUnit, type DilutionValues } from '@/lib/chemistry-engine/concentration';
import { liquid } from '@/lib/chemistry-engine/data/liquids';
import { parseFormula } from '@/lib/chemistry-engine/formula/parse';
import { prettyFormula } from '@/lib/chemistry-engine/formula/pretty';
import { molarMassOf } from '@/lib/chemistry-engine/mole';
import type { Result } from '@/lib/chemistry-engine/result';

const sub = prettyFormula;
const fmt = (x: number, d = 3) => String(Number(x.toPrecision(d)));

export interface PreparePlan {
  formula: string;
  conc: number;
  volumeMl: number;
  molarMass: number;
  mol: number;
  mass: number;
}

export type PlanResult = { ok: true; value: PreparePlan } | { ok: false; reasonTh: string; index?: number };

export function preparePlan(formula: string, conc: number, volumeMl: number): PlanResult {
  const parsed = parseFormula(formula);
  if (!parsed.ok) return { ok: false, reasonTh: parsed.error.messageTh, index: parsed.error.index };
  if (!(conc > 0) || !(volumeMl > 0)) return { ok: false, reasonTh: 'ความเข้มข้นและปริมาตรต้องมากกว่า 0' };
  const M = molarMassOf(parsed.value.normalized);
  if (!M.ok) return M;
  const mol = conc * (volumeMl / 1000);
  return { ok: true, value: { formula: parsed.value.normalized, conc, volumeMl, molarMass: M.value, mol, mass: mol * M.value } };
}

/** Steps for a solution made from a pure solid in a volumetric flask (CK-12 §16.9). */
export function prepareSteps(p: PreparePlan): string[] {
  const f = sub(p.formula);
  return [
    `ชั่ง ${f} ${p.mass.toFixed(2)} g`,
    `ใส่ลงในขวดกำหนดปริมาตรที่มีขีดบอกปริมาตร ${fmt(p.volumeMl, 4)} mL (ใช้ขวดที่มีขนาดตรงกับปริมาตรที่ต้องการ) ซึ่งมีน้ำกลั่นอยู่ประมาณครึ่งขวด`,
    'แกว่งจนละลายหมด',
    'ค่อย ๆ เติมน้ำกลั่นจนส่วนโค้งล่างของผิวของเหลวอยู่ที่ขีดบนคอขวด',
    'ปิดจุกแล้วกลับขวดไปมาหลายครั้งให้ผสมกันดี',
  ];
}

export function prepareSummary(p: PreparePlan): string {
  return (
    `สารละลาย ${sub(p.formula)} ${p.conc.toPrecision(3)} mol/dm³ ปริมาตร ${fmt(p.volumeMl, 4)} mL ต้องใช้ ${p.mol.toPrecision(3)} mol ` +
    `คูณมวลต่อโมล ${p.molarMass.toFixed(3)} g/mol ได้ ${p.mass.toFixed(2)} g: ${prepareSteps(p).join(' → ')}`
  );
}

/** c1V1 = c2V2 with volumes in mL. */
export const planDilution = (known: Partial<DilutionValues>): Result<DilutionValues> => dilution(known);

export function dilutionSummary(d: DilutionValues): string {
  return (
    `ใช้สารละลายเข้มข้น ${fmt(d.c1)} mol/dm³ ปริมาตร ${fmt(d.v1)} mL (จำนวนโมลเท่าเดิม: ${fmt(d.c1)} × ${fmt(d.v1)} = ${fmt(d.c2)} × ${fmt(d.v2)}) ` +
    `ใช้ปิเปตต์ถ่ายสารละลาย ${fmt(d.v1)} mL ลงในขวดกำหนดปริมาตรที่มีขีดบอกปริมาตร ${fmt(d.v2)} mL แล้วเติมน้ำกลั่นจนถึงขีด ได้สารละลาย ${fmt(d.c2)} mol/dm³`
  );
}

export interface LabConversion {
  value: number;
  from: ConcUnit;
  to: ConcUnit;
  /** Solute formula; '' when the molar mass is not needed. */
  formula: string;
  /** g/mL, typed by the learner. */
  solutionDensity?: number;
  /** A pure liquid solute with a sourced density (for % v/v). */
  liquidSolute?: 'ethanol';
}

/** Converts a concentration of a solute in water; flags when the learner must type the solution density. */
export function convertForLab(c: LabConversion): { result: Result<number>; needsDensity: boolean } {
  const ctx: ConcContext = { solventMolarMass: (molarMassOf('H2O') as { ok: true; value: number }).value };
  if (c.formula.trim()) {
    const M = molarMassOf(c.formula.trim());
    if (!M.ok) return { result: M, needsDensity: false };
    ctx.molarMass = M.value;
  }
  if (c.solutionDensity !== undefined) ctx.solutionDensity = c.solutionDensity;
  if (c.liquidSolute) ctx.soluteDensity = liquid(c.liquidSolute).density;
  const result = convertConcentration(c.value, c.from, c.to, ctx);
  return { result, needsDensity: !result.ok && c.solutionDensity === undefined && /ความหนาแน่นของสารละลาย/.test(result.reasonTh) };
}
