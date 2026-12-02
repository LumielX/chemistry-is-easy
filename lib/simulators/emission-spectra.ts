/**
 * Pure helpers for the emission-spectra simulator (PLAN §7.1 #4). Wavelengths
 * are measured values from the NIST data in lib/chemistry-engine/data/spectra.ts;
 * nothing here computes a line (no Rydberg equation, DECISIONS D-007).
 */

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

/** The window the simulator draws. A display choice; the text names the range from its source. */
export const VISIBLE_NM: readonly [number, number] = [380, 750];

/**
 * Approximate screen colour for a wavelength, for drawing only: a piecewise
 * linear fit of the visible spectrum (after D. Bruton's widely used
 * approximation), dimmed towards both ends. Every line is also labelled with
 * its number in nm, so colour never carries the value alone.
 */
export function wavelengthToCss(nm: number): string {
  let r = 0;
  let g = 0;
  let b = 0;
  if (nm >= 380 && nm < 440) {
    r = (440 - nm) / 60;
    b = 1;
  } else if (nm >= 440 && nm < 490) {
    g = (nm - 440) / 50;
    b = 1;
  } else if (nm >= 490 && nm < 510) {
    g = 1;
    b = (510 - nm) / 20;
  } else if (nm >= 510 && nm < 580) {
    r = (nm - 510) / 70;
    g = 1;
  } else if (nm >= 580 && nm < 645) {
    r = 1;
    g = (645 - nm) / 65;
  } else if (nm >= 645 && nm <= 780) {
    r = 1;
  }
  const fade = nm < 380 || nm > 780 ? 0.3 : nm < 420 ? 0.3 + (0.7 * (nm - 380)) / 40 : nm > 700 ? 0.3 + (0.7 * (780 - nm)) / 80 : 1;
  const to255 = (c: number) => Math.round(255 * Math.min(1, Math.max(0, c * fade)) ** 0.8);
  return `rgb(${to255(r)}, ${to255(g)}, ${to255(b)})`;
}

export function visibleLines(lines: readonly SpectralLine[]): SpectralLine[] {
  return lines.filter((l) => l.wavelengthNm >= VISIBLE_NM[0] && l.wavelengthNm <= VISIBLE_NM[1]).sort((a, b) => a.wavelengthNm - b.wavelengthNm);
}

export function spectrumSummary(nameTh: string, lines: readonly SpectralLine[]): string {
  if (!lines.length) return `${nameTh} ไม่มีเส้นสเปกตรัมเด่นในช่วง ${VISIBLE_NM[0]}–${VISIBLE_NM[1]} nm ในข้อมูลที่ใช้`;
  const parts = lines.map((l) => `${l.wavelengthNm} nm${l.upper !== undefined && l.lower !== undefined ? ` (n = ${l.upper} → n = ${l.lower})` : ''}`);
  return `สเปกตรัมการเปล่งแสงของ${nameTh} ในช่วงที่ตามองเห็นมี ${lines.length} เส้น ได้แก่ ${parts.join(', ')}`;
}
