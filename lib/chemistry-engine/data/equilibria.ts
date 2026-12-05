import type { ChemEquation } from '../equation/types';
import type { DataSource } from './source';

/**
 * Equilibrium systems for the le-chatelier and ice-table simulators
 * (PLAN §7.1 #19–20). K values come from one source per system, at the
 * temperatures that source states; temperature changes use only those values
 * (no van 't Hoff). A hypothetical system is labelled so (D-008).
 */
export interface EquilibriumSystem {
  id: string;
  labelTh: string;
  equation: ChemEquation;
  /** Kc (concentrations in mol/dm³) at each temperature the source gives, in kelvin, increasing. */
  ks: readonly { T: number; K: number }[];
  /** Sign of ΔH for the forward reaction. */
  deltaH: 'exothermic' | 'endothermic';
  /** Starting concentrations for the simulator (mol/dm³); the simulator first brings them to equilibrium. */
  start: Record<string, number>;
  /** Temperature (one of `ks`) the simulator starts at; default the first. */
  startT?: number;
  hypothetical: boolean;
  noteTh?: string;
  source?: DataSource;
}

const g = (formula: string, coef = 1) => ({ formula, coef, state: 'g' as const });

export const HYPOTHETICAL_SYSTEM: EquilibriumSystem = {
  id: 'hyp-a-2b',
  labelTh: 'สารสมมุติ A(g) ⇌ 2B(g)',
  equation: { kind: 'chemical', reactants: [g('A')], products: [g('B', 2)], arrow: 'equilibrium' },
  ks: [
    { T: 300, K: 0.2 },
    { T: 400, K: 2 },
  ],
  deltaH: 'endothermic',
  start: { A: 1 },
  hypothetical: true,
  noteTh: 'ค่าสมมุติทั้งหมด (K และ ΔH) ไม่ใช่สารจริง',
};

const SAYLOR = 'General Chemistry: Principles, Patterns, and Applications (Saylor Academy, CC BY-NC-SA 3.0)';

/** Saylor §15.5 Table 15.3; ΔH = −91.8 kJ/mol on the same page (D-023). */
export const AMMONIA: EquilibriumSystem = {
  id: 'ammonia',
  labelTh: 'การสังเคราะห์แอมโมเนีย N₂ + 3H₂ ⇌ 2NH₃',
  equation: { kind: 'chemical', reactants: [g('N2'), g('H2', 3)], products: [g('NH3', 2)], arrow: 'equilibrium' },
  ks: [
    { T: 298, K: 3.3e8 },
    { T: 400, K: 3.9e4 },
    { T: 450, K: 2.6e3 },
    { T: 500, K: 1.7e2 },
    { T: 550, K: 2.6e1 },
    { T: 600, K: 4.1 },
  ],
  deltaH: 'exothermic',
  start: { N2: 1, H2: 3 },
  startT: 550,
  hypothetical: false,
  noteTh: 'K ที่ 298–600 K และ ΔH = −91.8 kJ/mol',
  source: {
    title: '15.5 Factors That Affect Equilibrium, Table 15.3',
    publisher: SAYLOR,
    url: 'https://saylordotorg.github.io/text_general-chemistry-principles-patterns-and-applications-v1.0/s19-05-factors-that-affect-equilibriu.html',
    accessed: '2026-12-05',
    fields: ['K', 'deltaH'],
  },
};

/** Saylor §15.2 Table 15.1 (K at 25 °C); ΔH = +58 kJ/mol from §15.5 of the same book (D-023). */
export const DINITROGEN_TETROXIDE: EquilibriumSystem = {
  id: 'n2o4',
  labelTh: 'N₂O₄ ⇌ 2NO₂ (ไม่มีสี ⇌ สีน้ำตาลแดง)',
  equation: { kind: 'chemical', reactants: [g('N2O4')], products: [g('NO2', 2)], arrow: 'equilibrium' },
  ks: [{ T: 298, K: 6.53e-3 }],
  deltaH: 'endothermic',
  start: { N2O4: 0.05 },
  hypothetical: false,
  noteTh: 'K ที่ 25 °C เท่านั้น การเปลี่ยนอุณหภูมิจึงบอกเพียงทิศทาง · ΔH = +58 kJ/mol',
  source: {
    title: '15.2 The Equilibrium Constant, Table 15.1 (ΔH จาก 15.5)',
    publisher: SAYLOR,
    url: 'https://saylordotorg.github.io/text_general-chemistry-principles-patterns-and-applications-v1.0/s19-02-the-equilibrium-constant.html',
    accessed: '2026-12-05',
    fields: ['K', 'deltaH'],
  },
};

/** Chemguide: Kp 160 at 500 K and 54 at 700 K, forward exothermic; Kp = K because Δn(gas) = 0 (D-023). */
export const HYDROGEN_IODIDE: EquilibriumSystem = {
  id: 'hydrogen-iodide',
  labelTh: 'H₂ + I₂ ⇌ 2HI',
  equation: { kind: 'chemical', reactants: [g('H2'), g('I2')], products: [g('HI', 2)], arrow: 'equilibrium' },
  ks: [
    { T: 500, K: 160 },
    { T: 700, K: 54 },
  ],
  deltaH: 'exothermic',
  start: { H2: 1, I2: 1 },
  hypothetical: false,
  noteTh: 'จำนวนโมลแก๊สสองข้างเท่ากัน (2 = 2) การเปลี่ยนปริมาตรจึงไม่ทำให้สมดุลเลื่อน',
  source: {
    title: 'Changing conditions and equilibrium constants',
    publisher: 'J. Clark, Chemguide',
    url: 'https://www.chemguide.co.uk/physical/equilibria/change.html',
    accessed: '2026-12-05',
    fields: ['K', 'deltaH sign'],
  },
};

export const EQUILIBRIUM_SYSTEMS: readonly EquilibriumSystem[] = [AMMONIA, DINITROGEN_TETROXIDE, HYDROGEN_IODIDE, HYPOTHETICAL_SYSTEM];
