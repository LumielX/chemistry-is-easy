import type { DataSource } from './source';

/**
 * Standard reduction potentials at 25 °C from one table (filled in from
 * docs/research/ch11.md). Each entry is written as a reduction:
 * oxidized form + n e⁻ → reduced form, with the coefficients as printed.
 */
export interface HalfCell {
  id: string;
  labelTh: string;
  /** Left side of the reduction (without electrons). */
  oxidized: { formula: string; coef: number; state: 's' | 'l' | 'g' | 'aq' }[];
  /** Right side of the reduction. */
  reduced: { formula: string; coef: number; state: 's' | 'l' | 'g' | 'aq' }[];
  electrons: number;
  /** Volts, as printed. */
  E: number;
  /** The solid electrode: the metal itself, or an inert one (Pt) for gas and ion couples. */
  electrode: string;
  /** Offered in the galvanic-cell picker (simple couples); the others are shown in the table only. */
  inPicker: boolean;
}

export const REDUCTION_POTENTIAL_SOURCE: DataSource = {
  title: '23.6: Calculating Standard Cell Potentials, Table 23.6.1 Standard Reduction Potentials at 25 °C',
  publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts',
  url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/23%3A_Electrochemistry/23.06%3A_Calculating_Standard_Cell_Potentials',
  accessed: '2026-12-05',
  fields: ['E°'],
};

type Sp = HalfCell['oxidized'][number];
const aq = (formula: string, coef = 1): Sp => ({ formula, coef, state: 'aq' });
const s = (formula: string, coef = 1): Sp => ({ formula, coef, state: 's' });
const g = (formula: string, coef = 1): Sp => ({ formula, coef, state: 'g' });
const l = (formula: string, coef = 1): Sp => ({ formula, coef, state: 'l' });
const metal = (id: string, labelTh: string, ion: string, n: number, sym: string, E: number): HalfCell => ({
  id,
  labelTh,
  oxidized: [aq(ion)],
  reduced: [s(sym)],
  electrons: n,
  E,
  electrode: sym,
  inPicker: true,
});

/** CK-12 Table 23.6.1 (D-025), ordered from the most negative E°. */
export const HALF_CELLS: readonly HalfCell[] = [
  metal('li', 'Li⁺/Li', 'Li^+', 1, 'Li', -3.05),
  metal('k', 'K⁺/K', 'K^+', 1, 'K', -2.92),
  metal('ca', 'Ca²⁺/Ca', 'Ca^2+', 2, 'Ca', -2.87),
  metal('na', 'Na⁺/Na', 'Na^+', 1, 'Na', -2.71),
  metal('mg', 'Mg²⁺/Mg', 'Mg^2+', 2, 'Mg', -2.37),
  metal('al', 'Al³⁺/Al', 'Al^3+', 3, 'Al', -1.66),
  { id: 'water-base', labelTh: 'H₂O/H₂, OH⁻', oxidized: [l('H2O', 2)], reduced: [g('H2'), aq('OH^-', 2)], electrons: 2, E: -0.83, electrode: 'Pt', inPicker: false },
  metal('zn', 'Zn²⁺/Zn', 'Zn^2+', 2, 'Zn', -0.76),
  metal('fe', 'Fe²⁺/Fe', 'Fe^2+', 2, 'Fe', -0.44),
  metal('ni', 'Ni²⁺/Ni', 'Ni^2+', 2, 'Ni', -0.25),
  metal('sn', 'Sn²⁺/Sn', 'Sn^2+', 2, 'Sn', -0.14),
  metal('pb', 'Pb²⁺/Pb', 'Pb^2+', 2, 'Pb', -0.13),
  { id: 'h2', labelTh: 'H⁺/H₂ (ขั้วไฮโดรเจนมาตรฐาน)', oxidized: [aq('H^+', 2)], reduced: [g('H2')], electrons: 2, E: 0, electrode: 'Pt', inPicker: true },
  metal('cu', 'Cu²⁺/Cu', 'Cu^2+', 2, 'Cu', 0.34),
  { id: 'o2-base', labelTh: 'O₂/OH⁻', oxidized: [g('O2'), l('H2O', 2)], reduced: [aq('OH^-', 4)], electrons: 4, E: 0.4, electrode: 'Pt', inPicker: false },
  { id: 'i2', labelTh: 'I₂/I⁻', oxidized: [s('I2')], reduced: [aq('I^-', 2)], electrons: 2, E: 0.53, electrode: 'Pt', inPicker: true },
  { id: 'fe3', labelTh: 'Fe³⁺/Fe²⁺', oxidized: [aq('Fe^3+')], reduced: [aq('Fe^2+')], electrons: 1, E: 0.77, electrode: 'Pt', inPicker: true },
  metal('ag', 'Ag⁺/Ag', 'Ag^+', 1, 'Ag', 0.8),
  { id: 'br2', labelTh: 'Br₂/Br⁻', oxidized: [l('Br2')], reduced: [aq('Br^-', 2)], electrons: 2, E: 1.07, electrode: 'Pt', inPicker: true },
  { id: 'o2-acid', labelTh: 'O₂, H⁺/H₂O', oxidized: [g('O2'), aq('H^+', 4)], reduced: [l('H2O', 2)], electrons: 4, E: 1.23, electrode: 'Pt', inPicker: false },
  { id: 'cr2o7', labelTh: 'Cr₂O₇²⁻/Cr³⁺', oxidized: [aq('Cr2O7^2-'), aq('H^+', 14)], reduced: [aq('Cr^3+', 2), l('H2O', 7)], electrons: 6, E: 1.33, electrode: 'Pt', inPicker: false },
  { id: 'cl2', labelTh: 'Cl₂/Cl⁻', oxidized: [g('Cl2')], reduced: [aq('Cl^-', 2)], electrons: 2, E: 1.36, electrode: 'Pt', inPicker: true },
  metal('au', 'Au³⁺/Au', 'Au^3+', 3, 'Au', 1.5),
  { id: 'mno4', labelTh: 'MnO₄⁻/Mn²⁺', oxidized: [aq('MnO4^-'), aq('H^+', 8)], reduced: [aq('Mn^2+'), l('H2O', 4)], electrons: 5, E: 1.51, electrode: 'Pt', inPicker: false },
  { id: 'f2', labelTh: 'F₂/F⁻', oxidized: [g('F2')], reduced: [aq('F^-', 2)], electrons: 2, E: 2.87, electrode: 'Pt', inPicker: true },
];
