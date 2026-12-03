import type { DataSource } from './source';

/**
 * Solutes used by the chapter 5 simulators. Molar masses come from the formula
 * (IUPAC atomic weights); the only sourced fact here is whether the solute
 * breaks into ions in water: CK-12 §16.12 (glucose 1 particle, NaCl 2),
 * §16.15 (CaCl₂ 3 ions), §16.13 (ethylene glycol as antifreeze, a molecular
 * solute). docs/research/ch05.md T4, T7; DECISIONS D-017.
 */
export const SOURCES: DataSource[] = [
  {
    title: '16.12: The Lowering of Vapor Pressure',
    publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts',
    url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/16%3A_Solutions/16.12%3A_The_Lowering_of_Vapor_Pressure',
    accessed: '2026-12-03',
    fields: ['glucose', 'nacl'],
  },
  {
    title: '16.15: Electrolytes and Colligative Properties',
    publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts',
    url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/16%3A_Solutions/16.15%3A_Electrolytes_and_Colligative_Properties',
    accessed: '2026-12-03',
    fields: ['cacl2'],
  },
  {
    title: '16.13: Freezing Point Depression',
    publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts',
    url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/16%3A_Solutions/16.13%3A_Freezing_Point_Depression',
    accessed: '2026-12-03',
    fields: ['ethylene-glycol'],
  },
];

export interface Solute {
  id: string;
  nameTh: string;
  /** Plain formula for the parser. */
  formula: string;
  /** True when it breaks into ions in water: more particles, a larger effect than the simple formulas give. */
  electrolyte: boolean;
  /** Ions per formula unit, for the qualitative "เสริม" note only. */
  ions?: number;
}

export const SOLUTES: readonly Solute[] = [
  { id: 'glucose', nameTh: 'กลูโคส', formula: 'C6H12O6', electrolyte: false },
  { id: 'ethylene-glycol', nameTh: 'เอทิลีนไกลคอล', formula: 'C2H6O2', electrolyte: false },
  { id: 'nacl', nameTh: 'โซเดียมคลอไรด์', formula: 'NaCl', electrolyte: true, ions: 2 },
  { id: 'cacl2', nameTh: 'แคลเซียมคลอไรด์', formula: 'CaCl2', electrolyte: true, ions: 3 },
];

export function solute(id: string): Solute {
  const s = SOLUTES.find((x) => x.id === id);
  if (!s) throw new Error(`unknown solute ${id}`);
  return s;
}
