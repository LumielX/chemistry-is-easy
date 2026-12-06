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
import { boilingPointElevation, freezingPointDepression } from './colligative';
import { CONC_UNIT_TH, convertConcentration, dilution, massToPrepare, molality, type ConcUnit } from './concentration';
import { molecularFormula } from './empirical';
import { combinedGasLaw, grahamRateRatio, partialPressures, solveIdealGas, type GasKey } from './gas';
import { balanceEquation } from './equation/balance';
import { parseEquation } from './equation/parse';
import {
  averageAtomicMass,
  gasVolumeAtSTP,
  massFromMoles,
  molesFromGasVolume,
  molarMassOf,
  molesFromMass,
  molesFromParticles,
  particlesFromMoles,
  percentByMass,
} from './mole';
import { elapsedTime, remainingAmount } from './nuclear';
import { averageRate } from './rate';
import { oxidationStates } from './oxidation';
import { cellPotential } from './cell';
import { polymerize } from './polymer';
import { neutralizerDose } from './treatment';
import { SCENARIOS } from './data/treatment-scenarios';
import { molecularFormula as organicFormula, parseStructureSpec, validateStructure } from './organic/structure';
import { solvePH, type AcidBaseKind, type AcidBaseSpecies } from './acid-base';
import { combineK, reactionQuotient, solveEquilibrium } from './equilibrium';
import type { ChemEquation } from './equation/types';
import type { Result } from './result';
import { limitingReagent, percentYield } from './stoichiometry';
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
const unwrap = (r: Result<number>): number => {
  if (!r.ok) throw new Error(r.reasonTh);
  return r.value;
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
  /** Chapter 4 (curriculum constants 6.02 × 10²³ and 22.4 dm³/mol at STP). */
  particlesFromMoles: (a) => particlesFromMoles(num(a, 'mol')),
  molesFromParticles: (a) => molesFromParticles(num(a, 'particles')),
  gasVolumeAtSTP: (a) => gasVolumeAtSTP(num(a, 'mol')),
  molesFromGasVolume: (a) => molesFromGasVolume(num(a, 'volume')),
  molesFromMass: (a) => unwrap(molesFromMass(num(a, 'mass'), str(a, 'formula'))),
  massFromMoles: (a) => unwrap(massFromMoles(num(a, 'mol'), str(a, 'formula'))),
  percentByMass: (a) => unwrap(percentByMass(str(a, 'formula'), str(a, 'element'))),
  /** args isotopes: "mass:abundance%,…", e.g. "35:75,37:25". */
  averageAtomicMass: (a) =>
    unwrap(
      averageAtomicMass(
        str(a, 'isotopes')
          .split(',')
          .map((x) => {
            const [mass, abundance] = x.split(':');
            return { mass: Number(mass), abundancePercent: Number(abundance) };
          }),
      ),
    ),
  /** n in (empirical formula)n. */
  molecularFormulaN: (a) => {
    const r = molecularFormula(str(a, 'empirical'), num(a, 'molarMass'));
    if (!r.ok) throw new Error(r.reasonTh);
    return r.value.n;
  },
  /** Chapter 5. c1V1 = c2V2: give any three of c1, v1, c2, v2; returns the missing one. */
  dilution: (a) => {
    const pick = (k: string) => (a[k] === undefined ? undefined : num(a, k));
    const r = dilution({ c1: pick('c1'), v1: pick('v1'), c2: pick('c2'), v2: pick('v2') });
    if (!r.ok) throw new Error(r.reasonTh);
    const missing = (['c1', 'v1', 'c2', 'v2'] as const).find((k) => a[k] === undefined)!;
    return r.value[missing];
  },
  /** Grams of solute for `volume` dm³ of a `conc` mol/dm³ solution. */
  massToPrepare: (a) => unwrap(massToPrepare(num(a, 'conc'), num(a, 'volume'), str(a, 'formula'))),
  /** mol/kg from the solute's mass (g) and formula and the solvent's mass (g). */
  molality: (a) => {
    const mol = unwrap(molesFromMass(num(a, 'mass'), str(a, 'formula')));
    return unwrap(molality(mol, num(a, 'solventMass') / 1000));
  },
  /** args: value, from, to, and any of molarMass, solutionDensity, solventMolarMass, soluteDensity. */
  convertConcentration: (a) => {
    const opt = (k: string) => (a[k] === undefined ? undefined : num(a, k));
    const unit = (k: string): ConcUnit => {
      const u = str(a, k);
      if (!(u in CONC_UNIT_TH)) throw new Error(`check arg "${k}": unknown concentration unit "${u}"`);
      return u as ConcUnit;
    };
    return unwrap(
      convertConcentration(num(a, 'value'), unit('from'), unit('to'), {
        molarMass: opt('molarMass'),
        solutionDensity: opt('solutionDensity'),
        solventMolarMass: opt('solventMolarMass'),
        soluteDensity: opt('soluteDensity'),
      }),
    );
  },
  /** ΔTb (°C) for a molecular solute: args solvent (id in data/solvents.ts), molality. */
  boilingPointElevation: (a) => {
    const r = boilingPointElevation(str(a, 'solvent'), num(a, 'molality'));
    if (!r.ok) throw new Error(r.reasonTh);
    return r.value.deltaT;
  },
  /** ΔTf (°C, positive) for a molecular solute. */
  freezingPointDepression: (a) => {
    const r = freezingPointDepression(str(a, 'solvent'), num(a, 'molality'));
    if (!r.ok) throw new Error(r.reasonTh);
    return r.value.deltaT;
  },
  /** Boiling point of the solution (°C). */
  solutionBoilingPoint: (a) => {
    const r = boilingPointElevation(str(a, 'solvent'), num(a, 'molality'));
    if (!r.ok) throw new Error(r.reasonTh);
    return r.value.newTemperature;
  },
  /** Freezing point of the solution (°C). */
  solutionFreezingPoint: (a) => {
    const r = freezingPointDepression(str(a, 'solvent'), num(a, 'molality'));
    if (!r.ok) throw new Error(r.reasonTh);
    return r.value.newTemperature;
  },
  /** Chapter 6. Smallest whole-number coefficient of species `index` (reactants first) in `equation`. */
  balanceCoefficient: (a) => balanced(str(a, 'equation')).coefficients[num(a, 'index')]!,
  /** Index of the limiting reactant, from reactant masses "g1,g2,…". */
  limitingReagentIndex: (a) => limitingFromMasses(a).result.limitingIndex,
  /** Grams of product `product` (index among products) the limiting reactant can make. */
  theoreticalYieldMass: (a) => {
    const { eq, result } = limitingFromMasses(a);
    const i = num(a, 'product');
    return result.productMol[i]! * unwrap(molarMassOf(eq.products[i]!.formula));
  },
  percentYield: (a) => unwrap(percentYield(num(a, 'actual'), num(a, 'theoretical'))),
  /** Chapter 7. PV = nRT (atm, dm³, mol, K): give three of P, V, n, T and `unknown`. */
  idealGas: (a) => {
    const u = gasKey(a, 'unknown');
    const known = Object.fromEntries((['P', 'V', 'n', 'T'] as const).filter((k) => k !== u && a[k] !== undefined).map((k) => [k, num(a, k)]));
    return unwrap(solveIdealGas(known, u));
  },
  /** P₁V₁/(n₁T₁) = P₂V₂/(n₂T₂): P1 V1 n1 T1 and three of P2 V2 n2 T2. */
  combinedGas: (a) => {
    const u = gasKey(a, 'unknown');
    const s2 = Object.fromEntries((['P', 'V', 'n', 'T'] as const).filter((k) => k !== u && a[`${k}2`] !== undefined).map((k) => [k, num(a, `${k}2`)]));
    return unwrap(combinedGasLaw({ P: num(a, 'P1'), V: num(a, 'V1'), n: num(a, 'n1'), T: num(a, 'T1') }, s2, u));
  },
  /** Partial pressure of gas `index` from the total and moles "n1,n2,…". */
  partialPressure: (a) => partialPressures(num(a, 'total'), str(a, 'moles').split(',').map(Number))[num(a, 'index')]!,
  /** rate₁ / rate₂ = √(M₂ / M₁). */
  grahamRatio: (a) => grahamRateRatio(num(a, 'm1'), num(a, 'm2')),
  /** |c2 − c1| ÷ (t2 − t1) ÷ coefficient (coefficient defaults to 1). */
  averageRate: (a) =>
    unwrap(averageRate(num(a, 'c1'), num(a, 'c2'), num(a, 't1'), num(a, 't2'), a.coefficient === undefined ? 1 : num(a, 'coefficient'))),
  /** K (or Q) from equilibrium concentrations: equation "H2(g) + I2(g) <=> 2HI(g)", conc "H2=0.1,I2=0.2,HI=0.4". */
  equilibriumConstant: (a) => reactionQuotient(equationArg(a, 'equation'), concArg(a, 'conc')),
  /** Equilibrium concentration of `species` from K and initial concentrations ("H2=1,I2=1"; missing = 0). */
  equilibriumConcentration: (a) => {
    const r = solveEquilibrium(equationArg(a, 'equation'), num(a, 'K'), concArg(a, 'initial'));
    if (!r.ok) throw new Error(r.reasonTh);
    const v = r.conc[str(a, 'species')];
    if (v === undefined) throw new Error(`check arg "species": ${str(a, 'species')} is not in the K expression`);
    return v;
  },
  /** K of an overall reaction: steps "K:factor:reversed(0|1)" separated by commas, e.g. "4:2:0,2:1:1". */
  combineK: (a) =>
    combineK(
      str(a, 'steps')
        .split(',')
        .map((t) => {
          const [K, factor, rev] = t.split(':').map(Number);
          if (![K, factor, rev].every(Number.isFinite)) throw new Error(`check arg "steps": bad step "${t}"`);
          return { K: K!, factor: factor!, reversed: rev === 1 };
        }),
    ),
  /** pH of one species: kind strong-acid | strong-base | weak-acid | weak-base, c, K (weak only). */
  pH: (a) => phOf(a).pH,
  /** pOH = 14 − pH (Kw = 1.0e-14). */
  pOH: (a) => -Math.log10(phOf(a).oh),
  /** Percent ionization of one species. */
  percentIonization: (a) => {
    const v = phOf(a).percentIonization;
    if (v === undefined) throw new Error('percentIonization needs one species with c > 0');
    return v;
  },
  /** cm³ of titrant: ca × va ÷ ct (1 : 1). */
  equivalenceVolume: (a) => (num(a, 'ca') * num(a, 'va')) / num(a, 'ct'),
  /** Unknown concentration from a titration: ct × vt ÷ va (1 : 1, or × ratio = mol analyte per mol titrant). */
  unknownConcentration: (a) => ((num(a, 'ct') * num(a, 'vt')) / num(a, 'va')) * (a.ratio === undefined ? 1 : num(a, 'ratio')),
  /** Oxidation number of `element` in `formula` (the first entry when an element sits in two ions). */
  oxidationState: (a) => {
    const r = oxidationStates(str(a, 'formula'));
    if (!r.ok) throw new Error(r.reasonTh);
    const x = r.value.find((s) => s.symbol === str(a, 'element'));
    if (!x) throw new Error(`check arg "element": ${str(a, 'element')} not in ${str(a, 'formula')}`);
    return x.state;
  },
  /** E°cell = E°(cathode) − E°(anode), half-cell ids from data/reduction-potentials.ts. */
  cellPotential: (a) => {
    const r = cellPotential(str(a, 'cathode'), str(a, 'anode'));
    if (!r.ok) throw new Error(r.reasonTh);
    return r.value.eCell;
  },
  /** Molar mass of n repeat units (end groups ignored, D-028). args: monomers ("id" or "id+id" from data/monomers.ts), n. */
  polymerMolarMass: (a) => {
    const r = polymerize(str(a, 'monomers').split('+'), num(a, 'n'));
    if (!r.ok) throw new Error(r.reasonTh);
    return r.value.molarMass;
  },
  /** Grams of base to bring a treatment scenario to a pH (D-029). args: scenario, reagent (NaOH | CaOH2), pH. */
  neutralizerMass: (a) => {
    const s = SCENARIOS.find((x) => x.id === str(a, 'scenario'));
    if (!s) throw new Error(`check arg "scenario": ${str(a, 'scenario')}`);
    const r = neutralizerDose(s, str(a, 'reagent'), num(a, 'pH'));
    if (!r.ok) throw new Error(r.reasonTh);
    return r.value.massG;
  },
  /** Small molecules lost for n repeat units, counted per repeat unit (D-028). args: monomers, n. */
  byproductCount: (a) => {
    const r = polymerize(str(a, 'monomers').split('+'), num(a, 'n'));
    if (!r.ok) throw new Error(r.reasonTh);
    return r.value.byproductCount;
  },
  /** Number of repeat units in a chain of molar mass `mass` (g/mol). args: monomers, mass. */
  repeatUnitCount: (a) => {
    const r = polymerize(str(a, 'monomers').split('+'), 2);
    if (!r.ok) throw new Error(r.reasonTh);
    return num(a, 'mass') / r.value.repeatUnitMass;
  },
  /** Molar mass of an organic structure written as a spec (organic/structure.ts parseStructureSpec), e.g. "C2 COO-2". */
  organicMolarMass: (a) => {
    const s = parseStructureSpec(str(a, 'structure'));
    if (!s.ok) throw new Error(s.reasonTh);
    const v = validateStructure(s.value);
    if (!v.ok) throw new Error(v.reasonTh);
    return molarMass(formulaArg({ f: organicFormula(v.value) }, 'f'));
  },
};

function phOf(a: Record<string, number | string>) {
  const kind = str(a, 'kind');
  if (!['strong-acid', 'strong-base', 'weak-acid', 'weak-base'].includes(kind)) throw new Error(`check arg "kind": ${kind}`);
  const s: AcidBaseSpecies = { kind: kind as AcidBaseKind, c: num(a, 'c'), ...(a.K === undefined ? {} : { K: num(a, 'K') }) };
  const r = solvePH([s]);
  if (!r.ok) throw new Error(r.reasonTh);
  return r.value;
}

function equationArg(a: Record<string, number | string>, key: string): ChemEquation {
  const r = parseEquation(str(a, key));
  if (!r.ok) throw new Error(`check arg "${key}": ${r.error.messageTh}`);
  return { kind: 'chemical', reactants: r.reactants, products: r.products, arrow: r.arrow };
}

function concArg(a: Record<string, number | string>, key: string): Record<string, number> {
  const out: Record<string, number> = {};
  const text = str(a, key).trim();
  if (!text) return out;
  for (const part of text.split(',')) {
    const [k, v] = part.split('=');
    const n = Number(v);
    if (!k || !Number.isFinite(n)) throw new Error(`check arg "${key}": bad entry "${part}"`);
    out[k.trim()] = n;
  }
  return out;
}

function gasKey(a: Record<string, number | string>, key: string): GasKey {
  const u = str(a, key);
  if (!['P', 'V', 'n', 'T'].includes(u)) throw new Error(`check arg "${key}" must be P, V, n or T`);
  return u as GasKey;
}

/** Parses and balances an equation for a check; throws with the reason if it cannot. */
function balanced(text: string) {
  const p = parseEquation(text);
  if (!p.ok) throw new Error(`check equation: ${p.error.messageTh}`);
  const r = balanceEquation(p.reactants, p.products);
  if (!r.ok) throw new Error(`check equation: ${r.reasonTh}`);
  const n = p.reactants.length;
  return {
    coefficients: r.coefficients,
    eq: {
      reactants: p.reactants.map((s, i) => ({ ...s, coef: r.coefficients[i] })),
      products: p.products.map((s, i) => ({ ...s, coef: r.coefficients[n + i] })),
    },
  };
}

function limitingFromMasses(a: Record<string, number | string>) {
  const { eq } = balanced(str(a, 'equation'));
  const masses = str(a, 'masses').split(',').map(Number);
  if (masses.length !== eq.reactants.length || masses.some((m) => !(m > 0))) throw new Error('check arg "masses": one positive mass per reactant');
  const mol = eq.reactants.map((s, i) => unwrap(molesFromMass(masses[i]!, s.formula)));
  return { eq, result: limitingReagent(eq, mol) };
}
