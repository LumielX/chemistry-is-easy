import { describe, expect, it } from 'vitest';
import { VISIBLE_NM, spectrumSummary, visibleLines, wavelengthToCss, type SpectralLine } from '@/lib/simulators/emission-spectra';

const line = (wavelengthNm: number, extra: Partial<SpectralLine> = {}): SpectralLine => ({
  element: 'H',
  spectrum: 'I',
  wavelengthNm,
  medium: 'air',
  intensity: 100,
  ...extra,
});

describe('wavelengthToCss (approximate colour for drawing only)', () => {
  it('gives a red-dominant colour near 650 nm, blue near 450 nm and green near 530 nm', () => {
    const rgb = (css: string) => css.match(/\d+/g)!.slice(0, 3).map(Number);
    const [r1, g1, b1] = rgb(wavelengthToCss(650));
    expect(r1).toBeGreaterThan(g1!);
    expect(r1).toBeGreaterThan(b1!);
    const [r2, , b2] = rgb(wavelengthToCss(450));
    expect(b2).toBeGreaterThan(r2!);
    const [r3, g3, b3] = rgb(wavelengthToCss(530));
    expect(g3).toBeGreaterThan(r3!);
    expect(g3).toBeGreaterThan(b3!);
  });

  it('returns a valid rgb() string at the edges and outside the visible range', () => {
    for (const nm of [VISIBLE_NM[0], VISIBLE_NM[1], 200, 900]) expect(wavelengthToCss(nm)).toMatch(/^rgb\(\d+, \d+, \d+\)$/);
  });
});

describe('visibleLines', () => {
  it('keeps only lines inside the visible window, sorted by wavelength', () => {
    const out = visibleLines([line(656.3), line(121.6), line(434.0), line(486.1), line(1875)]);
    expect(out.map((l) => l.wavelengthNm)).toEqual([434.0, 486.1, 656.3]);
  });
});

describe('spectrumSummary', () => {
  it('lists every visible line with its wavelength and, for hydrogen, the energy levels', () => {
    const s = spectrumSummary('ไฮโดรเจน', [line(656.3, { upper: 3, lower: 2 }), line(486.1, { upper: 4, lower: 2 })]);
    expect(s).toContain('ไฮโดรเจน');
    expect(s).toContain('2 เส้น');
    expect(s).toContain('486.1 nm');
    expect(s).toContain('n = 4 → n = 2');
  });

  it('says so when a gas has no line in the window', () => {
    expect(spectrumSummary('สารตัวอย่าง', [])).toMatch(/ไม่มีเส้น/);
  });
});
