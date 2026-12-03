/**
 * Engine functions that quiz answers can be recomputed with (`Check` in the
 * content schema). Each takes the plain `args` object from the content file and
 * returns a number. Add a function here before a chapter references it.
 */
import { molarMass } from './formula/mass';
import { parseFormula } from './formula/parse';
import { enthalpyFromBonds, type BondCount } from './bond-energy';
import { BOND_ENERGIES } from './data/bond-energies';
import { bornHaberLatticeEnergy } from './data/born-haber';
import { valenceElectronTotal } from './lewis';
import { elapsedTime, remainingAmount } from './nuclear';
import { countSigFigs, roundToSigFigs } from './sigfig';
import { convertUnit } from './units';

export type CheckFn = (args: Record<string, number | string>) => number;

function formulaArg(args: Record<string, number | string>, key: string): Record<string, number> {
  const v = args[key];
  if (typeof v !== 'string') throw new Error(`check arg "${key}" must be a formula string`);
  const r = parseFormula(v);
  if (!r.ok) throw new Error(`check arg "${key}": ${r.error.messageTh}`);
  return r.value.counts;
}

const num = (args: Record<string, number | string>, key: string): number => {
  const v = Number(args[key]);
  if (!Number.isFinite(v)) throw new Error(`check arg "${key}" must be a number`);
  return v;
};
const str = (args: Record<string, number | string>, key: string): string => {
  const v = args[key];
  if (typeof v !== 'string') throw new Error(`check arg "${key}" must be a string`);
  return v;
};

export const CHECKS: Record<string, CheckFn> = {
  /** g/mol of `formula`. */
  molarMass: (a) => molarMass(formulaArg(a, 'formula')),
  /** Number of significant figures in `value` (a string, so trailing zeros survive). */
  sigfigCount: (a) => {
    const r = countSigFigs(str(a, 'value'));
    if ('error' in r) throw new Error(r.error);
    return r.count;
  },
  /** `value` rounded to `n` significant figures (half up, DECISIONS D-012). */
  roundSigFigs: (a) => Number(roundToSigFigs(str(a, 'value'), num(a, 'n')).replace(' × 10^', 'e')),
  /** `value` in unit `from` expressed in unit `to` (SI prefixes; L = dm³). */
  convertUnit: (a) => convertUnit(num(a, 'value'), str(a, 'from'), str(a, 'to')),
  /** Amount left after time `t`: n0 × (1/2)^(t / halfLife). */
  remainingAmount: (a) => remainingAmount(num(a, 'n0'), num(a, 't'), num(a, 'halfLife')),
  /** Time for `n0` to fall to `n`. */
  elapsedTime: (a) => {
    const r = elapsedTime(num(a, 'n0'), num(a, 'n'), num(a, 'halfLife'));
    if (!r.ok) throw new Error(r.reasonTh);
    return r.value;
  },
  /** Number of half-lives in time `t`. */
  halfLivesElapsed: (a) => num(a, 't') / num(a, 'halfLife'),
  /** Neutrons = mass number − atomic number. */
  neutronCount: (a) => num(a, 'A') - num(a, 'Z'),
  /** Electrons in an atom or ion = Z − charge. */
  electronCount: (a) => num(a, 'Z') - num(a, 'charge'),
  /** ΔH from the chapter 3 bond table: args "A-B:n,…" for bonds broken and formed. */
  bondEnthalpy: (a) => {
    const list = (key: string): BondCount[] =>
      String(a[key] ?? '')
        .split(',')
        .filter((x) => x.trim())
        .map((x) => {
          const [bond, count] = x.split(':');
          return { bond: bond!.trim(), count: Number(count) };
        });
    const r = enthalpyFromBonds(list('broken'), list('formed'), BOND_ENERGIES);
    if (!r.ok) throw new Error(r.reasonTh);
    return r.value.deltaH;
  },
  /** Lattice energy from the other Born–Haber steps (kJ/mol). */
  bornHaberLatticeEnergy: (a) =>
    bornHaberLatticeEnergy({
      sublimation: num(a, 'sublimation'),
      halfDissociation: num(a, 'halfDissociation'),
      ionization: num(a, 'ionization'),
      electronAffinity: num(a, 'electronAffinity'),
      formation: num(a, 'formation'),
    }),
  /** Total valence electrons of a formula, ions included. */
  valenceElectrons: (a) => {
    const r = valenceElectronTotal(str(a, 'formula'));
    if (!r.ok) throw new Error(r.reasonTh);
    return r.value;
  },
};
