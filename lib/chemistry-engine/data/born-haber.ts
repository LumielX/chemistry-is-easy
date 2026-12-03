import type { DataSource } from './source';

/**
 * Born–Haber cycle of NaCl, every step from ONE page (docs/research/ch03.md T4;
 * DECISIONS D-015). Values in kJ/mol, written for the forward (formation) direction.
 * Lattice energy is positive (energy to separate the solid into gaseous ions),
 * so the crystal-forming step is −U.
 */
export const SOURCES: DataSource[] = [
  {
    title: '7.7.1: Lattice Energy (Born–Haber cycle for NaCl)',
    publisher: 'S. Contakes, Inorganic Chemistry, Chemistry LibreTexts (CC BY 4.0)',
    url: 'https://chem.libretexts.org/Bookshelves/Inorganic_Chemistry/Inorganic_Chemistry_(LibreTexts)/07%3A_The_Crystalline_Solid_State/7.07%3A_Thermodynamics_of_Ionic_Crystal_Formation/7.7.01%3A_Lattice_Energy',
    accessed: '2026-12-03',
    fields: ['NaCl Born–Haber steps'],
  },
];

export interface BornHaberStep {
  key: 'sublimation' | 'halfDissociation' | 'ionization' | 'electronAffinity' | 'formation';
  labelTh: string;
  /** mhchem process, forward direction. */
  process: string;
  value: number;
}

export const NACL_BORN_HABER: readonly BornHaberStep[] = [
  { key: 'sublimation', labelTh: 'การระเหิดของโซเดียม', process: 'Na(s) -> Na(g)', value: 108 },
  { key: 'halfDissociation', labelTh: 'การแตกพันธะของคลอรีนครึ่งโมล (244 ÷ 2)', process: '1/2Cl2(g) -> Cl(g)', value: 122 },
  { key: 'ionization', labelTh: 'พลังงานไอออไนเซชันลำดับที่ 1 ของโซเดียม', process: 'Na(g) -> Na+(g) + e-', value: 496 },
  { key: 'electronAffinity', labelTh: 'คลอรีนรับอิเล็กตรอน', process: 'Cl(g) + e- -> Cl-(g)', value: -349 },
  { key: 'formation', labelTh: 'การเกิด NaCl จากธาตุ (ΔHf)', process: 'Na(s) + 1/2Cl2(g) -> NaCl(s)', value: -411 },
];

/** Lattice energy U from the other steps: U = (sublimation + ½D + IE + EA) − ΔHf. */
export function bornHaberLatticeEnergy(s: Record<BornHaberStep['key'], number>): number {
  return s.sublimation + s.halfDissociation + s.ionization + s.electronAffinity - s.formation;
}
