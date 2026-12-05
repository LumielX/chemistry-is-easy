import { describe, expect, it } from 'vitest';
import { formatState, oxidationStates } from '@/lib/chemistry-engine/oxidation';

const states = (f: string) => {
  const r = oxidationStates(f);
  if (!r.ok) throw new Error(r.reasonTh);
  return r.value;
};
const of = (f: string, sym: string) => states(f).filter((s) => s.symbol === sym);

describe('oxidationStates', () => {
  it('free elements are 0', () => {
    expect(of('O2', 'O')[0]!.state).toBe(0);
    expect(of('Fe', 'Fe')[0]!.state).toBe(0);
  });

  it('monatomic ions equal their charge', () => {
    expect(of('Fe^3+', 'Fe')[0]!.state).toBe(3);
    expect(of('Cl^-', 'Cl')[0]!.state).toBe(-1);
  });

  it('KMnO4: Mn = +7; Cr2O7^2-: Cr = +6; SO4^2-: S = +6', () => {
    expect(of('KMnO4', 'Mn')[0]!.state).toBe(7);
    expect(of('Cr2O7^2-', 'Cr')[0]!.state).toBe(6);
    expect(of('SO4^2-', 'S')[0]!.state).toBe(6);
  });

  it('peroxide oxygen −1, metal hydride hydrogen −1, oxygen in OF2 +2', () => {
    expect(of('H2O2', 'O')[0]!.state).toBe(-1);
    expect(of('NaH', 'H')[0]!.state).toBe(-1);
    expect(of('OF2', 'O')[0]!.state).toBe(2);
  });

  it('Fe3O4 gives Fe = 8/3, marked as an average', () => {
    const fe = of('Fe3O4', 'Fe')[0]!;
    expect(fe.state).toBeCloseTo(8 / 3, 12);
    expect(fe.average).toBe(true);
    expect(formatState(fe.state)).toBe('+8/3');
  });

  it('salts with a known polyatomic ion: Cu(NO3)2 gives Cu +2 and N +5; NH4NO3 gives N −3 and +5', () => {
    expect(of('Cu(NO3)2', 'Cu')[0]!.state).toBe(2);
    expect(of('Cu(NO3)2', 'N')[0]!.state).toBe(5);
    expect(of('NH4NO3', 'N').map((s) => s.state).sort((a, b) => a - b)).toEqual([-3, 5]);
  });

  it('common molecules: NH4^+ N −3, CH4 C −4, H2SO4 S +6, NaCl Cl −1', () => {
    expect(of('NH4^+', 'N')[0]!.state).toBe(-3);
    expect(of('CH4', 'C')[0]!.state).toBe(-4);
    expect(of('H2SO4', 'S')[0]!.state).toBe(6);
    expect(of('NaCl', 'Cl')[0]!.state).toBe(-1);
  });

  it('every state with the counts reproduces the charge', () => {
    for (const f of ['KMnO4', 'Cr2O7^2-', 'H2O2', 'Fe3O4', 'Cu(NO3)2', 'NH4NO3', 'MnO4^-', 'C6H12O6']) {
      const r = states(f);
      const charge = f.includes('^') ? Number(f.split('^')[1]!.replace(/[+-]$/, '') || '1') * (f.endsWith('-') ? -1 : 1) : 0;
      expect(r.reduce((s, x) => s + x.state * x.count, 0), f).toBeCloseTo(charge, 9);
    }
  });

  it('refuses a formula the rules cannot settle, and a bad formula', () => {
    expect(oxidationStates('CuFeS2').ok).toBe(false);
    expect(oxidationStates('Xx2').ok).toBe(false);
  });

  it('formats states with a sign', () => {
    expect(formatState(7)).toBe('+7');
    expect(formatState(-1)).toBe('−1');
    expect(formatState(0)).toBe('0');
  });
});

describe('hydrides', () => {
  it('H is −1 when bonded only to metals (CaH2, LiAlH4), +1 otherwise (HCl)', () => {
    expect(of('CaH2', 'H')[0]!.state).toBe(-1);
    expect(of('LiAlH4', 'H')[0]!.state).toBe(-1);
    expect(of('HCl', 'H')[0]!.state).toBe(1);
  });
});

describe('CHECKS.oxidationState', () => {
  it('recomputes a quiz answer', async () => {
    const { CHECKS } = await import('@/lib/chemistry-engine/checks');
    expect(CHECKS.oxidationState!({ formula: 'KMnO4', element: 'Mn' })).toBe(7);
  });
});

describe('M.5 review: manganate', () => {
  it('K2MnO4 gives K +1 and Mn +6 (not a split on MnO4⁻ that leaves K +½)', () => {
    expect(of('K2MnO4', 'K')[0]!.state).toBe(1);
    expect(of('K2MnO4', 'Mn')[0]!.state).toBe(6);
  });
});
