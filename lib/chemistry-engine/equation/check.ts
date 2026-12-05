import { ELEMENT_BY_SYMBOL } from '../data/elements';
import { parseFormula } from '../formula/parse';
import type { BalanceReport, ChemEquation, NuclearParticle, NuclearSpecies, Species } from './types';

export const PARTICLES: Record<NuclearParticle, { A: number; Z: number }> = {
  alpha: { A: 4, Z: 2 },
  'beta-': { A: 0, Z: -1 },
  'beta+': { A: 0, Z: 1 },
  n: { A: 1, Z: 0 },
  p: { A: 1, Z: 1 },
  gamma: { A: 0, Z: 0 },
};

function coefOf(c: number | undefined, label: string, problems: string[]): number {
  const k = c ?? 1;
  if (!Number.isInteger(k) || k < 1) problems.push(`${label}: coefficient must be a positive integer, got ${k}`);
  return k;
}

function sameCounts(a: Record<string, number>, b: Record<string, number>): boolean {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of keys) if ((a[k] ?? 0) !== (b[k] ?? 0)) return false;
  return true;
}

/** Bond marks in a condensed or repeat-unit formula (CH2=CH2, CH2-CH2) are not atoms. */
const withoutBonds = (s: string) => s.replace(/[-=≡#]/g, '');

function tallyChemical(side: Species[], sign: 1 | -1, organic: boolean, atoms: Record<string, number>, problems: string[]): number {
  let charge = 0;
  for (const s of side) {
    const k = coefOf(s.coef, s.formula, problems);
    const r = parseFormula(s.formula);
    if (!r.ok) {
      problems.push(`${s.formula}: ${r.error.messageTh}`);
      continue;
    }
    if (organic && s.display !== undefined) {
      const d = parseFormula(withoutBonds(s.display));
      if (!d.ok) problems.push(`${s.display}: ${d.error.messageTh}`);
      else if (!sameCounts(d.value.counts, r.value.counts) || d.value.charge !== r.value.charge) {
        problems.push(`${s.display} does not match molecular formula ${s.formula}`);
      }
    }
    for (const [el, n] of Object.entries(r.value.counts)) atoms[el] = (atoms[el] ?? 0) + sign * k * n;
    charge += sign * k * r.value.charge;
  }
  return charge;
}

function tallyNuclear(side: NuclearSpecies[], sign: 1 | -1, problems: string[]): { A: number; Z: number } {
  let A = 0;
  let Z = 0;
  for (const s of side) {
    const k = coefOf(s.coef, s.symbol, problems);
    const particle = PARTICLES[s.symbol as NuclearParticle];
    if (particle) {
      if (particle.A !== s.A || particle.Z !== s.Z) problems.push(`${s.symbol}: expected A=${particle.A}, Z=${particle.Z}`);
    } else {
      const el = ELEMENT_BY_SYMBOL.get(s.symbol);
      if (!el) problems.push(`${s.symbol}: unknown element or particle`);
      else if (el.z !== s.Z) problems.push(`${s.symbol}: atomic number is ${el.z}, got Z=${s.Z}`);
      if (!Number.isInteger(s.A) || s.A < s.Z) problems.push(`${s.symbol}: mass number ${s.A} is impossible`);
    }
    A += sign * k * s.A;
    Z += sign * k * s.Z;
  }
  return { A, Z };
}

/** Checks that atoms (or A and Z, for nuclear equations) and charge balance. Never throws. */
export function checkBalance(eq: ChemEquation): BalanceReport {
  const problems: string[] = [];
  if (eq.kind !== 'polymer' && (eq.reactants.length === 0 || eq.products.length === 0)) problems.push('equation needs reactants and products');

  if (eq.kind === 'nuclear') {
    const r = tallyNuclear(eq.reactants, -1, problems);
    const p = tallyNuclear(eq.products, 1, problems);
    const dA = r.A + p.A;
    const dZ = r.Z + p.Z;
    if (dA !== 0) problems.push(`mass number differs by ${dA}`);
    return { balanced: problems.length === 0 && dA === 0 && dZ === 0, atomDiff: {}, chargeDiff: dZ, problems };
  }

  if (eq.kind === 'polymer') {
    const atoms: Record<string, number> = {};
    const products = eq.byproduct ? [{ ...eq.repeatUnit, coef: 1 }, eq.byproduct] : [{ ...eq.repeatUnit, coef: 1 }];
    if (eq.monomers.length === 0) problems.push('polymer equation needs monomers');
    const charge = tallyChemical(eq.monomers, -1, true, atoms, problems) + tallyChemical(products, 1, true, atoms, problems);
    const atomDiff = Object.fromEntries(Object.entries(atoms).filter(([, n]) => n !== 0));
    return { balanced: problems.length === 0 && Object.keys(atomDiff).length === 0 && charge === 0, atomDiff, chargeDiff: charge, problems };
  }

  const atoms: Record<string, number> = {};
  const organic = eq.kind === 'organic';
  const charge = tallyChemical(eq.reactants, -1, organic, atoms, problems) + tallyChemical(eq.products, 1, organic, atoms, problems);
  const atomDiff = Object.fromEntries(Object.entries(atoms).filter(([, n]) => n !== 0));
  return {
    balanced: problems.length === 0 && Object.keys(atomDiff).length === 0 && charge === 0,
    atomDiff,
    chargeDiff: charge,
    problems,
  };
}
