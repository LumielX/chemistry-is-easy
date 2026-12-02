import type { DataSource } from './source';

/**
 * Half-lives from one source: LNHB/DDEP "LARA" nuclide files (CEA/LNE-LNHB),
 * docs/research/ch02.md T7; DECISIONS D-014. Units as the files give them:
 * a = years, d = days, h = hours.
 */
export const SOURCES: DataSource[] = [
  { title: 'C-14 (LARA nuclide file)', publisher: 'CEA/LNE-LNHB, Decay Data Evaluation Project (DDEP)', url: 'http://www.lnhb.fr/nuclides/C-14.lara.txt', accessed: '2026-12-02', fields: ['C-14'] },
  { title: 'Co-60 (LARA nuclide file)', publisher: 'CEA/LNE-LNHB, Decay Data Evaluation Project (DDEP)', url: 'http://www.lnhb.fr/nuclides/Co-60.lara.txt', accessed: '2026-12-02', fields: ['Co-60'] },
  { title: 'Tc-99m (LARA nuclide file)', publisher: 'CEA/LNE-LNHB, Decay Data Evaluation Project (DDEP)', url: 'http://www.lnhb.fr/nuclides/Tc-99m.lara.txt', accessed: '2026-12-02', fields: ['Tc-99m'] },
  { title: 'I-131 (LARA nuclide file)', publisher: 'CEA/LNE-LNHB, Decay Data Evaluation Project (DDEP)', url: 'http://www.lnhb.fr/nuclides/I-131.lara.txt', accessed: '2026-12-02', fields: ['I-131'] },
  { title: 'Cs-137 (LARA nuclide file)', publisher: 'CEA/LNE-LNHB, Decay Data Evaluation Project (DDEP)', url: 'http://www.lnhb.fr/nuclides/Cs-137.lara.txt', accessed: '2026-12-02', fields: ['Cs-137'] },
  { title: 'U-238 (LARA nuclide file)', publisher: 'CEA/LNE-LNHB, Decay Data Evaluation Project (DDEP)', url: 'http://www.lnhb.fr/nuclides/U-238.lara.txt', accessed: '2026-12-02', fields: ['U-238'] },
];

export type HalfLifeUnit = 'a' | 'd' | 'h';
export const HALF_LIFE_UNIT_TH: Record<HalfLifeUnit, string> = { a: 'ปี', d: 'วัน', h: 'ชั่วโมง' };

export interface Isotope {
  id: string;
  symbol: string;
  massNumber: number;
  halfLife: number;
  uncertainty: number;
  unit: HalfLifeUnit;
  /** Main decay mode (100% unless noted). IT = isomeric transition (gamma emission). */
  mode: 'alpha' | 'beta-' | 'IT';
  daughter: string;
}

export const ISOTOPES: readonly Isotope[] = [
  { id: 'C-14', symbol: 'C', massNumber: 14, halfLife: 5.7e3, uncertainty: 0.03e3, unit: 'a', mode: 'beta-', daughter: 'N-14' },
  { id: 'Co-60', symbol: 'Co', massNumber: 60, halfLife: 5.2711, uncertainty: 0.0008, unit: 'a', mode: 'beta-', daughter: 'Ni-60' },
  // Tc-99m: isomeric transition (100%) to Tc-99; the file also lists a 0.004% beta- branch to Ru-99.
  { id: 'Tc-99m', symbol: 'Tc', massNumber: 99, halfLife: 6.0067, uncertainty: 0.001, unit: 'h', mode: 'IT', daughter: 'Tc-99' },
  { id: 'I-131', symbol: 'I', massNumber: 131, halfLife: 8.0233, uncertainty: 0.0019, unit: 'd', mode: 'beta-', daughter: 'Xe-131' },
  { id: 'Cs-137', symbol: 'Cs', massNumber: 137, halfLife: 30.018, uncertainty: 0.022, unit: 'a', mode: 'beta-', daughter: 'Ba-137' },
  { id: 'U-238', symbol: 'U', massNumber: 238, halfLife: 4.468e9, uncertainty: 0.005e9, unit: 'a', mode: 'alpha', daughter: 'Th-234' },
];

export function isotope(id: string): Isotope {
  const i = ISOTOPES.find((x) => x.id === id);
  if (!i) throw new Error(`unknown isotope ${id}`);
  return i;
}
