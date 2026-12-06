import type { DataSource } from './source';

/**
 * Data for the treatment-plant simulator (chapter 14, PLAN §7.1 #29, D-029).
 *
 * Real chemistry: Ksp of metal hydroxides from ONE table, Saylor Appendix B
 * (25 °C, CRC 84th ed.), docs/research/ch14.md T4. Only metals in that table.
 *
 * Hypothetical (D-008): every factory, its wastewater composition, the pass
 * criteria and the reagent prices. They are "ค่าสมมุติในโจทย์" and are NOT the
 * legal effluent standard.
 */

export type MetalId = 'Zn' | 'Ni' | 'Pb' | 'Fe3';

export interface MetalHydroxide {
  id: MetalId;
  /** Element symbol (atomic weight from the element table). */
  symbol: string;
  /** Charge of the ion, also the OH⁻ per formula unit of hydroxide. */
  charge: number;
  ionTh: string;
  hydroxide: string;
  ksp: number;
}

export const METAL_HYDROXIDES: readonly MetalHydroxide[] = [
  { id: 'Zn', symbol: 'Zn', charge: 2, ionTh: 'Zn²⁺', hydroxide: 'Zn(OH)2', ksp: 3e-17 },
  { id: 'Ni', symbol: 'Ni', charge: 2, ionTh: 'Ni²⁺', hydroxide: 'Ni(OH)2', ksp: 5.48e-16 },
  { id: 'Pb', symbol: 'Pb', charge: 2, ionTh: 'Pb²⁺', hydroxide: 'Pb(OH)2', ksp: 1.43e-20 },
  { id: 'Fe3', symbol: 'Fe', charge: 3, ionTh: 'Fe³⁺', hydroxide: 'Fe(OH)3', ksp: 2.79e-39 },
];

/** Ksp of Ca(OH)₂ (same table): limits how much lime can dissolve. */
export const KSP_CAOH2 = 5.02e-6;

export type ReagentId = 'NaOH' | 'CaOH2';

export interface Reagent {
  id: ReagentId;
  formula: string;
  nameTh: string;
  /** OH⁻ released per formula unit. */
  ohPerUnit: number;
  /** Hypothetical price in the problem, baht per kg. */
  priceBahtPerKg: number;
}

export const REAGENTS: readonly Reagent[] = [
  { id: 'NaOH', formula: 'NaOH', nameTh: 'โซเดียมไฮดรอกไซด์ (NaOH)', ohPerUnit: 1, priceBahtPerKg: 20 },
  { id: 'CaOH2', formula: 'Ca(OH)2', nameTh: 'แคลเซียมไฮดรอกไซด์ (Ca(OH)₂, ปูนขาว)', ohPerUnit: 2, priceBahtPerKg: 8 },
];

export interface Scenario {
  id: string;
  titleTh: string;
  problemTh: string;
  volumeL: number;
  /** Strong monoprotic acid (as HCl), mol/L. */
  acidMolPerL: number;
  metals: { id: MetalId; mgPerL: number }[];
  /** Pass criteria (hypothetical). */
  pHMin: number;
  pHMax: number;
  /** Highest metal concentration allowed after treatment, mg/L (hypothetical). */
  limits: Partial<Record<MetalId, number>>;
}

/** Every value in these scenarios is hypothetical (ค่าสมมุติในโจทย์). */
export const SCENARIOS: readonly Scenario[] = [
  {
    id: 'plating-zn',
    titleTh: 'โรงชุบสังกะสี',
    problemTh: 'น้ำล้างชิ้นงานเป็นกรดและมีไอออนสังกะสีละลายอยู่ ต้องปรับ pH และกำจัดสังกะสีก่อนปล่อยออก',
    volumeL: 1000,
    acidMolPerL: 0.01,
    metals: [{ id: 'Zn', mgPerL: 50 }],
    pHMin: 6,
    pHMax: 9,
    limits: { Zn: 1 },
  },
  {
    id: 'battery-pb',
    titleTh: 'โรงงานรีไซเคิลแบตเตอรี่',
    problemTh: 'น้ำเสียเป็นกรดแก่และมีไอออนตะกั่วปนอยู่ ต้องทำให้ pH และตะกั่วผ่านเกณฑ์',
    volumeL: 2000,
    acidMolPerL: 0.02,
    metals: [{ id: 'Pb', mgPerL: 20 }],
    pHMin: 6,
    pHMax: 9,
    limits: { Pb: 0.2 },
  },
  {
    id: 'metal-ni-fe',
    titleTh: 'โรงงานแปรรูปโลหะ',
    problemTh: 'น้ำเสียมีทั้งนิกเกิลและเหล็ก(III) ต้องหา pH ที่ทำให้โลหะทั้งสองตกตะกอนจนผ่านเกณฑ์โดย pH ไม่เกินเกณฑ์',
    volumeL: 500,
    acidMolPerL: 0.005,
    metals: [
      { id: 'Ni', mgPerL: 30 },
      { id: 'Fe3', mgPerL: 40 },
    ],
    pHMin: 6,
    pHMax: 9,
    limits: { Ni: 1, Fe3: 1 },
  },
];

export const TREATMENT_SOURCES: readonly DataSource[] = [
  {
    title: 'Appendix B: Solubility-Product Constants (Ksp) for Compounds at 25°C',
    publisher: 'General Chemistry: Principles, Patterns, and Applications v1.0 (Saylor Academy, CC BY-NC-SA 3.0); data from CRC Handbook 84th ed.',
    url: 'https://saylordotorg.github.io/text_general-chemistry-principles-patterns-and-applications-v1.0/s30-appendix-b-solubility-product-.html',
    accessed: '2026-12-06',
    fields: ['ksp', 'KSP_CAOH2'],
  },
];
