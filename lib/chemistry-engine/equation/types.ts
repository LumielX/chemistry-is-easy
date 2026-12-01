/** Structured chemical equations (PLAN §3.4). Content stores these; `\ce{}` is generated from them. */

export type State = 's' | 'l' | 'g' | 'aq';

export interface Species {
  /** Formula the parser reads, e.g. "Fe2(SO4)3", "MnO4^-", "e-". For organic equations: the molecular formula. */
  formula: string;
  /** Positive integer; defaults to 1. */
  coef?: number;
  state?: State;
  /** Organic equations: the condensed structural formula shown to readers, e.g. "CH3COOH". */
  display?: string;
}

export type NuclearParticle = 'alpha' | 'beta-' | 'beta+' | 'n' | 'p' | 'gamma';

export interface NuclearSpecies {
  /** An element symbol or a particle name. */
  symbol: string;
  /** Mass number. */
  A: number;
  /** Atomic number (charge number for particles, e.g. beta- = -1). */
  Z: number;
  coef?: number;
}

export type ChemEquation =
  | { kind: 'chemical' | 'organic'; reactants: Species[]; products: Species[]; arrow: 'forward' | 'equilibrium' }
  | { kind: 'nuclear'; reactants: NuclearSpecies[]; products: NuclearSpecies[]; arrow: 'forward' };

export interface BalanceReport {
  balanced: boolean;
  /** products − reactants, per element; only non-zero entries. */
  atomDiff: Record<string, number>;
  /** products − reactants. For nuclear equations: Z difference. */
  chargeDiff: number;
  problems: string[];
}
