/**
 * Engine functions that quiz answers can be recomputed with (`Check` in the
 * content schema). Each takes the plain `args` object from the content file and
 * returns a number. Add a function here before a chapter references it.
 */
import { molarMass } from './formula/mass';
import { parseFormula } from './formula/parse';

export type CheckFn = (args: Record<string, number | string>) => number;

function formulaArg(args: Record<string, number | string>, key: string): Record<string, number> {
  const v = args[key];
  if (typeof v !== 'string') throw new Error(`check arg "${key}" must be a formula string`);
  const r = parseFormula(v);
  if (!r.ok) throw new Error(`check arg "${key}": ${r.error.messageTh}`);
  return r.value.counts;
}

export const CHECKS: Record<string, CheckFn> = {
  /** g/mol of `formula`. */
  molarMass: (a) => molarMass(formulaArg(a, 'formula')),
};
