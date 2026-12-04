import { describe, expect, it } from 'vitest';
import { checkBalance } from '@/lib/chemistry-engine/equation/check';
import { balanceEquation } from '@/lib/chemistry-engine/equation/balance';
import { parseEquation } from '@/lib/chemistry-engine/equation/parse';
import { Fraction, nullSpace } from '@/lib/chemistry-engine/rational';

describe('Fraction (exact, always reduced)', () => {
  it('reduces and keeps the sign on the numerator', () => {
    const f = new Fraction(6n, -8n);
    expect([f.num, f.den]).toEqual([-3n, 4n]);
    expect(new Fraction(0n, 5n).den).toBe(1n);
    expect(() => new Fraction(1n, 0n)).toThrow();
  });
  it('adds, subtracts, multiplies and divides exactly', () => {
    const a = new Fraction(1n, 3n);
    const b = new Fraction(1n, 6n);
    expect(a.add(b).equals(new Fraction(1n, 2n))).toBe(true);
    expect(a.sub(b).equals(new Fraction(1n, 6n))).toBe(true);
    expect(a.mul(b).equals(new Fraction(1n, 18n))).toBe(true);
    expect(a.div(b).equals(new Fraction(2n))).toBe(true);
    expect(a.isZero()).toBe(false);
  });
});

describe('nullSpace', () => {
  it('finds the one direction of a rank-deficient matrix', () => {
    // x − 2y = 0, 2x − 4y = 0 → (2, 1)
    const F = (n: number) => new Fraction(BigInt(n));
    const ns = nullSpace([
      [F(1), F(-2)],
      [F(2), F(-4)],
    ]);
    expect(ns).toHaveLength(1);
    expect(ns[0]!.map((f) => f.toString())).toEqual(['2', '1']);
  });
  it('is empty for an invertible matrix', () => {
    const F = (n: number) => new Fraction(BigInt(n));
    expect(nullSpace([
      [F(1), F(0)],
      [F(0), F(1)],
    ])).toHaveLength(0);
  });
});

/** [equation, smallest whole-number coefficients] — every row checked by counting atoms and charge by hand. */
const CASES: [string, number[]][] = [
  ['H2 + O2 -> H2O', [2, 1, 2]],
  ['C3H8 + O2 -> CO2 + H2O', [1, 5, 3, 4]],
  ['Fe + O2 -> Fe2O3', [4, 3, 2]],
  ['CH4 + O2 -> CO2 + H2O', [1, 2, 1, 2]],
  ['N2 + H2 -> NH3', [1, 3, 2]],
  ['Al + O2 -> Al2O3', [4, 3, 2]],
  ['C2H6 + O2 -> CO2 + H2O', [2, 7, 4, 6]],
  ['C6H12O6 + O2 -> CO2 + H2O', [1, 6, 6, 6]],
  ['KClO3 -> KCl + O2', [2, 2, 3]],
  ['Na + H2O -> NaOH + H2', [2, 2, 2, 1]],
  ['Al + HCl -> AlCl3 + H2', [2, 6, 2, 3]],
  ['Fe2O3 + CO -> Fe + CO2', [1, 3, 2, 3]],
  ['CaCO3 -> CaO + CO2', [1, 1, 1]],
  ['H2O2 -> H2O + O2', [2, 2, 1]],
  ['Mg + O2 -> MgO', [2, 1, 2]],
  ['NaOH + H2SO4 -> Na2SO4 + H2O', [2, 1, 1, 2]],
  ['Ca(OH)2 + H3PO4 -> Ca3(PO4)2 + H2O', [3, 2, 1, 6]],
  ['C8H18 + O2 -> CO2 + H2O', [2, 25, 16, 18]],
  ['NH3 + O2 -> NO + H2O', [4, 5, 4, 6]],
  ['Cu + HNO3 -> Cu(NO3)2 + NO + H2O', [3, 8, 3, 2, 4]],
  ['KMnO4 + HCl -> KCl + MnCl2 + Cl2 + H2O', [2, 16, 2, 2, 5, 8]],
  ['MnO4^- + Fe^2+ + H^+ -> Mn^2+ + Fe^3+ + H2O', [1, 5, 8, 1, 5, 4]],
  ['Cr2O7^2- + Fe^2+ + H^+ -> Cr^3+ + Fe^3+ + H2O', [1, 6, 14, 2, 6, 7]],
  ['Zn + Cu^2+ -> Zn^2+ + Cu', [1, 1, 1, 1]],
  ['Ag^+ + Cl^- -> AgCl', [1, 1, 1]],
  ['Fe^3+ + OH^- -> Fe(OH)3', [1, 3, 1]],
  ['P4 + O2 -> P4O10', [1, 5, 1]],
  ['SO2 + O2 -> SO3', [2, 1, 2]],
  ['C2H5OH + O2 -> CO2 + H2O', [1, 3, 2, 3]],
  ['Pb(NO3)2 + KI -> PbI2 + KNO3', [1, 2, 1, 2]],
  ['BaCl2 + Na2SO4 -> BaSO4 + NaCl', [1, 1, 1, 2]],
  ['Fe + Cl2 -> FeCl3', [2, 3, 2]],
  ['NaHCO3 -> Na2CO3 + H2O + CO2', [2, 1, 1, 1]],
  ['CuSO4·5H2O -> CuSO4 + H2O', [1, 1, 5]],
  ['Al2(SO4)3 + Ca(OH)2 -> Al(OH)3 + CaSO4', [1, 3, 2, 3]],
  ['C4H10 + O2 -> CO2 + H2O', [2, 13, 8, 10]],
  ['Fe2O3 + H2 -> Fe + H2O', [1, 3, 2, 3]],
  ['Mg + HCl -> MgCl2 + H2', [1, 2, 1, 1]],
  ['NO2 + H2O -> HNO3 + NO', [3, 1, 2, 1]],
  ['Cl2 + OH^- -> Cl^- + ClO3^- + H2O', [3, 6, 5, 1, 3]],
  ['Cu + Ag^+ -> Cu^2+ + Ag', [1, 2, 1, 2]],
  ['H2S + O2 -> SO2 + H2O', [2, 3, 2, 2]],
  ['NH4+ + OH- -> NH3 + H2O', [1, 1, 1, 1]],
  ['N2(g) + H2(g) ⇌ NH3(g)', [1, 3, 2]],
];

describe('balanceEquation', () => {
  it.each(CASES)('%s', (text, expected) => {
    const p = parseEquation(text);
    if (!p.ok) throw new Error(p.error.messageTh);
    const r = balanceEquation(p.reactants, p.products);
    if (!r.ok) throw new Error(r.reasonTh);
    expect(r.coefficients).toEqual(expected);
    // Cross-check with the independent checker used for content.
    const n = p.reactants.length;
    const report = checkBalance({
      kind: 'chemical',
      arrow: p.arrow,
      reactants: p.reactants.map((s, i) => ({ ...s, coef: r.coefficients[i] })),
      products: p.products.map((s, i) => ({ ...s, coef: r.coefficients[n + i] })),
    });
    expect(report.balanced, JSON.stringify(report)).toBe(true);
  });

  it('has at least 40 equations', () => {
    expect(CASES.length).toBeGreaterThanOrEqual(40);
  });

  it('counts each element on both sides', () => {
    const p = parseEquation('C3H8 + O2 -> CO2 + H2O');
    if (!p.ok) throw new Error();
    const r = balanceEquation(p.reactants, p.products);
    expect(r.ok && r.table).toEqual([
      { element: 'C', left: 3, right: 3 },
      { element: 'H', left: 8, right: 8 },
      { element: 'O', left: 10, right: 10 },
    ]);
  });

  it('reports two independent reactions written as one', () => {
    const p = parseEquation('H2 + O2 -> H2O2 + H2O');
    if (!p.ok) throw new Error();
    const r = balanceEquation(p.reactants, p.products);
    expect(r.ok).toBe(false);
    expect(!r.ok && r.kind).toBe('multiple');
  });

  it('reports equations that cannot be balanced', () => {
    for (const text of ['NaCl -> Na2SO4', 'H2 -> O2', 'H2 + O2 -> H2O + Ne']) {
      const p = parseEquation(text);
      if (!p.ok) throw new Error(text);
      const r = balanceEquation(p.reactants, p.products);
      expect(!r.ok && r.kind, text).toBe('unbalanceable');
    }
  });

  it('refuses more than 10 species', () => {
    const p = parseEquation('H2 + O2 + N2 + Cl2 + F2 + C -> H2O + NH3 + HCl + HF + CO2');
    if (!p.ok) throw new Error();
    const r = balanceEquation(p.reactants, p.products);
    expect(!r.ok && r.kind).toBe('too-large');
  });
});

describe('parseEquation', () => {
  it('keeps states and the coefficients that were typed', () => {
    const p = parseEquation('2H2(g) + O2(g) -> 2H2O(l)');
    expect(p.ok).toBe(true);
    if (!p.ok) return;
    expect(p.reactants).toEqual([
      { formula: 'H2', coef: 2, state: 'g' },
      { formula: 'O2', coef: 1, state: 'g' },
    ]);
    expect(p.products).toEqual([{ formula: 'H2O', coef: 2, state: 'l' }]);
    expect(p.arrow).toBe('forward');
  });

  it('accepts → and ⇌ and reads ionic charges', () => {
    const p = parseEquation('Na+ + Cl- → NaCl');
    expect(p.ok && p.reactants.map((s) => s.formula)).toEqual(['Na+', 'Cl-']);
    const q = parseEquation('N2 + 3H2 <=> 2NH3');
    expect(q.ok && q.arrow).toBe('equilibrium');
    expect(parseEquation('H2+O2->H2O').ok).toBe(true);
  });

  it('rejects "=" and points at it, because = means a double bond in a formula', () => {
    const p = parseEquation('H2 + O2 = H2O');
    expect(p.ok).toBe(false);
    if (p.ok) return;
    expect(p.error.index).toBe(8);
    expect(p.error.messageTh).toMatch(/พันธะคู่/);
  });

  it('explains that a structural formula is not accepted when = sits between atoms (M.4 review)', () => {
    const p = parseEquation('CH2=CH2 + H2 -> C2H6');
    expect(p.ok).toBe(false);
    if (p.ok) return;
    expect(p.error.index).toBe(3);
    expect(p.error.messageTh).toMatch(/สูตรโครงสร้าง/);
  });

  it('reports a missing arrow, an empty side and a bad formula with its position', () => {
    expect(parseEquation('H2 + O2 H2O').ok).toBe(false);
    expect(parseEquation('-> H2O').ok).toBe(false);
    const bad = parseEquation('H2 + Xx2 -> H2O');
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.error.index).toBe(5);
    const empty = parseEquation('H2 + -> H2O');
    expect(empty.ok).toBe(false);
  });
});
