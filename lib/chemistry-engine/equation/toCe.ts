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
  const arrow = eq.arrow === 'equilibrium' ? '<=>' : '->';
  if (eq.kind === 'nuclear') {
    return `${eq.reactants.map(nuclear).join(' + ')} ${arrow} ${eq.products.map(nuclear).join(' + ')}`;
  }
  const organic = eq.kind === 'organic';
  return `${eq.reactants.map((s) => chem(s, organic)).join(' + ')} ${arrow} ${eq.products.map((s) => chem(s, organic)).join(' + ')}`;
}
