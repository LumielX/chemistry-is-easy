import { describe, expect, it } from 'vitest';
import { BALANCER_PRESETS, balanceText, prettySpecies } from '@/lib/simulators/equation-balancer';

describe('equation-balancer', () => {
  it('balances a typed equation and counts atoms element by element', () => {
    const r = balanceText('C3H8 + O2 -> CO2 + H2O');
    expect(r.kind).toBe('balanced');
    if (r.kind !== 'balanced') return;
    expect(r.equation).toBe('C₃H₈ + 5O₂ → 3CO₂ + 4H₂O');
    expect(r.table).toEqual([
      { element: 'C', left: 3, right: 3 },
      { element: 'H', left: 8, right: 8 },
      { element: 'O', left: 10, right: 10 },
    ]);
    expect(r.summary).toMatch(/H 8 = 8/);
  });

  it('shows ionic charges and checks the charge too', () => {
    const r = balanceText('MnO4^- + Fe^2+ + H^+ -> Mn^2+ + Fe^3+ + H2O');
    expect(r.kind).toBe('balanced');
    if (r.kind !== 'balanced') return;
    expect(r.equation).toBe('MnO₄⁻ + 5Fe²⁺ + 8H⁺ → Mn²⁺ + 5Fe³⁺ + 4H₂O');
    expect(r.charge).toEqual({ left: 17, right: 17 });
  });

  it('points at the mistake in a mistyped equation', () => {
    const r = balanceText('H2 + O2 = H2O');
    expect(r.kind).toBe('parse-error');
    if (r.kind === 'parse-error') expect(r.index).toBe(8);
  });

  it('says plainly when the equation is really two reactions', () => {
    const r = balanceText('H2 + O2 -> H2O2 + H2O');
    expect(r.kind).toBe('not-balanced');
    if (r.kind === 'not-balanced') expect(r.summary).toMatch(/ปฏิกิริยาซ้อนกัน/);
  });

  it('says plainly when it cannot be balanced', () => {
    const r = balanceText('NaCl -> Na2SO4');
    expect(r.kind).toBe('not-balanced');
  });

  it('every preset balances', () => {
    for (const p of BALANCER_PRESETS) expect(balanceText(p.text).kind, p.text).toBe('balanced');
  });

  it('writes formulas with subscripts and superscript charges', () => {
    expect(prettySpecies('SO4^2-')).toBe('SO₄²⁻');
    expect(prettySpecies('NH4+')).toBe('NH₄⁺');
    expect(prettySpecies('CuSO4·5H2O')).toBe('CuSO₄·5H₂O');
  });
});
