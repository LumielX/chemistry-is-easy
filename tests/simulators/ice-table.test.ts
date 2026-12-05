import { describe, expect, it } from 'vitest';
import { combineSteps, fmt, iceFromK, kExpression, kFromMeasurement, toEquation } from '@/lib/simulators/ice-table';

const ok = <T>(r: { ok: true; value: T } | { ok: false; reasonTh: string }): T => {
  if (!r.ok) throw new Error(r.reasonTh);
  return r.value;
};

const HI = ok(toEquation('H2(g) + I2(g) <=> 2HI(g)'));

describe('ice-table simulator', () => {
  it('writes the K expression with exponents, leaving out solids', () => {
    expect(kExpression(HI)).toBe('K = [HI]² ÷ ([H₂][I₂])');
    expect(kExpression(ok(toEquation('CaCO3(s) <=> CaO(s) + CO2(g)')))).toBe('K = [CO₂]');
  });

  it('needs the two-way arrow', () => {
    expect(toEquation('H2 + I2 -> 2HI').ok).toBe(false);
  });

  it('from K: shows the ICE steps one by one and the answer', () => {
    const s = ok(iceFromK(HI, 49, { H2: 1, I2: 1 }));
    expect(s.x).toBeCloseTo(7 / 9, 10);
    expect(s.steps).toHaveLength(5);
    expect(s.steps[2]).toBe('แทนค่า: 49 = (2x)² ÷ (1 − x)(1 − x)');
    expect(s.steps[4]).toContain('[HI] = 1.56');
  });

  it('from K: a case with no meaningful root says so plainly', () => {
    const r = iceFromK(HI, 49, {});
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reasonTh).toMatch(/ไม่มีสาร/);
  });

  it('from one measured concentration: K', () => {
    // 2.00 HI only; at equilibrium [H2] = 0.20 → x = −0.20, [HI] = 1.60, K = 1.6² ÷ 0.2² = 64
    const s = ok(kFromMeasurement(HI, { HI: 2 }, 'H2', 0.2));
    expect(s.x).toBeCloseTo(-0.2, 12);
    expect(s.K).toBeCloseTo(64, 9);
    expect(kFromMeasurement(HI, { H2: 1, I2: 0.1 }, 'HI', 0.5).ok).toBe(false); // would leave [I2] < 0
  });

  it('multi-step K: reverse gives 1/K, × n gives Kⁿ, steps multiply', () => {
    const r = ok(
      combineSteps([
        { equation: 'ขั้น 1', K: 4, factor: 2, reversed: false },
        { equation: 'ขั้น 2', K: 2, factor: 1, reversed: true },
      ]),
    );
    expect(r.K).toBeCloseTo(8, 12);
    expect(r.lines).toHaveLength(3);
    expect(combineSteps([{ equation: 'x', K: 0, factor: 1, reversed: false }]).ok).toBe(false);
  });

  it('formats numbers to 3 significant figures with real superscripts', () => {
    expect(fmt(0.000123)).toBe('1.23 × 10⁻⁴');
    expect(fmt(1.5555)).toBe('1.56');
    expect(fmt(12345)).toBe('1.23 × 10⁴');
  });
});

describe('ice-table equations', () => {
  it('reads hypothetical letters, refuses unbalanced real equations', () => {
    const h = toEquation('2A(g) + B(g) <=> 2C(g)');
    expect(h.ok).toBe(true);
    if (h.ok) expect(kExpression(h.value)).toBe('K = [C]² ÷ ([A]²[B])');
    const u = toEquation('H2 + I2 <=> HI');
    expect(u.ok).toBe(false);
    if (!u.ok) expect(u.reasonTh).toMatch(/ไม่ดุล/);
  });
});

describe('ice-table presets agree with the sources', () => {
  it('N2O4 ⇌ 2NO2, K = 6.53 × 10⁻³ from 0.0500 M N2O4 gives Saylor Table 15.1 run 1 (0.0417 and 0.0165 M)', () => {
    const eq = ok(toEquation('N2O4(g) <=> 2NO2(g)'));
    const s = ok(iceFromK(eq, 6.53e-3, { N2O4: 0.05 }));
    expect(Number(s.ice.find((r) => r.species === 'N2O4')!.E.toFixed(4))).toBe(0.0417);
    expect(Number(s.ice.find((r) => r.species === 'NO2')!.E.toFixed(4))).toBe(0.0165);
    // and back: measured [NO2] = 0.0165 gives K ≈ 6.5 × 10⁻³
    expect(ok(kFromMeasurement(eq, { N2O4: 0.05 }, 'NO2', 0.0165)).K).toBeCloseTo(6.53e-3, 4);
  });

  it('Saylor 15.2 multi-step examples: 2.0e-25 × 6.4e9 = 1.3e-15; reversed and halved 0.118 → 2.91', () => {
    expect(ok(combineSteps([{ equation: 'a', K: 2.0e-25, factor: 1, reversed: false }, { equation: 'b', K: 6.4e9, factor: 1, reversed: false }])).K).toBeCloseTo(1.28e-15, 17);
    expect(ok(combineSteps([{ equation: 'c', K: 0.118, factor: 0.5, reversed: true }])).K).toBeCloseTo(2.911, 3);
  });

  it('every preset solves', async () => {
    const { ICE_PRESETS } = await import('@/lib/simulators/ice-table');
    for (const p of ICE_PRESETS) {
      const eq = ok(toEquation(p.equation));
      const init = Object.fromEntries(Object.entries(p.initial).map(([k, v]) => [k, Number(v)]));
      expect(iceFromK(eq, p.K, init).ok, p.id).toBe(true);
      expect(kFromMeasurement(eq, init, p.measured.species, Number(p.measured.value)).ok, p.id).toBe(true);
    }
  });
});

describe('M.5 review: every preset measured value gives back the preset K (within 2 %)', () => {
  it('measured mode agrees with from-K mode', async () => {
    const { ICE_PRESETS } = await import('@/lib/simulators/ice-table');
    for (const p of ICE_PRESETS) {
      const eq = ok(toEquation(p.equation));
      const init = Object.fromEntries(Object.entries(p.initial).map(([k, v]) => [k, Number(v)]));
      const K = ok(kFromMeasurement(eq, init, p.measured.species, Number(p.measured.value))).K;
      expect(Math.abs(K / p.K - 1), p.id).toBeLessThan(0.02);
    }
  });
});
