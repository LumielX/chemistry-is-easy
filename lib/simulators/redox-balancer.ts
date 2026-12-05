/**
 * Pure helpers for the redox-balancer simulator (PLAN §7.1 #25): presets,
 * and the oxidation number of every atom in every species of the result.
 */
import { formatState, oxidationStates } from '@/lib/chemistry-engine/oxidation';
import { prettyFormula } from '@/lib/chemistry-engine/formula/pretty';
import type { Species } from '@/lib/chemistry-engine/equation/types';
import type { Medium } from '@/lib/chemistry-engine/redox';

export const REDOX_PRESETS: readonly { id: string; label: string; equation: string; medium: Medium }[] = [
  { id: 'permanganate-iron', label: 'MnO₄⁻ กับ Fe²⁺ (กรด)', equation: 'MnO4^- + Fe^2+ -> Mn^2+ + Fe^3+', medium: 'acid' },
  { id: 'dichromate-iron', label: 'Cr₂O₇²⁻ กับ Fe²⁺ (กรด)', equation: 'Cr2O7^2- + Fe^2+ -> Cr^3+ + Fe^3+', medium: 'acid' },
  { id: 'copper-nitrate', label: 'Cu กับ NO₃⁻ (กรด)', equation: 'Cu + NO3^- -> Cu^2+ + NO', medium: 'acid' },
  { id: 'peroxide-iron', label: 'H₂O₂ กับ Fe²⁺ (กรด)', equation: 'H2O2 + Fe^2+ -> Fe^3+ + H2O', medium: 'acid' },
  { id: 'permanganate-iodide', label: 'MnO₄⁻ กับ I⁻ (เบส)', equation: 'MnO4^- + I^- -> MnO2 + I2', medium: 'base' },
  { id: 'chlorine-base', label: 'Cl₂ ในเบส (ตัวเดียวทั้งรับและให้)', equation: 'Cl2 -> Cl^- + ClO3^-', medium: 'base' },
];

export interface SpeciesStates {
  species: string;
  /** "Mn +7, O −2" */
  text: string;
  /** Any fractional value (an average over atoms). */
  hasAverage: boolean;
}

/** Oxidation numbers of every element in each species, as text. */
export function statesOf(list: readonly Species[]): SpeciesStates[] {
  return list.map((s) => {
    const r = oxidationStates(s.formula);
    if (!r.ok) return { species: prettyFormula(s.formula), text: 'หาไม่ได้', hasAverage: false };
    return {
      species: prettyFormula(s.formula),
      text: r.value.map((x) => `${x.symbol} ${formatState(x.state)}${x.average ? ' (ค่าเฉลี่ย)' : ''}${x.part ? ` ใน ${prettyFormula(x.part)}` : ''}`).join(', '),
      hasAverage: r.value.some((x) => x.average),
    };
  });
}
