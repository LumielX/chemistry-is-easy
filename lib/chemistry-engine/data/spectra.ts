import type { DataSource } from './source';

export interface SpectralLine {
  /** Element symbol. */
  element: string;
  /** Spectrum of the neutral atom (I) or the singly charged ion (II). */
  spectrum: 'I' | 'II';
  wavelengthNm: number;
  /** Which medium the source gives the wavelength in. */
  medium: 'air' | 'vacuum';
  /** Relative intensity as the source lists it (only comparable within one element). */
  intensity: number;
  /** Hydrogen only: the principal quantum numbers of the transition. */
  upper?: number;
  lower?: number;
}

/**
 * Visible emission lines of neutral atoms (spectrum I), air wavelengths in nm
 * (docs/research/ch02.md T6). Selection, applied by hand from the research tables:
 *  - hydrogen: the seven Balmer lines in 380–750 nm from NIST ASD (blended
 *    "observed" line), the only source with the n levels;
 *  - other gases: NIST Handbook strong lines of the neutral atom in 380–750 nm,
 *    at or above a per-element intensity cut (He ≥ 100, Ne ≥ 200, Na and Hg all
 *    strong lines listed); fine-structure components closer than 0.1 nm are
 *    shown as one line with the strongest component's wavelength.
 * Intensities are relative within one element only; never compare across elements.
 * Handbook values are given in Å by the source; here they are divided by 10.
 */
export const SOURCES: DataSource[] = [
  {
    title: 'NIST Atomic Spectra Database, lines of H I, 380–750 nm (ver. 5.12)',
    publisher: 'A. Kramida, Yu. Ralchenko, J. Reader and NIST ASD Team, NIST (2024)',
    url: 'https://physics.nist.gov/cgi-bin/ASD/lines1.pl?spectra=H+I&limits_type=0&low_w=380&upp_w=750&unit=1&submit=Retrieve+Data&de=0&format=0&line_out=0&en_unit=0&output=0&bibrefs=1&page_size=15&show_obs_wl=1&show_calc_wl=1&unc_out=1&order_out=0&max_low_enrg=&show_av=2&max_upp_enrg=&tsb_value=0&min_str=&A_out=0&intens_out=on&max_str=&allowed_out=1&forbid_out=1&min_accur=&min_intens=&conf_out=on&term_out=on&enrg_out=on&J_out=on',
    accessed: '2026-12-02',
    fields: ['H'],
  },
  ...(['helium', 'neon', 'sodium', 'mercury'] as const).map((name) => ({
    title: `Handbook of Basic Atomic Spectroscopic Data: strong lines of ${name} (NIST SRD 108)`,
    publisher: 'J. E. Sansonetti and W. C. Martin, NIST',
    url: `https://physics.nist.gov/PhysRefData/Handbook/Tables/${name}table2.htm`,
    accessed: '2026-12-02',
    fields: [name],
  })),
];

const line = (element: string, wavelengthNm: number, intensity: number, levels?: [number, number]): SpectralLine => ({
  element,
  spectrum: 'I',
  wavelengthNm,
  medium: 'air',
  intensity,
  ...(levels ? { upper: levels[0], lower: levels[1] } : {}),
});

export const SPECTRA: Readonly<Record<string, readonly SpectralLine[]>> = {
  H: [
    line('H', 383.5397, 30000, [9, 2]),
    line('H', 388.9064, 70000, [8, 2]),
    line('H', 397.0075, 30000, [7, 2]),
    line('H', 410.1734, 70000, [6, 2]),
    line('H', 434.0472, 90000, [5, 2]),
    line('H', 486.135, 180000, [4, 2]),
    line('H', 656.279, 500000, [3, 2]),
  ],
  He: [line('He', 388.86489, 300), line('He', 447.1479, 200), line('He', 501.5678, 100), line('He', 587.56148, 500), line('He', 667.81517, 200), line('He', 706.51771, 100)],
  Ne: [
    line('Ne', 540.05618, 200),
    line('Ne', 585.24879, 200),
    line('Ne', 640.2248, 200),
    line('Ne', 692.94673, 1000),
    line('Ne', 702.40504, 300),
    line('Ne', 703.24131, 800),
    line('Ne', 717.39381, 800),
    line('Ne', 724.51666, 800),
    line('Ne', 748.88712, 300),
  ],
  Na: [line('Na', 588.995, 1000), line('Na', 589.5924, 500)],
  Hg: [
    line('Hg', 404.6563, 400),
    line('Hg', 433.9223, 60),
    line('Hg', 434.7494, 100),
    line('Hg', 435.8328, 1000),
    line('Hg', 546.0735, 500),
    line('Hg', 576.9598, 50),
    line('Hg', 579.0663, 60),
    line('Hg', 708.19, 25),
  ],
};

export function spectrumOf(symbol: string): readonly SpectralLine[] {
  const s = SPECTRA[symbol];
  if (!s) throw new Error(`no spectrum for ${symbol}`);
  return s;
}
