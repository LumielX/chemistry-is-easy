import type { DataSource } from './source';

/**
 * Normal freezing and boiling points and the molal constants Kf and Kb, from ONE
 * table: CK-12 §16.13 "Molal Freezing-Point and Boiling-Point Constants"
 * (docs/research/ch05.md T5; DECISIONS D-017). CK-12 prints Kf with a minus
 * sign; the site writes it as a positive number and defines
 * ΔTf = freezing point of the solvent − freezing point of the solution.
 */
export const SOURCES: DataSource[] = [
  {
    title: '16.13: Freezing Point Depression (Molal Freezing-Point and Boiling-Point Constants)',
    publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts',
    url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/16%3A_Solutions/16.13%3A_Freezing_Point_Depression',
    accessed: '2026-12-03',
    fields: ['freezingPoint', 'kf', 'boilingPoint', 'kb'],
  },
];

export interface Solvent {
  id: string;
  nameTh: string;
  nameEn: string;
  /** Normal freezing point (°C). */
  freezingPoint: number;
  /** Molal freezing-point depression constant (°C·kg/mol), positive. */
  kf: number;
  /** Normal boiling point (°C). */
  boilingPoint: number;
  /** Molal boiling-point elevation constant (°C·kg/mol). */
  kb: number;
  /** The four values as CK-12 prints them (trailing zeros kept for significant figures), Kf without its minus sign. */
  printed: { freezingPoint: string; kf: string; boilingPoint: string; kb: string };
}

export const SOLVENTS: readonly Solvent[] = [
  { id: 'water', nameTh: 'น้ำ', nameEn: 'water', freezingPoint: 0, kf: 1.86, boilingPoint: 100, kb: 0.512, printed: { freezingPoint: '0.00', kf: '1.86', boilingPoint: '100.00', kb: '0.512' } },
  { id: 'acetic-acid', nameTh: 'กรดแอซีติก', nameEn: 'acetic acid', freezingPoint: 16.6, kf: 3.9, boilingPoint: 117.9, kb: 3.07, printed: { freezingPoint: '16.6', kf: '3.90', boilingPoint: '117.9', kb: '3.07' } },
  { id: 'camphor', nameTh: 'การบูร', nameEn: 'camphor', freezingPoint: 178.8, kf: 39.7, boilingPoint: 207.4, kb: 5.61, printed: { freezingPoint: '178.8', kf: '39.7', boilingPoint: '207.4', kb: '5.61' } },
  { id: 'naphthalene', nameTh: 'แนฟทาลีน', nameEn: 'naphthalene', freezingPoint: 80.2, kf: 6.94, boilingPoint: 217.7, kb: 5.8, printed: { freezingPoint: '80.2', kf: '6.94', boilingPoint: '217.7', kb: '5.80' } },
  { id: 'phenol', nameTh: 'ฟีนอล', nameEn: 'phenol', freezingPoint: 40.9, kf: 7.4, boilingPoint: 181.8, kb: 3.6, printed: { freezingPoint: '40.9', kf: '7.40', boilingPoint: '181.8', kb: '3.60' } },
];

export const SOLVENT_BY_ID: ReadonlyMap<string, Solvent> = new Map(SOLVENTS.map((s) => [s.id, s]));

export function solvent(id: string): Solvent {
  const s = SOLVENT_BY_ID.get(id);
  if (!s) throw new Error(`unknown solvent ${id}`);
  return s;
}
