import type { DataSource } from './source';

/**
 * Substances that are gases at 0 °C and 1 atm, the only ones the site lets use
 * 22.4 dm³/mol (docs/research/ch04.md T10; DECISIONS D-016).
 * Compounds: normal boiling (CO₂: sublimation) point from the HSDB entry on each
 * PubChem record; "gas" because it lies below 0 °C. NO₂ (bp 21.15 °C) is left out.
 * Elements: diatomic H₂, N₂, O₂, F₂, Cl₂ and monatomic noble gases (Wikipedia).
 */
const pubchem = (cid: number, formula: string): DataSource => ({
  title: `PubChem compound ${cid} (${formula}), Boiling Point, HSDB entry`,
  publisher: 'NCBI PubChem (Hazardous Substances Data Bank)',
  url: `https://pubchem.ncbi.nlm.nih.gov/rest/pug_view/data/compound/${cid}/JSON?heading=Boiling+Point`,
  accessed: '2026-12-03',
  fields: [formula],
});

export interface GasAtSTP {
  /** As the formula parser normalizes it. */
  formula: string;
  nameTh: string;
  /** °C at 1 atm; null for elements (state from the diatomic/noble-gas sources, no boiling point recorded). */
  boilingPointC: number | null;
  sublimes?: true;
}

const COMPOUNDS: [cid: number, gas: GasAtSTP][] = [
  [280, { formula: 'CO2', nameTh: 'คาร์บอนไดออกไซด์', boilingPointC: -78.464, sublimes: true }],
  [297, { formula: 'CH4', nameTh: 'มีเทน', boilingPointC: -161.5 }],
  [222, { formula: 'NH3', nameTh: 'แอมโมเนีย', boilingPointC: -33.35 }],
  [313, { formula: 'HCl', nameTh: 'ไฮโดรเจนคลอไรด์', boilingPointC: -85.05 }],
  [281, { formula: 'CO', nameTh: 'คาร์บอนมอนอกไซด์', boilingPointC: -191.5 }],
  [1119, { formula: 'SO2', nameTh: 'ซัลเฟอร์ไดออกไซด์', boilingPointC: -10.05 }],
  [6324, { formula: 'C2H6', nameTh: 'อีเทน', boilingPointC: -88.6 }],
  [6334, { formula: 'C3H8', nameTh: 'โพรเพน', boilingPointC: -42.1 }],
  [402, { formula: 'H2S', nameTh: 'ไฮโดรเจนซัลไฟด์', boilingPointC: -60.33 }],
];

const ELEMENTS: GasAtSTP[] = [
  { formula: 'H2', nameTh: 'แก๊สไฮโดรเจน', boilingPointC: null },
  { formula: 'N2', nameTh: 'แก๊สไนโตรเจน', boilingPointC: null },
  { formula: 'O2', nameTh: 'แก๊สออกซิเจน', boilingPointC: null },
  { formula: 'F2', nameTh: 'แก๊สฟลูออรีน', boilingPointC: null },
  { formula: 'Cl2', nameTh: 'แก๊สคลอรีน', boilingPointC: null },
  { formula: 'He', nameTh: 'ฮีเลียม', boilingPointC: null },
  { formula: 'Ne', nameTh: 'นีออน', boilingPointC: null },
  { formula: 'Ar', nameTh: 'อาร์กอน', boilingPointC: null },
  { formula: 'Kr', nameTh: 'คริปทอน', boilingPointC: null },
  { formula: 'Xe', nameTh: 'ซีนอน', boilingPointC: null },
  { formula: 'Rn', nameTh: 'เรดอน', boilingPointC: null },
];

export const SOURCES: DataSource[] = [
  ...COMPOUNDS.map(([cid, g]) => pubchem(cid, g.formula)),
  {
    title: 'Diatomic molecule',
    publisher: 'Wikipedia (CC BY-SA 4.0)',
    url: 'https://en.wikipedia.org/wiki/Diatomic_molecule',
    accessed: '2026-12-03',
    fields: ['H2', 'N2', 'O2', 'F2', 'Cl2', 'noble gases monatomic'],
  },
  {
    title: 'Noble gas',
    publisher: 'Wikipedia (CC BY-SA 4.0)',
    url: 'https://en.wikipedia.org/wiki/Noble_gas',
    accessed: '2026-12-03',
    fields: ['He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn'],
  },
];

export const GASES_AT_STP: readonly GasAtSTP[] = [...ELEMENTS, ...COMPOUNDS.map(([, g]) => g)];
export const GAS_BY_FORMULA: ReadonlyMap<string, GasAtSTP> = new Map(GASES_AT_STP.map((g) => [g.formula, g]));
