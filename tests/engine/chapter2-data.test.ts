import { describe, expect, it } from 'vitest';
import { ELEMENT_BY_SYMBOL } from '@/lib/chemistry-engine/data/elements';
import { RADIUS_NOT_SHOWN, SOURCES as RADII_SOURCES, atomicRadiusPm } from '@/lib/chemistry-engine/data/radii';
import { SOURCES as IONIC_SOURCES, ionicRadius } from '@/lib/chemistry-engine/data/ionic-radii';
import { ISOTOPES, SOURCES as ISOTOPE_SOURCES, isotope } from '@/lib/chemistry-engine/data/isotopes';
import { SOURCES as SPECTRA_SOURCES, SPECTRA, spectrumOf } from '@/lib/chemistry-engine/data/spectra';
import { TREND_INFO, trendScale } from '@/lib/chemistry-engine/periodic';

describe('covalent radii (docs/research/ch02.md T4, LibreTexts A3, Cordero 2008; D-014)', () => {
  it('has the values recorded in the research table, in pm', () => {
    const expected: Record<string, number> = { H: 31, Li: 128, Na: 166, K: 203, Rb: 220, Cs: 244, Be: 96, Mg: 141, Ca: 176, Sr: 195, Ba: 215, F: 57, Cl: 102, Br: 120, I: 139, C: 76, N: 71, O: 66, Al: 121, Si: 111, P: 107, S: 105, Cr: 139, Cu: 132, Zn: 122, Kr: 116 };
    for (const [sym, r] of Object.entries(expected)) expect(atomicRadiusPm(ELEMENT_BY_SYMBOL.get(sym)!.z), sym).toBe(r);
    expect(ELEMENT_BY_SYMBOL.get('Na')!.atomicRadius).toBe(166);
  });

  it('leaves Mn, Fe, Co out with the reason, and has no value beyond the table', () => {
    for (const z of [25, 26, 27]) expect(atomicRadiusPm(z)).toBeNull();
    expect(RADIUS_NOT_SHOWN[26]).toMatch(/สปิน/);
    expect(atomicRadiusPm(39)).toBeNull(); // Y: not in the research table
  });

  it('keeps noble gases out of the radius trend, saying why rather than "no data"', () => {
    expect(TREND_INFO.atomicRadius.unit).toBe('pm');
    expect(TREND_INFO.atomicRadius.excludeGroups).toEqual([18]);
    const scale = trendScale('atomicRadius');
    expect(scale.value(ELEMENT_BY_SYMBOL.get('Ar')!)).toBeNull();
    expect(scale.max).toBe(244);
    expect(scale.min).toBe(31);
  });
});

describe('ionic radii (T5, Shannon 1976 effective, CN 6; D-014)', () => {
  it('gives the effective radius and coordination number', () => {
    expect(ionicRadius('Na', 1)).toEqual({ pm: 102, cn: 6 });
    expect(ionicRadius('O', -2)).toEqual({ pm: 140, cn: 6 });
    expect(ionicRadius('Al', 3)).toEqual({ pm: 53.5, cn: 6 });
    expect(ionicRadius('I', -1)).toEqual({ pm: 220, cn: 6 });
    expect(ionicRadius('N', -3)).toEqual({ pm: 146, cn: 4 });
  });
  it('returns null for ions not in the table', () => {
    expect(ionicRadius('Fe', 3)).toBeNull();
    expect(ionicRadius('Na', 2)).toBeNull();
  });
});

describe('half-lives (T7, LNHB/DDEP only; D-014)', () => {
  it('has the six nuclides with value, unit and decay mode', () => {
    expect(ISOTOPES.map((i) => i.id)).toEqual(['C-14', 'Co-60', 'Tc-99m', 'I-131', 'Cs-137', 'U-238']);
    expect(isotope('C-14')).toMatchObject({ halfLife: 5.7e3, uncertainty: 0.03e3, unit: 'a', mode: 'beta-', daughter: 'N-14' });
    expect(isotope('I-131')).toMatchObject({ halfLife: 8.0233, unit: 'd', mode: 'beta-', daughter: 'Xe-131' });
    expect(isotope('Tc-99m')).toMatchObject({ halfLife: 6.0067, unit: 'h', mode: 'IT' });
    expect(isotope('U-238')).toMatchObject({ halfLife: 4.468e9, unit: 'a', mode: 'alpha', daughter: 'Th-234' });
    expect(isotope('Co-60').halfLife).toBe(5.2711);
    expect(isotope('Cs-137').halfLife).toBe(30.018);
  });
});

describe('visible emission lines (T6, NIST; neutral atoms only)', () => {
  it('hydrogen: the seven Balmer lines from NIST ASD with their levels', () => {
    const h = spectrumOf('H');
    expect(h.map((l) => l.wavelengthNm)).toEqual([383.5397, 388.9064, 397.0075, 410.1734, 434.0472, 486.135, 656.279]);
    expect(h.find((l) => l.wavelengthNm === 656.279)).toMatchObject({ upper: 3, lower: 2 });
    expect(h.every((l) => l.lower === 2)).toBe(true);
  });

  it('sodium: the Na I doublet', () => {
    expect(spectrumOf('Na').map((l) => l.wavelengthNm)).toEqual([588.995, 589.5924]);
  });

  it('other gases: Handbook strong lines of the neutral atom, fine-structure components merged', () => {
    expect(spectrumOf('He').map((l) => l.wavelengthNm)).toEqual([388.86489, 447.1479, 501.5678, 587.56148, 667.81517, 706.51771]);
    expect(spectrumOf('Ne').map((l) => l.wavelengthNm)).toEqual([540.05618, 585.24879, 640.2248, 692.94673, 702.40504, 703.24131, 717.39381, 724.51666, 748.88712]);
    expect(spectrumOf('Hg').map((l) => l.wavelengthNm)).toEqual([404.6563, 433.9223, 434.7494, 435.8328, 546.0735, 576.9598, 579.0663, 708.19]);
  });

  it('every line is a neutral-atom line in air inside 380–750 nm', () => {
    for (const lines of Object.values(SPECTRA)) {
      for (const l of lines) {
        expect(l.spectrum).toBe('I');
        expect(l.medium).toBe('air');
        expect(l.wavelengthNm).toBeGreaterThanOrEqual(380);
        expect(l.wavelengthNm).toBeLessThanOrEqual(750);
      }
    }
  });
});

describe('sources', () => {
  it.each([
    ['radii', RADII_SOURCES],
    ['ionic radii', IONIC_SOURCES],
    ['isotopes', ISOTOPE_SOURCES],
    ['spectra', SPECTRA_SOURCES],
  ] as const)('%s exports dated https/http sources', (_n, sources) => {
    expect(sources.length).toBeGreaterThan(0);
    for (const s of sources) {
      expect(s.accessed).toBe('2026-12-02');
      expect(s.url).toMatch(/^https?:\/\//);
    }
  });
});
