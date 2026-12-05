import type { DataSource } from './source';

/**
 * Ka of weak acids and Kb of weak bases at 25 °C, from one table (filled in
 * from docs/research/ch10.md). Polyprotic acids keep only their first step,
 * with a note (PLAN §7.1 #21).
 */
export interface WeakElectrolyte {
  id: string;
  nameTh: string;
  /** Formula as the parser reads it, e.g. "CH3COOH". */
  formula: string;
  kind: 'weak-acid' | 'weak-base';
  /** Ka or Kb as printed. */
  K: number;
  /** First step of a polyprotic acid. */
  polyprotic?: true;
}

const SAYLOR = 'General Chemistry: Principles, Patterns, and Applications (Saylor Academy, CC BY-NC-SA 3.0), data from the CRC Handbook 84th ed.';

/** Ka: Saylor Appendix C; Kb: Saylor Appendix D (one book, one data source, both 25 °C; D-024). */
export const ACID_CONSTANT_SOURCES: { ka: DataSource; kb: DataSource } = {
  ka: {
    title: 'Appendix C: Dissociation Constants and pKa Values for Acids at 25°C',
    publisher: SAYLOR,
    url: 'https://saylordotorg.github.io/text_general-chemistry-principles-patterns-and-applications-v1.0/s31-appendix-c-dissociation-consta.html',
    accessed: '2026-12-05',
    fields: ['Ka'],
  },
  kb: {
    title: 'Appendix D: Dissociation Constants and pKb Values for Bases at 25°C',
    publisher: SAYLOR,
    url: 'https://saylordotorg.github.io/text_general-chemistry-principles-patterns-and-applications-v1.0/s32-appendix-d-dissociation-consta.html',
    accessed: '2026-12-05',
    fields: ['Kb'],
  },
};

export const WEAK_ELECTROLYTES: readonly WeakElectrolyte[] = [
  { id: 'acetic', nameTh: 'กรดแอซีติก', formula: 'CH3COOH', kind: 'weak-acid', K: 1.75e-5 },
  { id: 'formic', nameTh: 'กรดฟอร์มิก', formula: 'HCOOH', kind: 'weak-acid', K: 1.8e-4 },
  { id: 'benzoic', nameTh: 'กรดเบนโซอิก', formula: 'C6H5COOH', kind: 'weak-acid', K: 6.25e-5 },
  { id: 'hydrofluoric', nameTh: 'กรดไฮโดรฟลูออริก', formula: 'HF', kind: 'weak-acid', K: 6.3e-4 },
  { id: 'nitrous', nameTh: 'กรดไนตรัส', formula: 'HNO2', kind: 'weak-acid', K: 5.6e-4 },
  { id: 'hypochlorous', nameTh: 'กรดไฮโปคลอรัส', formula: 'HClO', kind: 'weak-acid', K: 4.0e-8 },
  { id: 'hydrocyanic', nameTh: 'กรดไฮโดรไซยานิก', formula: 'HCN', kind: 'weak-acid', K: 6.2e-10 },
  { id: 'carbonic', nameTh: 'กรดคาร์บอนิก (ขั้นที่ 1)', formula: 'H2CO3', kind: 'weak-acid', K: 4.5e-7, polyprotic: true },
  { id: 'phosphoric', nameTh: 'กรดฟอสฟอริก (ขั้นที่ 1)', formula: 'H3PO4', kind: 'weak-acid', K: 6.9e-3, polyprotic: true },
  { id: 'ammonia', nameTh: 'แอมโมเนีย', formula: 'NH3', kind: 'weak-base', K: 1.8e-5 },
  { id: 'methylamine', nameTh: 'เมทิลเอมีน', formula: 'CH3NH2', kind: 'weak-base', K: 4.6e-4 },
  { id: 'pyridine', nameTh: 'ไพริดีน', formula: 'C5H5N', kind: 'weak-base', K: 1.7e-9 },
  { id: 'aniline', nameTh: 'แอนิลีน', formula: 'C6H5NH2', kind: 'weak-base', K: 7.4e-10 },
];
