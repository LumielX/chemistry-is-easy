import type { DataSource } from './source';

/**
 * Covalent radii, single bonds (Cordero et al. 2008), in pm. One source for the
 * table: LibreTexts Reference Table A3, Cordero column (docs/research/ch02.md T4;
 * DECISIONS D-014). A3 prints no unit; Wikipedia's copy of the same Cordero data
 * gives pm. Only the elements the research table recorded are here.
 */
export const SOURCES: DataSource[] = [
  {
    title: 'A3: Covalent Radii (Cordero et al., "Covalent radii revisited", Dalton Trans. 2008)',
    publisher: 'LibreTexts Chemistry, Reference Tables (CC BY-NC-SA 4.0)',
    url: 'https://chem.libretexts.org/Ancillary_Materials/Reference/Reference_Tables/Atomic_and_Molecular_Properties/A3%3A_Covalent_Radii',
    accessed: '2026-12-02',
    fields: ['atomicRadius'],
  },
  {
    title: 'Covalent radius (unit pm for the Cordero 2008 values)',
    publisher: 'Wikipedia (CC BY-SA 4.0)',
    url: 'https://en.wikipedia.org/wiki/Covalent_radius',
    accessed: '2026-12-02',
    fields: ['atomicRadius unit'],
  },
];

/** Z → radius in pm. */
const COVALENT_RADII_PM: Readonly<Record<number, number>> = {
  1: 31, 2: 28, 3: 128, 4: 96, 5: 84, 6: 76, 7: 71, 8: 66, 9: 57, 10: 58,
  11: 166, 12: 141, 13: 121, 14: 111, 15: 107, 16: 105, 17: 102, 18: 106,
  19: 203, 20: 176, 21: 170, 22: 160, 23: 153, 24: 139,
  28: 124, 29: 132, 30: 122, 31: 122, 32: 120, 33: 119, 34: 120, 35: 120, 36: 116,
  37: 220, 38: 195, 53: 139, 55: 244, 56: 215,
};

/** Elements deliberately left out, with the reason shown to the learner (D-014). */
export const RADIUS_NOT_SHOWN: Readonly<Record<number, string>> = {
  25: 'ตาราง Cordero (2008) ที่ Wikipedia แสดงแยกค่าตามสถานะสปินของอิเล็กตรอน จึงไม่แสดงค่าเดียว',
  26: 'ตาราง Cordero (2008) ที่ Wikipedia แสดงแยกค่าตามสถานะสปินของอิเล็กตรอน จึงไม่แสดงค่าเดียว',
  27: 'ตาราง Cordero (2008) ที่ Wikipedia แสดงแยกค่าตามสถานะสปินของอิเล็กตรอน จึงไม่แสดงค่าเดียว',
};

export function atomicRadiusPm(z: number): number | null {
  return COVALENT_RADII_PM[z] ?? null;
}
