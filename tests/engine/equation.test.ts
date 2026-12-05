import { describe, expect, it } from 'vitest';
import { checkBalance } from '@/lib/chemistry-engine/equation/check';
import { toCe } from '@/lib/chemistry-engine/equation/toCe';
import type { ChemEquation } from '@/lib/chemistry-engine/equation/types';

const water: ChemEquation = {
  kind: 'chemical',
  reactants: [
    { formula: 'H2', coef: 2, state: 'g' },
    { formula: 'O2', state: 'g' },
  ],
  products: [{ formula: 'H2O', coef: 2, state: 'l' }],
  arrow: 'forward',
};

describe('checkBalance — chemical', () => {
  it('accepts a balanced equation', () => {
    expect(checkBalance(water)).toEqual({ balanced: true, atomDiff: {}, chargeDiff: 0, problems: [] });
  });

  it('reports the element that does not balance (products minus reactants)', () => {
    const r = checkBalance({ ...water, reactants: [{ formula: 'H2' }, { formula: 'O2' }], products: [{ formula: 'H2O' }] });
    expect(r.balanced).toBe(false);
    expect(r.atomDiff).toEqual({ O: -1 });
  });

  it('checks charge in a net ionic equation', () => {
    const r = checkBalance({
      kind: 'chemical',
      reactants: [{ formula: 'Ag+', state: 'aq' }, { formula: 'Cl-', state: 'aq' }],
      products: [{ formula: 'AgCl', state: 's' }],
      arrow: 'forward',
    });
    expect(r.balanced).toBe(true);
  });

  it('catches atoms balanced but charge not', () => {
    const r = checkBalance({
      kind: 'chemical',
      reactants: [{ formula: 'Cu' }, { formula: 'Ag+' }],
      products: [{ formula: 'Cu^2+' }, { formula: 'Ag' }],
      arrow: 'forward',
    });
    expect(r.atomDiff).toEqual({});
    expect(r.chargeDiff).toBe(1);
    expect(r.balanced).toBe(false);
  });

  it('accepts a balanced redox equation with electrons and ions', () => {
    const r = checkBalance({
      kind: 'chemical',
      reactants: [{ formula: 'MnO4^-' }, { formula: 'H+', coef: 8 }, { formula: 'e-', coef: 5 }],
      products: [{ formula: 'Mn^2+' }, { formula: 'H2O', coef: 4 }],
      arrow: 'forward',
    });
    expect(r.balanced).toBe(true);
  });

  it('reports an unparseable formula as a problem instead of throwing', () => {
    const r = checkBalance({ kind: 'chemical', reactants: [{ formula: 'Xq' }], products: [{ formula: 'H2' }], arrow: 'forward' });
    expect(r.balanced).toBe(false);
    expect(r.problems[0]).toMatch(/Xq/);
  });

  it('rejects a non-positive or non-integer coefficient', () => {
    expect(checkBalance({ ...water, products: [{ formula: 'H2O', coef: 0 }] }).problems.length).toBeGreaterThan(0);
    expect(checkBalance({ ...water, products: [{ formula: 'H2O', coef: 1.5 }] }).problems.length).toBeGreaterThan(0);
  });
});

describe('checkBalance — organic', () => {
  const esterification: ChemEquation = {
    kind: 'organic',
    reactants: [
      { formula: 'C2H4O2', display: 'CH3COOH' },
      { formula: 'C2H6O', display: 'CH3CH2OH' },
    ],
    products: [
      { formula: 'C4H8O2', display: 'CH3COOCH2CH3' },
      { formula: 'H2O', display: 'H2O' },
    ],
    arrow: 'equilibrium',
  };

  it('balances on molecular formulas', () => {
    expect(checkBalance(esterification).balanced).toBe(true);
  });

  it('flags a condensed formula that does not match its molecular formula', () => {
    const wrong: ChemEquation = {
      ...esterification,
      reactants: [{ formula: 'C2H4O2', display: 'CH3CH2COOH' }, esterification.reactants[1]!],
    } as ChemEquation;
    const r = checkBalance(wrong);
    expect(r.balanced).toBe(false);
    expect(r.problems.join(' ')).toMatch(/CH3CH2COOH/);
  });
});

describe('checkBalance — nuclear', () => {
  it('balances mass number and atomic number for alpha decay', () => {
    const r = checkBalance({
      kind: 'nuclear',
      reactants: [{ symbol: 'U', A: 238, Z: 92 }],
      products: [{ symbol: 'Th', A: 234, Z: 90 }, { symbol: 'alpha', A: 4, Z: 2 }],
      arrow: 'forward',
    });
    expect(r.balanced).toBe(true);
  });

  it('balances beta-minus decay', () => {
    expect(
      checkBalance({
        kind: 'nuclear',
        reactants: [{ symbol: 'C', A: 14, Z: 6 }],
        products: [{ symbol: 'N', A: 14, Z: 7 }, { symbol: 'beta-', A: 0, Z: -1 }],
        arrow: 'forward',
      }).balanced,
    ).toBe(true);
  });

  it('flags a symbol whose Z is wrong', () => {
    const r = checkBalance({
      kind: 'nuclear',
      reactants: [{ symbol: 'U', A: 238, Z: 91 }],
      products: [{ symbol: 'Th', A: 234, Z: 89 }, { symbol: 'alpha', A: 4, Z: 2 }],
      arrow: 'forward',
    });
    expect(r.balanced).toBe(false);
    expect(r.problems.join(' ')).toMatch(/U/);
  });

  it('flags a particle with the wrong A or Z', () => {
    const r = checkBalance({
      kind: 'nuclear',
      reactants: [{ symbol: 'U', A: 238, Z: 92 }],
      products: [{ symbol: 'Th', A: 234, Z: 90 }, { symbol: 'alpha', A: 4, Z: 1 }],
      arrow: 'forward',
    });
    expect(r.problems.join(' ')).toMatch(/alpha/);
  });
});

describe('toCe', () => {
  it('writes states and coefficients for mhchem', () => {
    expect(toCe(water)).toBe('2H2(g) + O2(g) -> 2H2O(l)');
  });

  it('uses the equilibrium arrow and the condensed formula for organic equations', () => {
    expect(
      toCe({
        kind: 'organic',
        reactants: [{ formula: 'C2H4O2', display: 'CH3COOH' }, { formula: 'C2H6O', display: 'CH3CH2OH' }],
        products: [{ formula: 'C4H8O2', display: 'CH3COOCH2CH3' }, { formula: 'H2O' }],
        arrow: 'equilibrium',
      }),
    ).toBe('CH3COOH + CH3CH2OH <=> CH3COOCH2CH3 + H2O');
  });

  it('writes nuclear symbols with mass and atomic numbers', () => {
    expect(
      toCe({
        kind: 'nuclear',
        reactants: [{ symbol: 'U', A: 238, Z: 92 }],
        products: [{ symbol: 'Th', A: 234, Z: 90 }, { symbol: 'alpha', A: 4, Z: 2 }],
        arrow: 'forward',
      }),
    ).toBe('^{238}_{92}U -> ^{234}_{90}Th + ^{4}_{2}He');
  });

  it('writes ions in mhchem charge form', () => {
    expect(
      toCe({ kind: 'chemical', reactants: [{ formula: 'Fe^3+', state: 'aq' }, { formula: 'e-' }], products: [{ formula: 'Fe^2+', state: 'aq' }], arrow: 'forward' }),
    ).toBe('Fe^3+(aq) + e- -> Fe^2+(aq)');
  });
});

describe('polymer equations (PLAN §3.4: balance per repeat unit, end groups not counted)', () => {
  const polyethene: ChemEquation = {
    kind: 'polymer',
    monomers: [{ formula: 'C2H4', display: 'CH2=CH2' }],
    repeatUnit: { formula: 'C2H4', display: 'CH2-CH2' },
    arrow: 'forward',
  };
  // Nylon-6,6 from hexanedioic acid and hexane-1,6-diamine: 2 H2O per repeat unit by this convention.
  const nylon: ChemEquation = {
    kind: 'polymer',
    monomers: [
      { formula: 'C6H10O4', display: 'HOOC(CH2)4COOH' },
      { formula: 'C6H16N2', display: 'H2N(CH2)6NH2' },
    ],
    repeatUnit: { formula: 'C12H22N2O2', display: 'CO(CH2)4CONH(CH2)6NH' },
    byproduct: { formula: 'H2O', coef: 2 },
    arrow: 'forward',
  };

  it('n CH2=CH2 → (CH2–CH2)n balances', () => {
    expect(checkBalance(polyethene)).toMatchObject({ balanced: true, atomDiff: {}, problems: [] });
  });

  it('nylon-6,6 balances with 2 H2O per repeat unit, and not with 1', () => {
    expect(checkBalance(nylon).balanced).toBe(true);
    const one = checkBalance({ ...nylon, byproduct: { formula: 'H2O' } });
    expect(one.balanced).toBe(false);
    expect(one.atomDiff).toEqual({ H: -2, O: -1 });
  });

  it('a wrong repeat unit is not balanced', () => {
    expect(checkBalance({ ...polyethene, repeatUnit: { formula: 'C2H6', display: 'CH3-CH3' } }).balanced).toBe(false);
  });

  it('a display that does not match its formula is a problem (bond marks are ignored)', () => {
    const r = checkBalance({ ...polyethene, repeatUnit: { formula: 'C2H4', display: 'CH2-CH3' } });
    expect(r.balanced).toBe(false);
    expect(r.problems.join(' ')).toMatch(/does not match/);
  });

  it('toCe writes n before each monomer and the repeat unit in brackets with subscript n (end bonds as \bond{-})', () => {
    expect(toCe(polyethene)).toBe(String.raw`n CH2=CH2 -> [\bond{-}CH2-CH2\bond{-}]_{n}`);
    expect(toCe(nylon)).toBe(String.raw`n HOOC(CH2)4COOH + n H2N(CH2)6NH2 -> [\bond{-}CO(CH2)4CONH(CH2)6NH\bond{-}]_{n} + 2n H2O`);
  });
});
