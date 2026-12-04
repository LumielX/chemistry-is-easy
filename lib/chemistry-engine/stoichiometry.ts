/**
 * Chapter 6: limiting reagent and percent yield on a balanced equation
 * (coefficients taken from each species' `coef`).
 */
import type { Species } from './equation/types';
import { fail, okResult, type Result } from './result';

export interface LimitingResult {
  /** Index into reactants of the one that runs out first (the first one on a tie). */
  limitingIndex: number;
  /** How many times the equation "runs": mol of limiting reagent ÷ its coefficient. */
  extent: number;
  /** mol of each product formed. */
  productMol: number[];
  /** mol of each reactant left over (0 for the limiting one). */
  excessMol: number[];
}

export function limitingReagent(eq: { reactants: readonly Species[]; products: readonly Species[] }, amountsMol: readonly number[]): LimitingResult {
  const coef = (s: Species) => s.coef ?? 1;
  const ratios = eq.reactants.map((s, i) => amountsMol[i]! / coef(s));
  const extent = Math.min(...ratios);
  const limitingIndex = ratios.indexOf(extent);
  return {
    limitingIndex,
    extent,
    productMol: eq.products.map((s) => coef(s) * extent),
    excessMol: eq.reactants.map((s, i) => (i === limitingIndex ? 0 : amountsMol[i]! - coef(s) * extent)),
  };
}

/** Reasons from CK-12 §12.9 (impure product) and LibreTexts "4.5 Other Practical Matters" (wet product, weighing error); docs/research/ch06.md T5, D-018. */
export const OVER_100_TH =
  'ผลได้จริงมากกว่าผลได้ทางทฤษฎีเป็นไปไม่ได้ เพราะผลได้ทางทฤษฎีคือปริมาณมากที่สุดที่เกิดได้จากสารกำหนดปริมาณ ถ้าชั่งได้มากกว่า แปลว่าผลิตภัณฑ์อาจไม่บริสุทธิ์ (มีสารอื่นปน) หรือยังเปียกตัวทำละลาย เช่น น้ำ หรือชั่งผิด';

export function percentYield(actual: number, theoretical: number): Result<number> {
  if (!(actual > 0) || !(theoretical > 0)) return fail('ผลได้จริงและผลได้ทางทฤษฎีต้องมากกว่า 0');
  if (actual > theoretical) return fail(OVER_100_TH);
  return okResult((actual / theoretical) * 100);
}
