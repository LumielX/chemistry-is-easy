import type { DataSource } from './source';

/**
 * Effective ionic radii (Shannon 1976) in pm, coordination number 6 unless
 * noted (docs/research/ch02.md T5; DECISIONS D-014). One source: Wikipedia's
 * reproduction of Shannon's table; the original paper could not be opened.
 */
export const SOURCES: DataSource[] = [
  {
    title: 'Ionic radius (effective ionic radii after R. D. Shannon, Acta Cryst. A32, 1976)',
    publisher: 'Wikipedia (CC BY-SA 4.0)',
    url: 'https://en.wikipedia.org/wiki/Ionic_radius',
    accessed: '2026-12-02',
    fields: ['ionicRadius'],
  },
];

interface IonRadius {
  symbol: string;
  charge: number;
  pm: number;
  cn: number;
}

export const IONIC_RADII: readonly IonRadius[] = [
  { symbol: 'Li', charge: 1, pm: 76, cn: 6 },
  { symbol: 'Na', charge: 1, pm: 102, cn: 6 },
  { symbol: 'K', charge: 1, pm: 138, cn: 6 },
  { symbol: 'Rb', charge: 1, pm: 152, cn: 6 },
  { symbol: 'Cs', charge: 1, pm: 167, cn: 6 },
  { symbol: 'Be', charge: 2, pm: 45, cn: 6 },
  { symbol: 'Mg', charge: 2, pm: 72, cn: 6 },
  { symbol: 'Ca', charge: 2, pm: 100, cn: 6 },
  { symbol: 'Sr', charge: 2, pm: 118, cn: 6 },
  { symbol: 'Ba', charge: 2, pm: 135, cn: 6 },
  { symbol: 'Al', charge: 3, pm: 53.5, cn: 6 },
  // The table lists N³⁻ only at coordination number 4.
  { symbol: 'N', charge: -3, pm: 146, cn: 4 },
  { symbol: 'O', charge: -2, pm: 140, cn: 6 },
  { symbol: 'S', charge: -2, pm: 184, cn: 6 },
  { symbol: 'F', charge: -1, pm: 133, cn: 6 },
  { symbol: 'Cl', charge: -1, pm: 181, cn: 6 },
  { symbol: 'Br', charge: -1, pm: 196, cn: 6 },
  { symbol: 'I', charge: -1, pm: 220, cn: 6 },
];

export function ionicRadius(symbol: string, charge: number): { pm: number; cn: number } | null {
  const r = IONIC_RADII.find((x) => x.symbol === symbol && x.charge === charge);
  return r ? { pm: r.pm, cn: r.cn } : null;
}
