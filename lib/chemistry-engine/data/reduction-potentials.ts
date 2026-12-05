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
}

export const REDUCTION_POTENTIAL_SOURCE: DataSource | null = null;
export const HALF_CELLS: readonly HalfCell[] = [];
