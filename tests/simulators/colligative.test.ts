import { describe, expect, it } from 'vitest';
import { KB_LABEL, KF_LABEL, colligativeState, colligativeSummary } from '@/lib/simulators/colligative';

describe('colligative simulator', () => {
  it('computes molality from masses, then the new boiling and freezing points', () => {
    // 18.0156 g glucose = 0.1 mol, in 500 g water → 0.2 mol/kg
    const s = colligativeState('water', 'glucose', 18.0156, 500);
    expect(s.molality).toBeCloseTo(0.2, 4);
    expect(s.bp.ok && s.bp.value.deltaT).toBeCloseTo(0.1024, 4);
    expect(s.fp.ok && s.fp.value.newTemperature).toBeCloseTo(-0.372, 4);
    const text = colligativeSummary(s);
    expect(text).toMatch(/100\.10/);
    expect(text).toMatch(/−0\.37/);
  });

  it('says plainly that electrolytes are not supported', () => {
    const s = colligativeState('water', 'nacl', 5, 500);
    expect(s.bp.ok).toBe(false);
    expect(colligativeSummary(s)).toMatch(/ไม่รองรับ: ตัวถูกละลายแตกตัว ผลจะมากกว่านี้/);
  });

  it('warns above 1 mol/kg', () => {
    const s = colligativeState('water', 'glucose', 360, 500);
    expect(colligativeSummary(s)).toMatch(/เจือจาง/);
  });

  it('always names the boiling-point constant in full (PLAN §3.5: K_b also means the base constant)', () => {
    expect(KB_LABEL).toMatch(/^Kb .*จุดเดือด/);
    expect(KF_LABEL).toMatch(/^Kf .*จุดเยือกแข็ง/);
    expect(colligativeSummary(colligativeState('water', 'glucose', 18, 500))).toContain(KB_LABEL);
  });

  it('refuses zero masses', () => {
    const s = colligativeState('water', 'glucose', 0, 500);
    expect(s.bp.ok).toBe(false);
  });
});
