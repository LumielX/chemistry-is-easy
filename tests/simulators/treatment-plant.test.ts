import { describe, expect, it } from 'vitest';
import { SCENARIOS } from '@/lib/chemistry-engine/data/treatment-scenarios';
import { evaluate, neutralizerDose } from '@/lib/chemistry-engine/treatment';
import { DESIGN_STEPS, massMax, reportLines } from '@/lib/simulators/treatment-plant';

describe('treatment-plant helpers', () => {
  it('uses the six IPST engineering design steps in order', () => {
    expect(DESIGN_STEPS.map((s) => s.title)).toEqual([
      'ระบุปัญหา',
      'รวบรวมข้อมูลและแนวคิดที่เกี่ยวข้องกับปัญหา',
      'ออกแบบวิธีการแก้ปัญหา',
      'วางแผนและดำเนินการแก้ปัญหา',
      'ทดสอบประเมินผลและปรับปรุงแก้ไขวิธีการแก้ปัญหาหรือชิ้นงาน',
      'นำเสนอวิธีการแก้ปัญหา ผลการแก้ปัญหาหรือชิ้นงาน',
    ]);
  });

  it('every scenario can pass with some dose inside the slider range, for both bases', () => {
    for (const s of SCENARIOS)
      for (const reagent of ['NaOH', 'CaOH2']) {
        const target = s.id === 'metal-ni-fe' ? 8.9 : 8.6;
        const d = neutralizerDose(s, reagent, target);
        expect(d.ok, `${s.id} ${reagent}`).toBe(true);
        if (!d.ok) continue;
        expect(d.value.massG).toBeLessThan(massMax(s, reagent));
        expect(evaluate(s, [{ reagentId: reagent as 'NaOH' | 'CaOH2', massG: d.value.massG }]).passes, `${s.id} ${reagent}`).toBe(true);
      }
  });

  it('every scenario fails before treatment', () => {
    for (const s of SCENARIOS) expect(evaluate(s, []).passes).toBe(false);
  });

  it('the report says the water and prices are hypothetical', () => {
    const lines = reportLines(SCENARIOS[0]!, [{ reagentId: 'NaOH', massG: 400 }], 7, false, 8);
    expect(lines.join(' ')).toMatch(/ค่าสมมุติในโจทย์/);
    expect(lines.join(' ')).toMatch(/ราคาสมมุติ/);
    expect(lines.join(' ')).toMatch(/NaOH 400 g/);
  });
});
