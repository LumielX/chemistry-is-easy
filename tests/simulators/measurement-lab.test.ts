import { describe, expect, it } from 'vitest';
import { instrument } from '@/lib/chemistry-engine/data/instruments';
import { INSTRUMENTS } from '@/lib/chemistry-engine/data/instruments';
import { bestInstrumentFor, canUseFor } from '@/lib/chemistry-engine/measurement';
import { SELECTION_TASKS, measurementSummary, selectionSummary } from '@/lib/simulators/measurement-lab';

describe('measurementSummary', () => {
  it('states the instrument, graduation and how far to estimate before the reading is checked', () => {
    const s = measurementSummary({ inst: instrument('buret-50'), level: 23.47, checked: null });
    expect(s).toContain('บิวเรต 50 mL');
    expect(s).toContain('0.1 mL');
    expect(s).toContain('0.01 mL');
    expect(s).not.toContain('23.47'); // do not give the answer away before checking
  });

  it('gives the reading, its significant figures and the tolerance after checking', () => {
    const s = measurementSummary({ inst: instrument('cylinder-10'), level: 7.432, checked: { ok: true, typed: '7.43' } });
    expect(s).toContain('7.43 mL');
    expect(s).toContain('เลขนัยสำคัญ 3 ตัว');
    expect(s).toContain('±0.09 mL');
    expect(s).toMatch(/ถูกต้อง/);
  });

  it('describes a balance by its display', () => {
    const s = measurementSummary({ inst: instrument('balance-analytical'), level: 1.234567, checked: null });
    expect(s).toContain('0.0001 g');
  });
});

describe('selectionSummary', () => {
  it('says whether the chosen instrument is the most accurate for the task and why', () => {
    expect(selectionSummary(25, 'delivery', 'pipet-25')).toMatch(/เหมาะที่สุด/);
    const s = selectionSummary(25, 'delivery', 'cylinder-100');
    expect(s).toMatch(/ปิเปตต์แบบปริมาตร 25 mL/);
    expect(s).toContain('±0.03');
  });
});

describe('selectionSummary uses the engine rule (M2 Task 1)', () => {
  it('agrees with bestInstrumentFor and canUseFor for every task and every piece of glassware', () => {
    for (const t of SELECTION_TASKS) {
      const best = bestInstrumentFor(t.volume, t.use);
      for (const inst of INSTRUMENTS.filter((i) => i.unit === 'mL')) {
        const s = selectionSummary(t.volume, t.use, inst.id);
        if (inst.id === best.id) expect(s, `${t.id} ${inst.id}`).toContain('เหมาะที่สุด');
        else if (canUseFor(inst, t.volume, t.use)) expect(s, `${t.id} ${inst.id}`).toContain('ใช้ได้ แต่');
        else expect(s, `${t.id} ${inst.id}`).toContain('ใช้กับงานนี้ไม่ได้');
      }
    }
  });
});
