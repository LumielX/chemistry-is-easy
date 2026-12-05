/**
 * Chapter 5: boiling-point elevation ΔTb = Kb·m and freezing-point depression
 * ΔTf = Kf·m for a non-volatile solute that does not break into ions
 * (CK-12 §16.13–16.14; DECISIONS D-007 no van 't Hoff factor, D-017).
 */
import { CONSTANTS } from './data/constants';
import { solute as soluteById } from './data/solutes';
import { SOLVENT_BY_ID } from './data/solvents';
import { fail, okResult, type Result } from './result';

/** Site rule (D-017): the sources say "dilute" without a number, so warn above this. */
export const DILUTE_LIMIT = 1;
export const ELECTROLYTE_REASON = 'ไม่รองรับ: ตัวถูกละลายแตกตัว ผลจะมากกว่านี้';
export const DILUTE_WARNING = 'สูตรนี้ใช้ได้ดีกับสารละลายเจือจาง เมื่อโมแลลิตีมากกว่า 1 mol/kg ผลที่คำนวณได้อาจคลาดจากค่าจริง';

export interface ColligativeResult {
  deltaT: number;
  /** Boiling point (for elevation) or freezing point (for depression) of the solution, °C. */
  newTemperature: number;
  warnTh?: string;
}

function colligative(kind: 'bp' | 'fp', solventId: string, molality: number, soluteId?: string): Result<ColligativeResult> {
  const s = SOLVENT_BY_ID.get(solventId);
  if (!s) return fail(`ไม่มีค่าคงที่ของตัวทำละลาย "${solventId}" ในตาราง`);
  if (soluteId !== undefined && soluteById(soluteId).electrolyte) return fail(ELECTROLYTE_REASON);
  if (!(molality > 0)) return fail('โมแลลิตีต้องมากกว่า 0');
  const deltaT = (kind === 'bp' ? s.kb : s.kf) * molality;
  const newTemperature = kind === 'bp' ? s.boilingPoint + deltaT : s.freezingPoint - deltaT;
  // The course converts with K = °C + 273 in every chapter (D-021), so absolute zero is −273 °C here.
  const absoluteZero = -CONSTANTS.CELSIUS_OFFSET_COURSE.value;
  if (newTemperature < absoluteZero)
    return fail(
      `จุดเยือกแข็งที่คำนวณได้ (${newTemperature.toFixed(0).replace('-', '−')} °C) ต่ำกว่าศูนย์สัมบูรณ์ (−273 °C) ซึ่งเป็นไปไม่ได้ สารละลายนี้เข้มข้นเกินกว่าที่สูตร ΔTf = Kf × m จะใช้ได้`,
    );
  return okResult({ deltaT, newTemperature, ...(molality > DILUTE_LIMIT ? { warnTh: DILUTE_WARNING } : {}) });
}

export const boilingPointElevation = (solventId: string, molality: number, soluteId?: string) => colligative('bp', solventId, molality, soluteId);
export const freezingPointDepression = (solventId: string, molality: number, soluteId?: string) => colligative('fp', solventId, molality, soluteId);
