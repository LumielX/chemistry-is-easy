import { describe, expect, it } from 'vitest';
import { parseFormula } from '@/lib/chemistry-engine/formula/parse';

function ok(input: string) {
  const r = parseFormula(input);
  if (!r.ok) throw new Error(`expected ${input} to parse, got: ${r.error.messageTh} @${r.error.index}`);
  return r.value;
}
function err(input: string) {
  const r = parseFormula(input);
  if (r.ok) throw new Error(`expected ${input} to fail, got ${JSON.stringify(r.value)}`);
  return r.error;
}

describe('parseFormula — valid formulas', () => {
  it.each([
    ['H2O', { H: 2, O: 1 }],
    ['O2', { O: 2 }],
    ['NaCl', { Na: 1, Cl: 1 }],
    ['CO2', { C: 1, O: 2 }],
    ['Co', { Co: 1 }],
    ['CO', { C: 1, O: 1 }],
    ['C6H12O6', { C: 6, H: 12, O: 6 }],
    ['Ca(OH)2', { Ca: 1, O: 2, H: 2 }],
    ['Fe2(SO4)3', { Fe: 2, S: 3, O: 12 }],
    ['Al2(SO4)3', { Al: 2, S: 3, O: 12 }],
    ['(NH4)2SO4', { N: 2, H: 8, S: 1, O: 4 }],
    ['Mg3(PO4)2', { Mg: 3, P: 2, O: 8 }],
    ['K4[Fe(CN)6]', { K: 4, Fe: 1, C: 6, N: 6 }],
    ['CH3COOH', { C: 2, H: 4, O: 2 }],
    ['CH3CH2OH', { C: 2, H: 6, O: 1 }],
    ['CH3(CH2)4CH3', { C: 6, H: 14 }],
    ['CuSO4·5H2O', { Cu: 1, S: 1, O: 9, H: 10 }],
    ['CuSO4*5H2O', { Cu: 1, S: 1, O: 9, H: 10 }],
    ['CaCl2·2H2O', { Ca: 1, Cl: 2, H: 4, O: 2 }],
    ['Uuo', null],
  ] as const)('%s', (input, counts) => {
    if (counts === null) {
      expect(parseFormula(input).ok).toBe(false);
      return;
    }
    const v = ok(input);
    expect(v.counts).toEqual(counts);
    expect(v.charge).toBe(0);
  });
});

describe('parseFormula — ions and electrons', () => {
  it.each([
    ['Na+', { Na: 1 }, 1],
    ['Cl-', { Cl: 1 }, -1],
    ['NH4+', { N: 1, H: 4 }, 1],
    ['SO4^2-', { S: 1, O: 4 }, -2],
    ['Fe^3+', { Fe: 1 }, 3],
    ['Cu^2+', { Cu: 1 }, 2],
    ['MnO4^-', { Mn: 1, O: 4 }, -1],
    ['Cr2O7^2-', { Cr: 2, O: 7 }, -2],
    ['PO4^3-', { P: 1, O: 4 }, -3],
    ['[Cu(NH3)4]^2+', { Cu: 1, N: 4, H: 12 }, 2],
    ['e-', {}, -1],
    ['e^-', {}, -1],
  ] as const)('%s', (input, counts, charge) => {
    const v = ok(input);
    expect(v.counts).toEqual(counts);
    expect(v.charge).toBe(charge);
  });
});

describe('parseFormula — pasted unicode and spacing', () => {
  it('parses pasted unicode and reports the failing index', () => {
    expect(ok('H₂O').counts).toEqual({ H: 2, O: 1 });
    expect(ok('SO₄²⁻')).toMatchObject({ counts: { S: 1, O: 4 }, charge: -2 });
    expect(ok('Fe³⁺')).toMatchObject({ counts: { Fe: 1 }, charge: 3 });
    expect(ok('NH₄⁺')).toMatchObject({ counts: { N: 1, H: 4 }, charge: 1 });
    expect(ok(' Ca (OH) 2 ').counts).toEqual({ Ca: 1, O: 2, H: 2 });

    expect(err('Xx2').index).toBe(0);
    expect(err('H2Xq').index).toBe(2);
    expect(err('H₂Xq').index).toBe(2); // index refers to the text the user typed
  });

  it('normalizes to a canonical plain form', () => {
    expect(ok('SO₄²⁻').normalized).toBe('SO4^2-');
    expect(ok('CuSO4*5H2O').normalized).toBe('CuSO4·5H2O');
  });
});

describe('parseFormula — malformed input', () => {
  it('rejects an empty formula', () => {
    expect(err('').messageTh).toMatch(/ว่าง/);
    expect(err('   ').messageTh).toMatch(/ว่าง/);
  });

  it('rejects an unclosed bracket and points at it', () => {
    const e = err('Fe2(SO4');
    expect(e.index).toBe(3);
    expect(e.messageTh).toMatch(/วงเล็บ/);
  });

  it('rejects a stray closing bracket', () => {
    expect(err('H2O)').index).toBe(3);
  });

  it('rejects mismatched bracket kinds', () => {
    expect(err('[Cu(NH3)4)').messageTh).toMatch(/วงเล็บ/);
  });

  it('rejects a zero subscript', () => {
    expect(err('H0').index).toBe(1);
  });

  it('rejects a leading lowercase letter and suggests what was meant', () => {
    const e = err('co2');
    expect(e.index).toBe(0);
    expect(e.messageTh).toContain('CO₂');
    expect(e.messageTh).toContain('Co');
  });

  it('asks for ^ when a trailing number-and-sign is ambiguous', () => {
    const e = err('Fe3+');
    expect(e.messageTh).toContain('Fe^3+');
  });

  it('asks for ^ on polyatomic ions whose last digit could be the charge (SO42-, PO43-)', () => {
    expect(err('SO42-').messageTh).toContain('SO4^2-');
    expect(err('PO43-').messageTh).toContain('PO4^3-');
    expect(parseFormula('NH4+').ok).toBe(true); // one digit: mhchem reads it as NH₄⁺
  });

  it('rejects unknown characters', () => {
    expect(err('H2O!').index).toBe(3);
  });

  it('rejects an empty group', () => {
    expect(err('Ca()2').index).toBe(2);
  });
});

describe('parseFormula — trailing charge convention (mhchem style)', () => {
  it('reads a polyatomic trailing number as a subscript with charge 1', () => {
    expect(ok('H3O+')).toMatchObject({ counts: { H: 3, O: 1 }, charge: 1 });
    expect(ok('NO3-')).toMatchObject({ counts: { N: 1, O: 3 }, charge: -1 });
  });
  it('asks about a lone element followed by a number and sign', () => {
    expect(err('Al3+').messageTh).toContain('Al^3+');
    expect(err('Cu2+').index).toBe(2);
  });
});

/** More cases for PLAN §8.3 (at least 80 in total): counts and charge worked out by hand. */
describe('parseFormula — table of valid formulas', () => {
  it.each([
    ['NaCl', { Na: 1, Cl: 1 }, 0],
    ['H2SO4', { H: 2, S: 1, O: 4 }, 0],
    ['Ca(OH)2', { Ca: 1, O: 2, H: 2 }, 0],
    ['Al2(SO4)3', { Al: 2, S: 3, O: 12 }, 0],
    ['Ca3(PO4)2', { Ca: 3, P: 2, O: 8 }, 0],
    ['(NH4)2SO4', { N: 2, H: 8, S: 1, O: 4 }, 0],
    ['Mg(NO3)2', { Mg: 1, N: 2, O: 6 }, 0],
    ['K4[Fe(CN)6]', { K: 4, Fe: 1, C: 6, N: 6 }, 0],
    ['[Cu(NH3)4]^2+', { Cu: 1, N: 4, H: 12 }, 2],
    ['C6H12O6', { C: 6, H: 12, O: 6 }, 0],
    ['CH3COOH', { C: 2, H: 4, O: 2 }, 0],
    ['C2H5OH', { C: 2, H: 6, O: 1 }, 0],
    ['CuSO4*5H2O', { Cu: 1, S: 1, O: 9, H: 10 }, 0],
    ['Na2CO3·10H2O', { Na: 2, C: 1, O: 13, H: 20 }, 0],
    ['PO4^3-', { P: 1, O: 4 }, -3],
    ['Cr2O7^2-', { Cr: 2, O: 7 }, -2],
    ['MnO4^-', { Mn: 1, O: 4 }, -1],
    ['NO3-', { N: 1, O: 3 }, -1],
    ['H3O+', { H: 3, O: 1 }, 1],
    ['Fe^2+', { Fe: 1 }, 2],
    ['O^2-', { O: 1 }, -2],
    ['SO₄²⁻', { S: 1, O: 4 }, -2],
    ['H₂O', { H: 2, O: 1 }, 0],
    ['Uue', null, 0],
  ] as const)('%s', (input, counts, charge) => {
    if (counts === null) {
      expect(parseFormula(input).ok).toBe(false);
      return;
    }
    const v = ok(input);
    expect(v.counts).toEqual(counts);
    expect(v.charge).toBe(charge);
  });
});

describe('parseFormula — table of rejected inputs', () => {
  it.each([
    ['', 0],
    ['h2o', 0],
    ['H2O)', 3],
    ['(H2O', 0],
    ['Ca(OH2', 2],
    ['H0', 1],
    ['Xx', 0],
    ['2H2O', 0],
    ['H2O^', 3],
    ['Fe^0+', 3],
    ['H2O·', 3],
    ['Na[Cl', 2],
    ['C6H12O6!', 7],
    ['SO42-', 3],
    ['Q', 0],
    ['CH2=CH2', -1],
  ] as const)('%s fails at index %i', (input, index) => {
    const r = parseFormula(input);
    expect(r.ok, input).toBe(false);
    if (!r.ok && index >= 0) expect(r.error.index, input).toBe(index);
  });
});
