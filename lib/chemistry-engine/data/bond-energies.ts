import type { DataSource } from './source';

/**
 * Average bond enthalpies (kJ/mol) and average bond lengths (pm) from ONE table
 * (docs/research/ch03.md T5 table C; DECISIONS D-015). Bonds are written "A-B",
 * "A=B" (double) or "A#B" (triple); "O=C=O" is the C=O bond as it is in CO₂.
 * Values are averages over many molecules, so ΔH from them is an estimate.
 */
export const SOURCES: DataSource[] = [
  {
    title: '6.8: Bond Enthalpy and Length (Average Bond Enthalpy; Average Bond Length)',
    publisher: 'J. Moore, J. Zhou & E. Garand, Interactive Chemistry (Univ. of Wisconsin), Chemistry LibreTexts (CC BY-NC-SA 4.0)',
    url: 'https://chem.libretexts.org/Under_Construction/Wisconsin_Chemistry_(Moore_Zhou_and_Garand)/06%3A_Appendix/6.08%3A_Bond_Enthalpy_and_Length',
    accessed: '2026-12-03',
    fields: ['energy', 'length'],
  },
];

export const BOND_TABLE: Readonly<Record<string, { energy: number; length: number }>> = {
  'H-H': { energy: 436, length: 74 },
  'C-H': { energy: 416, length: 110 },
  'C-C': { energy: 346, length: 154 },
  'C=C': { energy: 598, length: 134 },
  'C#C': { energy: 813, length: 121 },
  'C-O': { energy: 358, length: 143 },
  'C=O': { energy: 695, length: 121 },
  'O=C=O': { energy: 803, length: 116 },
  'O-H': { energy: 467, length: 94 },
  'O=O': { energy: 498, length: 121 },
  'N#N': { energy: 946, length: 110 },
  'N-H': { energy: 391, length: 98 },
  'H-Cl': { energy: 431, length: 127 },
  'Cl-Cl': { energy: 242, length: 200 },
  'H-F': { energy: 566, length: 92 },
  'F-F': { energy: 158, length: 128 },
  'Br-Br': { energy: 193, length: 228 },
  'I-I': { energy: 151, length: 266 },
  'H-Br': { energy: 366, length: 142 },
  'H-I': { energy: 299, length: 161 },
  'C-Cl': { energy: 327, length: 176 },
  'N=O': { energy: 607, length: 115 },
  'S-H': { energy: 347, length: 132 },
  'C-N': { energy: 285, length: 147 },
  'C=N': { energy: 616, length: 127 },
  'C#N': { energy: 866, length: 115 },
  'N-N': { energy: 160, length: 140 },
  'N=N': { energy: 418, length: 120 },
  'O-O': { energy: 146, length: 148 },
  'C#O': { energy: 1073, length: 113 },
};

function entry(bond: string) {
  if (BOND_TABLE[bond]) return BOND_TABLE[bond];
  const m = /^([A-Z][a-z]?)([-=#])([A-Z][a-z]?)$/.exec(bond);
  return m ? BOND_TABLE[`${m[3]}${m[2]}${m[1]}`] : undefined;
}

export const bondEnergy = (bond: string): number | undefined => entry(bond)?.energy;
export const bondLength = (bond: string): number | undefined => entry(bond)?.length;

/** Energies only, in the shape `enthalpyFromBonds` takes. */
export const BOND_ENERGIES: Readonly<Record<string, number>> = Object.fromEntries(Object.entries(BOND_TABLE).map(([k, v]) => [k, v.energy]));
