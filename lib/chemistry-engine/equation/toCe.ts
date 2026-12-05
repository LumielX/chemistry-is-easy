import type { ChemEquation, NuclearSpecies, Species } from './types';

const coef = (k: number | undefined) => (k && k !== 1 ? String(k) : '');

const NUCLEAR_SYMBOL: Record<string, string> = { alpha: 'He', 'beta-': 'e', 'beta+': 'e', n: 'n', p: 'p', gamma: '\\gamma' };

function chem(s: Species, organic: boolean): string {
  const f = organic && s.display ? s.display : s.formula;
  return `${coef(s.coef)}${f}${s.state ? `(${s.state})` : ''}`;
}

function nuclear(s: NuclearSpecies): string {
  return `${coef(s.coef)}^{${s.A}}_{${s.Z}}${NUCLEAR_SYMBOL[s.symbol] ?? s.symbol}`;
}

/** The mhchem source for an equation, without the surrounding `\ce{}`. */
export function toCe(eq: ChemEquation): string {
  if (eq.kind === 'polymer') {
    const n = (s: Species) => `${coef(s.coef)}n ${s.display ?? s.formula}`;
    // \bond{-}: a plain '-' before ']' would be read by mhchem as a negative charge.
    const unit = `[\\bond{-}${eq.repeatUnit.display ?? eq.repeatUnit.formula}\\bond{-}]_{n}`;
    return `${eq.monomers.map(n).join(' + ')} -> ${unit}${eq.byproduct ? ` + ${n(eq.byproduct)}` : ''}`;
  }
  const arrow = eq.arrow === 'equilibrium' ? '<=>' : '->';
  if (eq.kind === 'nuclear') {
    return `${eq.reactants.map(nuclear).join(' + ')} ${arrow} ${eq.products.map(nuclear).join(' + ')}`;
  }
  const organic = eq.kind === 'organic';
  return `${eq.reactants.map((s) => chem(s, organic)).join(' + ')} ${arrow} ${eq.products.map((s) => chem(s, organic)).join(' + ')}`;
}
