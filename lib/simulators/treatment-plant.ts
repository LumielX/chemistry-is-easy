/**
 * Pure helpers for the treatment-plant simulator (PLAN §7.1 #29, D-029).
 * The six steps are the IPST engineering design process (สสวท. คลังคำศัพท์,
 * docs/research/ch14.md T2); one may go back and repeat steps.
 */
import { SCENARIOS, type Scenario } from '@/lib/chemistry-engine/data/treatment-scenarios';
import { neutralizerDose, type Action } from '@/lib/chemistry-engine/treatment';
import { REAGENTS } from '@/lib/chemistry-engine/data/treatment-scenarios';

export const DESIGN_STEPS: readonly { title: string; doTh: string }[] = [
  { title: 'ระบุปัญหา', doTh: 'อ่านโจทย์ องค์ประกอบน้ำเสีย และเกณฑ์ที่ต้องผ่าน' },
  { title: 'รวบรวมข้อมูลและแนวคิดที่เกี่ยวข้องกับปัญหา', doTh: 'เบสสะเทินกรด และเมื่อ pH สูงพอ ไอออนโลหะจะตกตะกอนเป็นไฮดรอกไซด์' },
  { title: 'ออกแบบวิธีการแก้ปัญหา', doTh: 'เลือกเบสและ pH เป้าหมาย แล้วคำนวณมวลที่ต้องใช้' },
  { title: 'วางแผนและดำเนินการแก้ปัญหา', doTh: 'เติมเบสลงถังตามมวลที่เลือก' },
  { title: 'ทดสอบประเมินผลและปรับปรุงแก้ไขวิธีการแก้ปัญหาหรือชิ้นงาน', doTh: 'วัด pH และโลหะที่เหลือ เทียบกับเกณฑ์ ถ้าไม่ผ่านให้ปรับแล้วทำซ้ำ' },
  { title: 'นำเสนอวิธีการแก้ปัญหา ผลการแก้ปัญหาหรือชิ้นงาน', doTh: 'สรุปสารที่ใช้ ปริมาณ ค่าใช้จ่าย และผลการทดสอบ' },
];

export const scenarioById = (id: string): Scenario => SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[0]!;
export const reagentById = (id: string) => REAGENTS.find((r) => r.id === id)!;

/** Mass slider range: from 0 to about twice the dose that reaches pH 10 with this base, rounded up to 100 g. */
export function massMax(s: Scenario, reagentId: string): number {
  const d = neutralizerDose(s, reagentId, 10);
  const g = d.ok ? d.value.massG * 2 : 1000;
  return Math.max(100, Math.ceil(g / 100) * 100);
}

export const totalMassG = (actions: readonly Action[], reagentId: string) => actions.filter((a) => a.reagentId === reagentId).reduce((t, a) => t + a.massG, 0);

/** Step-6 record as plain lines. */
export function reportLines(s: Scenario, actions: readonly Action[], pH: number | null, passes: boolean, cost: number): string[] {
  const used = REAGENTS.map((r) => ({ r, g: totalMassG(actions, r.id) })).filter((x) => x.g > 0);
  return [
    `โจทย์: ${s.titleTh} น้ำเสีย ${s.volumeL.toLocaleString('en-US')} L (ค่าสมมุติในโจทย์)`,
    used.length ? `สารที่ใช้: ${used.map((x) => `${x.r.formula.replace('(OH)2', '(OH)₂')} ${x.g.toLocaleString('en-US', { maximumFractionDigits: 0 })} g`).join(', ')}` : 'ยังไม่ได้เติมสาร',
    `เติม ${actions.length} ครั้ง · ค่าใช้จ่าย ${cost.toLocaleString('en-US', { maximumFractionDigits: 2 })} บาท (ราคาสมมุติ)`,
    pH === null ? 'ยังวัด pH ไม่ได้' : `ผล: pH ${pH.toFixed(2)} · ${passes ? 'ผ่านเกณฑ์ทุกข้อ' : 'ยังไม่ผ่านเกณฑ์'}`,
  ];
}
