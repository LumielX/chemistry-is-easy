/**
 * Pure helpers for the graham-diffusion simulator (PLAN §7.1 #16): two gases
 * released at opposite ends of a tube, each front moving at a rate ∝ 1/√M.
 * A simple model: real gases mix with the air in the tube, so where they meet
 * in a real experiment need not match this calculation.
 */
import { prettyFormula } from '@/lib/chemistry-engine/formula/pretty';
import { grahamRateRatio, meetingPoint } from '@/lib/chemistry-engine/gas';
import { molarMassOf } from '@/lib/chemistry-engine/mole';

export interface GrahamPair {
  id: string;
  label: string;
  a: string;
  b: string;
}

export const GRAHAM_PAIRS: readonly GrahamPair[] = [
  { id: 'nh3-hcl', label: 'NH₃ กับ HCl', a: 'NH3', b: 'HCl' },
  { id: 'h2-o2', label: 'H₂ กับ O₂', a: 'H2', b: 'O2' },
  { id: 'he-co2', label: 'He กับ CO₂', a: 'He', b: 'CO2' },
];

export type GrahamState =
  | { ok: false; reasonTh: string }
  | { ok: true; a: string; b: string; m1: number; m2: number; lengthCm: number; ratio: number; meetCm: number };

export function grahamState(a: string, b: string, lengthCm: number): GrahamState {
  if (!(lengthCm > 0)) return { ok: false, reasonTh: 'ความยาวหลอดต้องมากกว่า 0' };
  const m1 = molarMassOf(a);
  if (!m1.ok) return { ok: false, reasonTh: `แก๊สตัวที่ 1: ${m1.reasonTh}` };
  const m2 = molarMassOf(b);
  if (!m2.ok) return { ok: false, reasonTh: `แก๊สตัวที่ 2: ${m2.reasonTh}` };
  return { ok: true, a, b, m1: m1.value, m2: m2.value, lengthCm, ratio: grahamRateRatio(m1.value, m2.value), meetCm: meetingPoint(m1.value, m2.value, lengthCm) };
}

/**
 * Where each front is at time t (t = 1 is the moment they meet): the left gas
 * from 0, the right gas from the far end. They stop once they meet.
 */
export function fronts(s: Extract<GrahamState, { ok: true }>, t: number): { left: number; right: number } {
  const k = Math.min(Math.max(t, 0), 1);
  return { left: s.meetCm * k, right: s.lengthCm - (s.lengthCm - s.meetCm) * k };
}

export function grahamSummary(s: Extract<GrahamState, { ok: true }>): string {
  const A = prettyFormula(s.a);
  const B = prettyFormula(s.b);
  const fast = s.ratio >= 1 ? A : B;
  return (
    `${A} (${s.m1.toFixed(2)} g/mol) แพร่เร็วกว่า ${B} (${s.m2.toFixed(2)} g/mol) ${s.ratio >= 1 ? s.ratio.toFixed(2) : (1 / s.ratio).toFixed(2)} เท่า` +
    ` ตามกฎของเกรแฮม จึงพบกันที่ ${s.meetCm.toFixed(1)} cm จากปลาย ${A} ในหลอดยาว ${s.lengthCm} cm (ใกล้ปลายของแก๊สที่ช้ากว่า ${fast === A ? B : A})` +
    ' · นี่เป็นแบบจำลองอย่างง่าย แก๊สจริงต้องแพร่ผ่านอากาศในหลอด ตำแหน่งที่พบในการทดลองจริงจึงอาจต่างจากที่คำนวณ'
  );
}
