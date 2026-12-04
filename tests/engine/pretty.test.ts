import { describe, expect, it } from 'vitest';
import { prettyFormula } from '@/lib/chemistry-engine/formula/pretty';
import { USUAL_ION_CHARGE } from '@/lib/chemistry-engine/periodic';

describe('prettyFormula (one shared formatter, M.4 review)', () => {
  it.each([
    ['H2O', 'H₂O'],
    ['C6H12O6', 'C₆H₁₂O₆'],
    ['Ca3(PO4)2', 'Ca₃(PO₄)₂'],
    ['CuSO4·5H2O', 'CuSO₄·5H₂O'],
    ['Na2CO3·10H2O', 'Na₂CO₃·10H₂O'],
    ['CuSO4*5H2O', 'CuSO₄·5H₂O'],
    ['SO4^2-', 'SO₄²⁻'],
    ['Fe^3+', 'Fe³⁺'],
    ['MnO4^-', 'MnO₄⁻'],
    ['NH4+', 'NH₄⁺'],
    ['Cl-', 'Cl⁻'],
    ['[Cu(NH3)4]^2+', '[Cu(NH₃)₄]²⁺'],
    ['e-', 'e⁻'],
  ])('%s → %s', (input, expected) => {
    expect(prettyFormula(input)).toBe(expected);
  });
});

describe('USUAL_ION_CHARGE (one table instead of three copies)', () => {
  it('gives the usual ion charge of the main groups', () => {
    expect(USUAL_ION_CHARGE).toEqual({ 1: 1, 2: 2, 13: 3, 15: -3, 16: -2, 17: -1 });
  });
});
