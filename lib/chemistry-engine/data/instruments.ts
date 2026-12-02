import type { DataSource } from './source';

export const SOURCES: DataSource[] = [
  {
    title: 'Analytical Lab Equipment (Class A volumetric glassware tolerances, citing ASTM E288, E542, E694)',
    publisher: 'K. Haas, Duke University CHEM 401L, Chemistry LibreTexts (CC BY-NC-SA 4.0)',
    url: 'https://chem.libretexts.org/Courses/Duke_University/CHEM_401L:_Analytical_Chemistry_Lab/06:_Instrument_Facilities_for_CHEM401L/01:_Analytical_Equiptment_and_Methods_for_Calibration/1.01:_Analytical_Lab_Equiptment',
    accessed: '2026-12-02',
    fields: ['toleranceClassA (pipet, flask, buret)'],
  },
  {
    title: 'A Few Comments about the Accuracy of Laboratory Glassware',
    publisher: 'B. Anderson, University of Texas at Austin, CH204 course handout',
    url: 'https://anderson.cm.utexas.edu/courses/ch204-oldSpring2007/AccuracyOfGlassware.pdf',
    accessed: '2026-12-02',
    fields: ['toleranceClassA (graduated cylinder)'],
  },
  {
    title: 'Proper Use of Balances',
    publisher: 'O. Seely, Chemistry LibreTexts (public domain)',
    url: 'https://chem.libretexts.org/Ancillary_Materials/Demos_Techniques_and_Experiments/General_Lab_Techniques/Proper_Use_of_Balances',
    accessed: '2026-12-02',
    fields: ['resolution (analytical balance)'],
  },
  {
    title: 'Mass Determination',
    publisher: 'Hope College General Chemistry Labs, Chemistry LibreTexts (CC BY-NC-SA 4.0)',
    url: 'https://chem.libretexts.org/Courses/Hope_College/General_Chemistry_Labs/How-To_Guides/Proper_Laboratory_Technique/Mass_Determination',
    accessed: '2026-12-02',
    fields: ['resolution (top-loading balance, one of several models)'],
  },
];

export type InstrumentKind = 'cylinder' | 'buret' | 'pipet' | 'flask' | 'balance';

export interface Instrument {
  id: string;
  kind: InstrumentKind;
  nameTh: string;
  unit: 'mL' | 'g';
  /** Largest volume or mass. */
  capacity: number;
  /**
   * Graduated glassware: smallest graduation (a design choice of the simulated
   * instrument, stated in the UI). Balances: display resolution (from SOURCES).
   * Single-mark glassware: null.
   */
  division: number | null;
  /** Class A tolerance, ± in the unit (from SOURCES). Balances: null. */
  toleranceClassA: number | null;
  /** Delivers a measured volume (TD) or contains it (TC). */
  use: 'delivery' | 'contain' | 'mass';
  /** Single-mark glassware measures only its nominal volume. */
  fixedVolume?: number;
  /** Buret numbers increase downward. */
  increasesDownward?: boolean;
}

export const INSTRUMENTS: readonly Instrument[] = [
  { id: 'cylinder-10', kind: 'cylinder', nameTh: 'กระบอกตวง 10 mL', unit: 'mL', capacity: 10, division: 0.1, toleranceClassA: 0.09, use: 'contain' },
  { id: 'cylinder-100', kind: 'cylinder', nameTh: 'กระบอกตวง 100 mL', unit: 'mL', capacity: 100, division: 1, toleranceClassA: 0.4, use: 'contain' },
  { id: 'buret-50', kind: 'buret', nameTh: 'บิวเรต 50 mL', unit: 'mL', capacity: 50, division: 0.1, toleranceClassA: 0.05, use: 'delivery', increasesDownward: true },
  { id: 'pipet-10', kind: 'pipet', nameTh: 'ปิเปตต์แบบปริมาตร 10 mL', unit: 'mL', capacity: 10, division: null, toleranceClassA: 0.02, use: 'delivery', fixedVolume: 10 },
  { id: 'pipet-25', kind: 'pipet', nameTh: 'ปิเปตต์แบบปริมาตร 25 mL', unit: 'mL', capacity: 25, division: null, toleranceClassA: 0.03, use: 'delivery', fixedVolume: 25 },
  { id: 'flask-100', kind: 'flask', nameTh: 'ขวดกำหนดปริมาตร 100 mL', unit: 'mL', capacity: 100, division: null, toleranceClassA: 0.08, use: 'contain', fixedVolume: 100 },
  { id: 'flask-250', kind: 'flask', nameTh: 'ขวดกำหนดปริมาตร 250 mL', unit: 'mL', capacity: 250, division: null, toleranceClassA: 0.12, use: 'contain', fixedVolume: 250 },
  { id: 'balance-analytical', kind: 'balance', nameTh: 'เครื่องชั่งวิเคราะห์', unit: 'g', capacity: 200, division: 0.0001, toleranceClassA: null, use: 'mass' },
  { id: 'balance-toploading', kind: 'balance', nameTh: 'เครื่องชั่งแบบจานบน (ตัวอย่างรุ่น 0.01 g)', unit: 'g', capacity: 600, division: 0.01, toleranceClassA: null, use: 'mass' },
];

export function instrument(id: string): Instrument {
  const i = INSTRUMENTS.find((x) => x.id === id);
  if (!i) throw new Error(`unknown instrument ${id}`);
  return i;
}
