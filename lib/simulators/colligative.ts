/**
 * Pure helpers for the colligative simulator (PLAN §7.1 #12): ΔTb = Kb·m and
 * ΔTf = Kf·m for molecular solutes, from the CK-12 constants (D-017).
 * Kb here is the boiling-point constant, not the base dissociation constant, so
 * it is always shown with its full name (PLAN §3.5).
 */
import { boilingPointElevation, freezingPointDepression, type ColligativeResult } from '@/lib/chemistry-engine/colligative';
import { solute as soluteById } from '@/lib/chemistry-engine/data/solutes';
import { solvent as solventById } from '@/lib/chemistry-engine/data/solvents';
import { molesFromMass } from '@/lib/chemistry-engine/mole';
import { fail, type Result } from '@/lib/chemistry-engine/result';

export const KB_LABEL = 'Kb (ค่าคงที่ของการเพิ่มขึ้นของจุดเดือด)';
export const KF_LABEL = 'Kf (ค่าคงที่ของการลดลงของจุดเยือกแข็ง)';

export interface ColligativeState {
  solventId: string;
  soluteId: string;
  soluteMass: number;
  solventMass: number;
  /** mol/kg; NaN when it cannot be computed. */
  molality: number;
  bp: Result<ColligativeResult>;
  fp: Result<ColligativeResult>;
}

export function colligativeState(solventId: string, soluteId: string, soluteMassG: number, solventMassG: number): ColligativeState {
  const base = { solventId, soluteId, soluteMass: soluteMassG, solventMass: solventMassG };
  const mol = molesFromMass(soluteMassG, soluteById(soluteId).formula);
  if (!mol.ok || !(soluteMassG > 0) || !(solventMassG > 0)) {
    const r = fail<ColligativeResult>(mol.ok ? 'มวลของตัวถูกละลายและตัวทำละลายต้องมากกว่า 0' : mol.reasonTh);
    return { ...base, molality: NaN, bp: r, fp: r };
  }
  const molality = mol.value / (solventMassG / 1000);
  return {
    ...base,
    molality,
    bp: boilingPointElevation(solventId, molality, soluteId),
    fp: freezingPointDepression(solventId, molality, soluteId),
  };
}

/** Two decimals with a real minus sign. */
export const temp = (x: number) => x.toFixed(2).replace('-', '−');

export function colligativeSummary(s: ColligativeState): string {
  const sv = solventById(s.solventId);
  const su = soluteById(s.soluteId);
  if (!s.bp.ok) return `${su.nameTh}ใน${sv.nameTh}: ${s.bp.reasonTh}`;
  if (!s.fp.ok) return s.fp.reasonTh;
  const m = s.molality.toFixed(3);
  const text =
    `${su.nameTh} ${s.soluteMass} g ใน${sv.nameTh} ${s.solventMass} g มีความเข้มข้น ${m} mol/kg · ` +
    `${KB_LABEL} ของ${sv.nameTh} = ${sv.printed.kb} °C·kg/mol จุดเดือดเพิ่มขึ้น ${s.bp.value.deltaT.toFixed(3)} °C จาก ${temp(sv.boilingPoint)} เป็น ${temp(s.bp.value.newTemperature)} °C · ` +
    `${KF_LABEL} = ${sv.printed.kf} °C·kg/mol จุดเยือกแข็งลดลง ${s.fp.value.deltaT.toFixed(3)} °C จาก ${temp(sv.freezingPoint)} เป็น ${temp(s.fp.value.newTemperature)} °C`;
  return s.bp.value.warnTh ? `${text} · ${s.bp.value.warnTh}` : text;
}
