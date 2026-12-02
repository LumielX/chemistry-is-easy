import { describe, expect, it } from 'vitest';
import { instrument } from '@/lib/chemistry-engine/data/instruments';
import { measurementSummary, selectionSummary } from '@/lib/simulators/measurement-lab';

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
