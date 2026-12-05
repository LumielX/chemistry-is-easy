import { describe, expect, it } from 'vitest';
import type { Indicator } from '@/lib/chemistry-engine/data/indicators';
import { bufferPoint, indicatorColor, sci, suitableIndicators, titrationView, type BufferPair } from '@/lib/simulators/acid-base';

const ok = <T>(r: { ok: true; value: T } | { ok: false; reasonTh: string }): T => {
  if (!r.ok) throw new Error(r.reasonTh);
  return r.value;
};

// Test-only indicators with made-up ranges (the real ones come from the sourced data file).
const LOW: Indicator = { id: 'low', nameTh: 'ทดสอบต่ำ', nameEn: 'low', low: 3, high: 4.5, acidColorTh: 'แดง', baseColorTh: 'เหลือง', acidCss: 'red', baseCss: 'yellow' };
const HIGH: Indicator = { id: 'high', nameTh: 'ทดสอบสูง', nameEn: 'high', low: 8.5, high: 10, acidColorTh: 'ไม่มีสี', baseColorTh: 'ชมพู', acidCss: 'transparent', baseCss: 'pink' };

describe('indicator colour', () => {
  it('names the colour in words below, inside and above the range', () => {
    expect(indicatorColor(LOW, 2).colorTh).toBe('แดง');
    expect(indicatorColor(LOW, 6).colorTh).toBe('เหลือง');
    const mid = indicatorColor(LOW, 3.75);
    expect(mid.inRange).toBe(true);
    expect(mid.colorTh).toMatch(/แดง/);
    expect(mid.colorTh).toMatch(/เหลือง/);
  });
});

describe('titration view', () => {
  const strong = { analyte: { kind: 'strong-acid' as const, c: 0.1, volumeCm3: 25 }, titrant: { kind: 'strong-base' as const, c: 0.1 } };
  const weak = { analyte: { kind: 'weak-acid' as const, c: 0.1, K: 1.8e-5, volumeCm3: 25 }, titrant: { kind: 'strong-base' as const, c: 0.1 } };

  it('equivalence point and the end point of the chosen indicator', () => {
    const v = ok(titrationView(strong, HIGH));
    expect(v.veq).toBeCloseTo(25, 9);
    expect(v.pHeq).toBeCloseTo(7, 6);
    expect(v.endPoint!).toBeGreaterThan(25);
    expect(v.endPointError!).toBeLessThan(0.2);
  });

  it('weak acid: half-equivalence pH ≈ pKa (a supplement), pH at equivalence above 7', () => {
    const v = ok(titrationView(weak, HIGH));
    expect(v.half!.pH).toBeCloseTo(v.half!.pK, 1);
    expect(v.pHeq).toBeGreaterThan(8);
  });

  it('choosing an indicator (end point within 0.1 cm³ of equivalence): an acid-range one fails for weak acid–strong base, a base-range one works', () => {
    const v = ok(titrationView(weak, null));
    const ids = suitableIndicators(v, [LOW, HIGH], true).map((i) => i.id);
    expect(ids).toEqual(['high']);
    const s = ok(titrationView(strong, null));
    expect(suitableIndicators(s, [LOW, HIGH], true).map((i) => i.id).sort()).toEqual(['high', 'low']);
  });

  it('refuses acid with acid and a weak titrant', () => {
    expect(titrationView({ analyte: strong.analyte, titrant: { kind: 'strong-acid', c: 0.1 } }, null).ok).toBe(false);
    expect(titrationView({ analyte: strong.analyte, titrant: { kind: 'weak-base', c: 0.1, K: 1.8e-5 } }, null).ok).toBe(false);
  });
});

describe('buffer', () => {
  const pair: BufferPair = { id: 't', labelTh: 'ทดสอบ', weak: { kind: 'weak-acid', K: 1.8e-5 }, cWeak: 0.1, cSalt: 0.1 };

  it('small additions barely move the buffer but move water a lot', () => {
    const p = ok(bufferPoint(pair, 0.01));
    const p0 = ok(bufferPoint(pair, 0));
    expect(p0.bufferPH - p.bufferPH).toBeLessThan(0.1);
    expect(p0.waterPH - p.waterPH).toBeGreaterThan(4);
    expect(p.broken).toBe(false);
  });

  it('breaks when the added acid uses up the base partner (or the added base the acid partner)', () => {
    expect(ok(bufferPoint(pair, 0.1)).broken).toBe(true);
    expect(ok(bufferPoint(pair, -0.1)).broken).toBe(true);
    expect(ok(bufferPoint(pair, -0.05)).broken).toBe(false);
  });

  it('a base buffer works the same way', () => {
    const nh: BufferPair = { id: 'b', labelTh: 'ทดสอบเบส', weak: { kind: 'weak-base', K: 1.8e-5 }, cWeak: 0.1, cSalt: 0.1 };
    const p0 = ok(bufferPoint(nh, 0));
    expect(p0.bufferPH).toBeGreaterThan(7);
    expect(Math.abs(ok(bufferPoint(nh, 0.01)).bufferPH - p0.bufferPH)).toBeLessThan(0.1);
  });

  it('formats', () => {
    expect(sci(1.8e-5)).toBe('1.80 × 10⁻⁵');
  });
});

describe('with the sourced data (D-024)', () => {
  it('six indicators from one table; every colour is named in words at every pH', async () => {
    const { INDICATORS, INDICATOR_SOURCE } = await import('@/lib/chemistry-engine/data/indicators');
    expect(INDICATORS).toHaveLength(6);
    expect(INDICATOR_SOURCE.accessed).toBe('2026-12-05');
    for (const ind of INDICATORS) {
      expect(ind.low, ind.id).toBeLessThan(ind.high);
      for (let p = 0; p <= 14; p += 0.25) expect(indicatorColor(ind, p).colorTh.length, `${ind.id} at ${p}`).toBeGreaterThan(0);
    }
  });

  it('CH3COOH 0.10 M with Ka from the table matches the exact quadratic by hand', async () => {
    const { WEAK_ELECTROLYTES } = await import('@/lib/chemistry-engine/data/acid-constants');
    const { solvePH } = await import('@/lib/chemistry-engine/acid-base');
    const acetic = WEAK_ELECTROLYTES.find((w) => w.id === 'acetic')!;
    const h = (-acetic.K + Math.sqrt(acetic.K ** 2 + 4 * acetic.K * 0.1)) / 2;
    const r = ok(solvePH([{ kind: 'weak-acid', c: 0.1, K: acetic.K }]));
    expect(r.pH).toBeCloseTo(-Math.log10(h), 4);
    expect(r.pH).toBeCloseTo(2.88, 2);
  });

  it('polyprotic acids are flagged so the simulator shows its first-step note', async () => {
    const { WEAK_ELECTROLYTES } = await import('@/lib/chemistry-engine/data/acid-constants');
    expect(WEAK_ELECTROLYTES.filter((w) => w.polyprotic).map((w) => w.id).sort()).toEqual(['carbonic', 'phosphoric']);
  });

  it('indicator choice agrees with Chemguide: phenolphthalein for weak acid–strong base, methyl orange for weak base–strong acid, either for strong–strong', async () => {
    const { INDICATORS } = await import('@/lib/chemistry-engine/data/indicators');
    const { WEAK_ELECTROLYTES } = await import('@/lib/chemistry-engine/data/acid-constants');
    const K = (id: string) => WEAK_ELECTROLYTES.find((w) => w.id === id)!.K;
    const pick = (analyte: Parameters<typeof titrationView>[0]['analyte'], titrant: Parameters<typeof titrationView>[0]['titrant']) =>
      suitableIndicators(ok(titrationView({ analyte, titrant }, null)), INDICATORS, analyte.kind.endsWith('acid')).map((i) => i.id);
    const weakAcid = pick({ kind: 'weak-acid', c: 0.1, K: K('acetic'), volumeCm3: 25 }, { kind: 'strong-base', c: 0.1 });
    expect(weakAcid).toContain('phenolphthalein');
    expect(weakAcid).not.toContain('methyl-orange');
    const weakBase = pick({ kind: 'weak-base', c: 0.1, K: K('ammonia'), volumeCm3: 25 }, { kind: 'strong-acid', c: 0.1 });
    expect(weakBase).toContain('methyl-orange');
    expect(weakBase).not.toContain('phenolphthalein');
    const strong = pick({ kind: 'strong-acid', c: 0.1, volumeCm3: 25 }, { kind: 'strong-base', c: 0.1 });
    expect(strong).toEqual(expect.arrayContaining(['methyl-orange', 'phenolphthalein']));
  });

  it('buffer pairs come from the table', async () => {
    const { BUFFER_PAIRS } = await import('@/lib/simulators/buffer-pairs');
    expect(BUFFER_PAIRS.map((p) => p.id)).toEqual(['acetate', 'ammonium']);
  });
});

describe('M.5 review: end point only where the colour really changes during the titration', () => {
  it('HCN with methyl orange and aniline with phenolphthalein have no end point (already past the middle at the start)', async () => {
    const { INDICATORS } = await import('@/lib/chemistry-engine/data/indicators');
    const { WEAK_ELECTROLYTES } = await import('@/lib/chemistry-engine/data/acid-constants');
    const K = (id: string) => WEAK_ELECTROLYTES.find((w) => w.id === id)!.K;
    const ind = (id: string) => INDICATORS.find((i) => i.id === id)!;
    const hcn = ok(titrationView({ analyte: { kind: 'weak-acid', c: 0.1, K: K('hydrocyanic'), volumeCm3: 25 }, titrant: { kind: 'strong-base', c: 0.1 } }, ind('methyl-orange')));
    expect(hcn.endPoint).toBeNull();
    expect(hcn.endPointError).toBeNull();
    const aniline = ok(titrationView({ analyte: { kind: 'weak-base', c: 0.1, K: K('aniline'), volumeCm3: 25 }, titrant: { kind: 'strong-acid', c: 0.1 } }, ind('phenolphthalein')));
    expect(aniline.endPoint).toBeNull();
    // A normal case still has an end point near equivalence.
    const acetic = ok(titrationView({ analyte: { kind: 'weak-acid', c: 0.1, K: K('acetic'), volumeCm3: 25 }, titrant: { kind: 'strong-base', c: 0.1 } }, ind('phenolphthalein')));
    expect(acetic.endPoint!).toBeGreaterThan(24.9);
  });
});
