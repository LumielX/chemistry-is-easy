import type { DataSource } from './source';

/**
 * Densities of pure liquids for the solution-prep presets, one source each
 * (docs/research/ch05.md T6; DECISIONS D-017). Concentrated acids are left out:
 * no opened page gave a sourced density table with its temperature.
 */
export const SOURCES: DataSource[] = [
  {
    title: 'Water (data page): density',
    publisher: 'Wikipedia (CC BY-SA 4.0)',
    url: 'https://en.wikipedia.org/wiki/Water_(data_page)',
    accessed: '2026-12-03',
    fields: ['water'],
  },
  {
    title: 'Ethanol (CID 702), Density, HSDB entry',
    publisher: 'NCBI PubChem (Hazardous Substances Data Bank)',
    url: 'https://pubchem.ncbi.nlm.nih.gov/rest/pug_view/data/compound/702/JSON?heading=Density',
    accessed: '2026-12-03',
    fields: ['ethanol'],
  },
];

export interface Liquid {
  id: string;
  nameTh: string;
  formula: string;
  /** g/cm³ = g/mL */
  density: number;
  temperatureC: number;
}

export const LIQUIDS: readonly Liquid[] = [
  { id: 'water', nameTh: 'น้ำ', formula: 'H2O', density: 0.9982071, temperatureC: 20 },
  { id: 'ethanol', nameTh: 'เอทานอล', formula: 'C2H6O', density: 0.7893, temperatureC: 20 },
];

export function liquid(id: string): Liquid {
  const l = LIQUIDS.find((x) => x.id === id);
  if (!l) throw new Error(`unknown liquid ${id}`);
  return l;
}
