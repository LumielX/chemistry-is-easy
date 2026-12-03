import type { DataSource } from './source';

/**
 * Molecules and ions for the chapter 3 simulators (docs/research/ch03.md T6–T8;
 * DECISIONS D-015). Each entry stores a Lewis structure (atom 0 is the central
 * atom; for a diatomic it is the first atom) plus the shape and bond angle **as
 * an opened page states them**. Tests check every structure against the valence
 * electron count, the octet rule (or the marked exception) and the stated shape.
 * `lewis: false` = the sources give no structure we can show (SO₂, SO₃, SO₄²⁻):
 * those are used for shape only.
 */
const CK12 = 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/09%3A_Covalent_Bonding';
const AVERILL = 'https://chem.libretexts.org/Bookshelves/General_Chemistry/Book%3A_General_Chemistry%3A_Principles_Patterns_and_Applications_(Averill)/09%3A_Molecular_Geometry_and_Covalent_Bonding_Models';
const BROWN = 'https://chem.libretexts.org/Bookshelves/General_Chemistry/Map%3A_Chemistry_-_The_Central_Science_(Brown_et_al.)';

export const SOURCES: DataSource[] = [
  { title: '9.14: Molecular Shapes - No Lone Pairs on Central Atoms', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: `${CK12}/9.14%3A_Molecular_Shapes-_No_Lone_Pairs_on_Central_Atoms`, accessed: '2026-12-03', fields: ['shape', 'angle'] },
  { title: '9.15: Molecular Shapes - Lone Pair(s) on Central Atom', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: `${CK12}/9.15%3A_Molecular_Shapes_-_Lone_Pair(s)_on_Central_Atom`, accessed: '2026-12-03', fields: ['shape', 'angle'] },
  { title: '9.2: VSEPR - Molecular Geometry', publisher: 'Averill, General Chemistry: Principles, Patterns and Applications, Chemistry LibreTexts (CC BY-NC-SA 3.0)', url: `${AVERILL}/9.02%3A_VSEPR_-_Molecular_Geometry`, accessed: '2026-12-03', fields: ['shape', 'angle'] },
  { title: '9.5: Polyatomic Systems, Multiple Bonds, Resonance', publisher: 'Averill, Chemistry LibreTexts (CC BY-NC-SA 3.0)', url: `${AVERILL}/9.05%3A__Polyatomic_Systems_Multiple_Bonds_Resonance`, accessed: '2026-12-03', fields: ['shape', 'angle', 'resonance'] },
  { title: '9.2: The VSEPR Model', publisher: 'Brown et al. (map), Chemistry LibreTexts (CC BY-NC-SA 3.0)', url: `${BROWN}/09%3A_Molecular_Geometry_and_Bonding_Theories/9.02%3A_The_VSEPR_Model`, accessed: '2026-12-03', fields: ['shape', 'angle'] },
  { title: '8.6: Resonance Structures', publisher: 'Brown et al. (map), Chemistry LibreTexts (CC BY-NC-SA 3.0)', url: `${BROWN}/08%3A_Basic_Concepts_of_Chemical_Bonding/8.06%3A_Resonance_Structures`, accessed: '2026-12-03', fields: ['resonance'] },
  { title: '9.10: Resonance', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: `${CK12}/9.10%3A_Resonance`, accessed: '2026-12-03', fields: ['resonance'] },
  { title: '9.7: Molecular Shapes', publisher: 'D. W. Ball, Beginning Chemistry, Chemistry LibreTexts (CC BY-NC-SA 3.0)', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Beginning_Chemistry_(Ball)/09%3A_Chemical_Bonds/9.07%3A_Molecular_Shapes', accessed: '2026-12-03', fields: ['shape'] },
  { title: '9.6: Molecular Geometries', publisher: 'R. E. Belford, UALR Chem 1402, Chemistry LibreTexts (CC BY-NC-SA 4.0)', url: 'https://chem.libretexts.org/Courses/University_of_Arkansas_Little_Rock/Chem_1402%3A_General_Chemistry_1_(Belford)/Text/09%3A_Bonding_and_Molecular_Structure/9.06%3A_Molecular_Geometries', accessed: '2026-12-03', fields: ['shape'] },
  { title: '6.2: Molecular Polarity', publisher: 'South Puget Sound CC Chem 121, Chemistry LibreTexts (CC BY-NC-SA 4.0)', url: 'https://chem.libretexts.org/Courses/South_Puget_Sound_Community_College/Chem_121%3A_Introduction_to_Chemistry/06%3A_Chapter_5B_-_Intermolecular_Forces_and_Molecular_Models/6.02%3A_Molecular_Polarity', accessed: '2026-12-03', fields: ['shape', 'polarity'] },
  { title: '9.17: Polar Molecules', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: `${CK12}/9.17%3A_Polar_Molecules`, accessed: '2026-12-03', fields: ['polarity'] },
  { title: 'VSEPR theory (AXE examples)', publisher: 'Wikipedia (CC BY-SA 4.0)', url: 'https://en.wikipedia.org/wiki/VSEPR_theory', accessed: '2026-12-03', fields: ['shape'] },
];

export type ShapeKey =
  | 'linear'
  | 'trigonal-planar'
  | 'bent'
  | 'tetrahedral'
  | 'trigonal-pyramidal'
  | 'trigonal-bipyramidal'
  | 'seesaw'
  | 't-shaped'
  | 'octahedral'
  | 'square-pyramidal'
  | 'square-planar';

export interface Molecule {
  /** Stable id, e.g. "H2O", "NO3-", "CO3-2". */
  id: string;
  /** For the formula parser and electron count, e.g. "CO3^2-". */
  parse: string;
  /** Display form with real sub/superscripts. */
  display: string;
  atoms: { symbol: string; lonePairs: number }[];
  bonds: { a: number; b: number; order: 1 | 2 | 3 }[];
  /** Shape as an opened page states it. */
  shape: ShapeKey;
  /** Bond angle as a page states it (measured unless it says ideal); absent when no page gives one. */
  angle?: string;
  /** Short name of the page(s) the shape and angle come from. */
  source: string;
  /** The central atom does not have 8 electrons around it (BF₃, PCl₅, SF₆ …). */
  octetException?: boolean;
  /** Number of resonance structures a source gives. */
  resonance?: number;
  /** False: shape only, the structure is not shown (no source gives one). */
  lewis: boolean;
  /** Extra note shown with the species. */
  noteTh?: string;
}

type A = Molecule['atoms'][number];
const at = (symbol: string, lonePairs: number): A => ({ symbol, lonePairs });
/** Central atom 0 bonded to each outer atom with the given order and lone pairs. */
function star(central: A, outer: [string, number, 1 | 2 | 3][]): Pick<Molecule, 'atoms' | 'bonds'> {
  return {
    atoms: [central, ...outer.map(([s, lp]) => at(s, lp))],
    bonds: outer.map(([, , order], i) => ({ a: 0, b: i + 1, order })),
  };
}

export const MOLECULES: readonly Molecule[] = [
  { id: 'H2', parse: 'H2', display: 'H₂', ...star(at('H', 0), [['H', 0, 1]]), shape: 'linear', source: 'Ball 9.7 (โมเลกุลสองอะตอมเป็นเส้นตรงเสมอ)', lewis: true },
  { id: 'Cl2', parse: 'Cl2', display: 'Cl₂', ...star(at('Cl', 3), [['Cl', 3, 1]]), shape: 'linear', source: 'Ball 9.7 (โมเลกุลสองอะตอมเป็นเส้นตรงเสมอ)', lewis: true },
  { id: 'O2', parse: 'O2', display: 'O₂', ...star(at('O', 2), [['O', 2, 2]]), shape: 'linear', source: 'Ball 9.7 (โมเลกุลสองอะตอมเป็นเส้นตรงเสมอ)', lewis: true },
  { id: 'N2', parse: 'N2', display: 'N₂', ...star(at('N', 1), [['N', 1, 3]]), shape: 'linear', source: 'Ball 9.7 (โมเลกุลสองอะตอมเป็นเส้นตรงเสมอ)', lewis: true },
  { id: 'HCl', parse: 'HCl', display: 'HCl', ...star(at('H', 0), [['Cl', 3, 1]]), shape: 'linear', source: 'Belford 9.6', lewis: true },
  { id: 'H2O', parse: 'H2O', display: 'H₂O', ...star(at('O', 2), [['H', 0, 1], ['H', 0, 1]]), shape: 'bent', angle: '104.5° (วัดจริง)', source: 'CK-12 9.15, Averill 9.2', lewis: true },
  { id: 'H2S', parse: 'H2S', display: 'H₂S', ...star(at('S', 2), [['H', 0, 1], ['H', 0, 1]]), shape: 'bent', source: 'Averill 9.2', lewis: true },
  { id: 'NH3', parse: 'NH3', display: 'NH₃', ...star(at('N', 1), [['H', 0, 1], ['H', 0, 1], ['H', 0, 1]]), shape: 'trigonal-pyramidal', angle: 'ประมาณ 107° (วัดจริง)', source: 'CK-12 9.15', lewis: true },
  { id: 'PCl3', parse: 'PCl3', display: 'PCl₃', ...star(at('P', 1), [['Cl', 3, 1], ['Cl', 3, 1], ['Cl', 3, 1]]), shape: 'trigonal-pyramidal', source: 'Ball 9.7', lewis: true },
  { id: 'CH4', parse: 'CH4', display: 'CH₄', ...star(at('C', 0), [['H', 0, 1], ['H', 0, 1], ['H', 0, 1], ['H', 0, 1]]), shape: 'tetrahedral', angle: '109.5°', source: 'CK-12 9.14', lewis: true },
  { id: 'CCl4', parse: 'CCl4', display: 'CCl₄', ...star(at('C', 0), [['Cl', 3, 1], ['Cl', 3, 1], ['Cl', 3, 1], ['Cl', 3, 1]]), shape: 'tetrahedral', source: 'SPSCC 6.2', lewis: true },
  { id: 'CHCl3', parse: 'CHCl3', display: 'CHCl₃', ...star(at('C', 0), [['H', 0, 1], ['Cl', 3, 1], ['Cl', 3, 1], ['Cl', 3, 1]]), shape: 'tetrahedral', source: 'SPSCC 6.2', lewis: true },
  { id: 'NH4+', parse: 'NH4^+', display: 'NH₄⁺', ...star(at('N', 0), [['H', 0, 1], ['H', 0, 1], ['H', 0, 1], ['H', 0, 1]]), shape: 'tetrahedral', source: 'ใช้กฎของ VSEPR (4 กลุ่มอิเล็กตรอน ไม่มีคู่โดดเดี่ยว) จากตาราง CK-12 9.14', lewis: true, noteTh: 'ไม่มีแหล่งที่ระบุรูปร่างของ NH₄⁺ โดยตรง จึงใช้กฎของตาราง VSEPR' },
  { id: 'H3O+', parse: 'H3O^+', display: 'H₃O⁺', ...star(at('O', 1), [['H', 0, 1], ['H', 0, 1], ['H', 0, 1]]), shape: 'trigonal-pyramidal', angle: 'น้อยกว่า 109.5°', source: 'Averill 9.2, Brown 9.2', lewis: true },
  { id: 'CO2', parse: 'CO2', display: 'CO₂', ...star(at('C', 0), [['O', 2, 2], ['O', 2, 2]]), shape: 'linear', angle: '180°', source: 'Averill 9.2, Brown 9.2', lewis: true },
  { id: 'HCN', parse: 'HCN', display: 'HCN', ...star(at('C', 0), [['H', 0, 1], ['N', 1, 3]]), shape: 'linear', source: 'Averill 9.5', lewis: true },
  {
    id: 'C2H2',
    parse: 'C2H2',
    display: 'C₂H₂',
    atoms: [at('C', 0), at('C', 0), at('H', 0), at('H', 0)],
    bonds: [{ a: 0, b: 1, order: 3 }, { a: 0, b: 2, order: 1 }, { a: 1, b: 3, order: 1 }],
    shape: 'linear',
    source: 'Averill 9.5 (อะตอมทั้งสี่อยู่ในแนวเส้นตรง)',
    lewis: true,
    noteTh: 'มีอะตอมกลางสองอะตอม รูปร่างที่แสดงคือรอบคาร์บอนแต่ละอะตอม',
  },
  {
    id: 'C2H4',
    parse: 'C2H4',
    display: 'C₂H₄',
    atoms: [at('C', 0), at('C', 0), at('H', 0), at('H', 0), at('H', 0), at('H', 0)],
    bonds: [{ a: 0, b: 1, order: 2 }, { a: 0, b: 2, order: 1 }, { a: 0, b: 3, order: 1 }, { a: 1, b: 4, order: 1 }, { a: 1, b: 5, order: 1 }],
    shape: 'trigonal-planar',
    angle: 'ประมาณ 120°',
    source: 'Averill 9.5',
    lewis: true,
    noteTh: 'มีอะตอมกลางสองอะตอม รูปร่างที่แสดงคือรอบคาร์บอนแต่ละอะตอม',
  },
  { id: 'CH2O', parse: 'CH2O', display: 'CH₂O', ...star(at('C', 0), [['O', 2, 2], ['H', 0, 1], ['H', 0, 1]]), shape: 'trigonal-planar', angle: 'H–C–H 116.5°', source: 'Ball 9.7, Averill 9.2', lewis: true },
  { id: 'BeCl2', parse: 'BeCl2', display: 'BeCl₂', ...star(at('Be', 0), [['Cl', 3, 1], ['Cl', 3, 1]]), shape: 'linear', source: 'Wikipedia (VSEPR theory)', octetException: true, lewis: true },
  { id: 'BF3', parse: 'BF3', display: 'BF₃', ...star(at('B', 0), [['F', 3, 1], ['F', 3, 1], ['F', 3, 1]]), shape: 'trigonal-planar', angle: '120°', source: 'CK-12 9.14', octetException: true, lewis: true },
  { id: 'O3', parse: 'O3', display: 'O₃', ...star(at('O', 1), [['O', 2, 2], ['O', 3, 1]]), shape: 'bent', angle: '117.5°', source: 'CK-12 9.15, Averill 9.5, Brown 8.6', resonance: 2, lewis: true },
  { id: 'NO3-', parse: 'NO3^-', display: 'NO₃⁻', ...star(at('N', 0), [['O', 2, 2], ['O', 3, 1], ['O', 3, 1]]), shape: 'trigonal-planar', source: 'Wikipedia (VSEPR theory)', resonance: 3, lewis: true },
  { id: 'CO3-2', parse: 'CO3^2-', display: 'CO₃²⁻', ...star(at('C', 0), [['O', 2, 2], ['O', 3, 1], ['O', 3, 1]]), shape: 'trigonal-planar', angle: '120°', source: 'Brown 9.2', resonance: 3, lewis: true },
  { id: 'SO2', parse: 'SO2', display: 'SO₂', ...star(at('S', 1), [['O', 2, 2], ['O', 3, 1]]), shape: 'bent', angle: '119.3°', source: 'Averill 9.2', lewis: false },
  { id: 'SO3', parse: 'SO3', display: 'SO₃', ...star(at('S', 0), [['O', 2, 2], ['O', 3, 1], ['O', 3, 1]]), shape: 'trigonal-planar', source: 'Brown 9.2, Averill 9.2', lewis: false },
  { id: 'SO4-2', parse: 'SO4^2-', display: 'SO₄²⁻', ...star(at('S', 0), [['O', 3, 1], ['O', 3, 1], ['O', 3, 1], ['O', 3, 1]]), shape: 'tetrahedral', source: 'Wikipedia (VSEPR theory)', lewis: false },
  { id: 'PCl5', parse: 'PCl5', display: 'PCl₅', ...star(at('P', 0), [['Cl', 3, 1], ['Cl', 3, 1], ['Cl', 3, 1], ['Cl', 3, 1], ['Cl', 3, 1]]), shape: 'trigonal-bipyramidal', angle: '90° และ 120°', source: 'Averill 9.2, Brown 9.2', octetException: true, lewis: true },
  { id: 'SF4', parse: 'SF4', display: 'SF₄', ...star(at('S', 1), [['F', 3, 1], ['F', 3, 1], ['F', 3, 1], ['F', 3, 1]]), shape: 'seesaw', angle: 'F(แกน)–S–F(แกน) 173°', source: 'Averill 9.2, Brown 9.2', octetException: true, lewis: true },
  { id: 'ClF3', parse: 'ClF3', display: 'ClF₃', ...star(at('Cl', 2), [['F', 3, 1], ['F', 3, 1], ['F', 3, 1]]), shape: 't-shaped', source: 'CK-12 9.15', octetException: true, lewis: true },
  { id: 'XeF2', parse: 'XeF2', display: 'XeF₂', ...star(at('Xe', 3), [['F', 3, 1], ['F', 3, 1]]), shape: 'linear', angle: '180°', source: 'Averill 9.2, Brown 9.2', octetException: true, lewis: true },
  { id: 'SF6', parse: 'SF6', display: 'SF₆', ...star(at('S', 0), [['F', 3, 1], ['F', 3, 1], ['F', 3, 1], ['F', 3, 1], ['F', 3, 1], ['F', 3, 1]]), shape: 'octahedral', angle: '90°', source: 'Averill 9.2', octetException: true, lewis: true },
  { id: 'BrF5', parse: 'BrF5', display: 'BrF₅', ...star(at('Br', 1), [['F', 3, 1], ['F', 3, 1], ['F', 3, 1], ['F', 3, 1], ['F', 3, 1]]), shape: 'square-pyramidal', angle: 'F(แกน)–Br–F(ฐาน) 85.1°', source: 'Averill 9.2, Brown 9.2', octetException: true, lewis: true },
  { id: 'XeF4', parse: 'XeF4', display: 'XeF₄', ...star(at('Xe', 2), [['F', 3, 1], ['F', 3, 1], ['F', 3, 1], ['F', 3, 1]]), shape: 'square-planar', source: 'CK-12 9.15', octetException: true, lewis: true },
];

export function molecule(id: string): Molecule {
  const m = MOLECULES.find((x) => x.id === id);
  if (!m) throw new Error(`unknown molecule ${id}`);
  return m;
}
