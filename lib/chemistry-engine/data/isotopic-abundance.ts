import type { IsotopeShare } from '../mole';
import type { DataSource } from './source';

/**
 * Isotopic composition (mole fraction) and relative atomic mass of each stable
 * isotope, from ONE source: NIST PML "Atomic Weights and Isotopic Compositions"
 * (docs/research/ch04.md T3; DECISIONS D-016). Uncertainties are left out.
 * ¹⁴C is left out because NIST gives no abundance for it.
 */
const nist = (symbol: string): DataSource => ({
  title: `Atomic Weights and Isotopic Compositions: ${symbol}`,
  publisher: 'NIST Physical Measurement Laboratory (Coursey, Schwab, Tsai, Dragoset)',
  url: `https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ele=${symbol}`,
  accessed: '2026-12-03',
  fields: [symbol],
});

export const SOURCES: DataSource[] = ['B', 'C', 'Ne', 'Mg', 'Cl', 'Cu'].map(nist);

export interface IsotopeComposition {
  massNumber: number;
  /** Relative atomic mass (u). */
  mass: number;
  /** Mole fraction in natural samples. */
  fraction: number;
}

export const ISOTOPIC_COMPOSITION: Readonly<Record<string, readonly IsotopeComposition[]>> = {
  B: [
    { massNumber: 10, mass: 10.01293695, fraction: 0.199 },
    { massNumber: 11, mass: 11.00930536, fraction: 0.801 },
  ],
  C: [
    { massNumber: 12, mass: 12, fraction: 0.9893 },
    { massNumber: 13, mass: 13.00335483507, fraction: 0.0107 },
  ],
  Ne: [
    { massNumber: 20, mass: 19.9924401762, fraction: 0.9048 },
    { massNumber: 21, mass: 20.993846685, fraction: 0.0027 },
    { massNumber: 22, mass: 21.991385114, fraction: 0.0925 },
  ],
  Mg: [
    { massNumber: 24, mass: 23.985041697, fraction: 0.7899 },
    { massNumber: 25, mass: 24.985836976, fraction: 0.1 },
    { massNumber: 26, mass: 25.982592968, fraction: 0.1101 },
  ],
  Cl: [
    { massNumber: 35, mass: 34.968852682, fraction: 0.7576 },
    { massNumber: 37, mass: 36.965902602, fraction: 0.2424 },
  ],
  Cu: [
    { massNumber: 63, mass: 62.92959772, fraction: 0.6915 },
    { massNumber: 65, mass: 64.9277897, fraction: 0.3085 },
  ],
};

/** The element's isotopes as {mass, abundancePercent} for averageAtomicMass. */
export function isotopeShares(symbol: string): IsotopeShare[] {
  const list = ISOTOPIC_COMPOSITION[symbol];
  if (!list) throw new Error(`no isotopic composition for ${symbol}`);
  return list.map((i) => ({ mass: i.mass, abundancePercent: i.fraction * 100 }));
}
