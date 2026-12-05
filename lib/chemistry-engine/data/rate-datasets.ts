import type { DataSource } from './source';

/**
 * Concentration–time data for the rate-graph simulator (PLAN §7.1 #18).
 * A dataset is either measured (with its source, conditions and the numbers
 * exactly as printed) or a hypothetical curve, which is always labelled so
 * (D-008) and never named after a real substance.
 */
export interface RateSeries {
  /** Name shown in the legend, e.g. "A" or "N₂O₅". */
  name: string;
  /** Coefficient in the balanced equation. */
  coefficient: number;
  role: 'reactant' | 'product';
  /** [time, concentration] with time increasing. */
  points: readonly (readonly [number, number])[];
}

export interface RateDataset {
  id: string;
  labelTh: string;
  /** The balanced equation as plain text. */
  equation: string;
  hypothetical: boolean;
  timeUnit: 's' | 'min';
  concUnit: 'mol/dm³';
  /** Conditions in Thai, e.g. temperature. */
  conditionsTh: string;
  series: readonly RateSeries[];
  source?: DataSource;
}

/**
 * Hypothetical 2A → B: [A] = 0.500 × 0.95^t mol/dm³ every 5 s for 60 s (values
 * rounded to 3 decimals), [B] = (0.500 − [A]) ÷ 2. The shape (fast at first,
 * slower later) is the point; the numbers belong to no real reaction.
 */
const tA = Array.from({ length: 13 }, (_, i) => i * 5);
const round3 = (x: number) => Math.round(x * 1000) / 1000;
const aPoints = tA.map((t) => [t, round3(0.5 * 0.95 ** t)] as const);
// Not rounded again: (0.500 − [A]) ÷ 2 is exact to 4 decimals, so A and B give the same rate after dividing by the coefficients.
const bPoints = aPoints.map(([t, a]) => [t, (0.5 - a) / 2] as const);

export const HYPOTHETICAL_DATASET: RateDataset = {
  id: 'hypothetical-2a-b',
  labelTh: 'สารสมมุติ 2A → B',
  equation: '2A → B',
  hypothetical: true,
  timeUnit: 's',
  concUnit: 'mol/dm³',
  conditionsTh: 'ข้อมูลสมมุติ ไม่ใช่ผลการทดลองของสารจริง',
  series: [
    { name: 'A', coefficient: 2, role: 'reactant', points: aPoints },
    { name: 'B', coefficient: 1, role: 'product', points: bPoints },
  ],
};

export const RATE_DATASETS: readonly RateDataset[] = [HYPOTHETICAL_DATASET];
