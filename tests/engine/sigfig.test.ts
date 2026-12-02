import { describe, expect, it } from 'vitest';
import { combine, countSigFigs, parseMeasured, roundToSigFigs, type Combined } from '@/lib/chemistry-engine/sigfig';

const done = (c: Combined) => {
  if ('error' in c) throw new Error(c.error);
  return c;
};

describe('parseMeasured', () => {
  it('reads decimal and scientific forms', () => {
    expect(parseMeasured('0.00520')).toMatchObject({ ok: true, digits: '520', exponent: -3 });
    expect(parseMeasured('1.20e3')).toMatchObject({ ok: true, digits: '120', exponent: 3 });
    expect(parseMeasured('1.20×10^3')).toMatchObject({ ok: true, digits: '120', exponent: 3 });
    expect(parseMeasured('1.20 x 10^-3')).toMatchObject({ ok: true, digits: '120', exponent: -3 });
    expect(parseMeasured('-4.5')).toMatchObject({ ok: true, negative: true, digits: '45', exponent: 0 });
  });
  it('rejects text that is not a number', () => {
    expect(parseMeasured('abc').ok).toBe(false);
    expect(parseMeasured('').ok).toBe(false);
    expect(parseMeasured('1.2.3').ok).toBe(false);
  });
});

describe('countSigFigs', () => {
  it.each([
    ['0.00520', 3],
    ['1.20e3', 3],
    ['1500.', 4],
    ['1500.0', 5],
    ['102', 3],
    ['0.050', 2],
    ['7', 1],
    ['1.0080', 5],
  ] as const)('%s has %i significant figures', (s, n) => {
    expect(countSigFigs(s)).toEqual({ count: n, ambiguous: false });
  });

  it('flags trailing zeros in an integer without a decimal point as ambiguous', () => {
    expect(countSigFigs('1500')).toEqual({ count: 2, ambiguous: true });
    expect(countSigFigs('100')).toEqual({ count: 1, ambiguous: true });
  });

  it('treats zero itself sensibly', () => {
    expect(countSigFigs('0.0')).toEqual({ count: 1, ambiguous: false });
  });

  it('returns an error for non-numbers', () => {
    expect(countSigFigs('abc')).toHaveProperty('error');
  });
});

describe('roundToSigFigs', () => {
  it('keeps significant trailing zeros', () => {
    expect(roundToSigFigs('2.5', 3)).toBe('2.50');
    expect(roundToSigFigs('0.0012345', 3)).toBe('0.00123');
    expect(roundToSigFigs('12.349', 3)).toBe('12.3');
  });
  it('uses exact decimal arithmetic (no binary-float surprises)', () => {
    // 1.005 is stored as 1.00499999… in binary floating point.
    expect(roundToSigFigs('1.006', 3)).toBe('1.01');
    expect(roundToSigFigs('9.996', 3)).toBe('10.0');
  });
  it('switches to scientific notation when zeros would be ambiguous', () => {
    expect(roundToSigFigs('3000', 2)).toBe('3.0 × 10^3');
    expect(roundToSigFigs('1234', 2)).toBe('1.2 × 10^3');
    expect(roundToSigFigs('1234', 4)).toBe('1234');
  });
});

describe('combine', () => {
  it('adds by decimal places', () => {
    expect(combine('+', '12.11', '0.3')).toMatchObject({ value: '12.4', rule: 'decimal-places' });
    expect(combine('-', '25.00', '0.125')).toMatchObject({ value: '24.88', rule: 'decimal-places' });
  });
  it('multiplies and divides by significant figures', () => {
    expect(combine('×', '2.0', '3.14159')).toMatchObject({ value: '6.3', rule: 'sig-figs' });
    expect(combine('÷', '9.6', '3.21')).toMatchObject({ value: '3.0', rule: 'sig-figs' });
  });
  it('explains the rule in Thai', () => {
    expect(done(combine('+', '12.11', '0.3')).explanationTh).toMatch(/ทศนิยม/);
    expect(done(combine('×', '2.0', '3.14159')).explanationTh).toMatch(/เลขนัยสำคัญ/);
  });
  it('reports bad input instead of guessing', () => {
    expect(combine('+', 'x', '1')).toHaveProperty('error');
    expect(combine('÷', '1.0', '0')).toHaveProperty('error');
  });
});

describe('rounding a dropped 5 (DECISIONS D-012: round half up)', () => {
  it('rounds an exact 5 up', () => {
    expect(roundToSigFigs('2.45', 2)).toBe('2.5');
    expect(roundToSigFigs('2.35', 2)).toBe('2.4');
    expect(roundToSigFigs('0.125', 2)).toBe('0.13');
  });
  it('rounds away from zero for negative values', () => {
    expect(roundToSigFigs('-2.45', 2)).toBe('-2.5');
  });
});

describe('input a student can type never crashes or stalls (review M1)', () => {
  it('rejects exponents beyond ±100 with a Thai message instead of a BigInt RangeError', () => {
    const huge = parseMeasured('1e99999999999');
    expect(huge.ok).toBe(false);
    expect(!huge.ok && huge.errorTh).toMatch(/เลขชี้กำลัง/);
    expect(parseMeasured('1e-5000000').ok).toBe(false);
    expect(parseMeasured('6.02 × 10^23').ok).toBe(true);
    expect(parseMeasured('1e100').ok).toBe(true);
  });

  it('combine reports bad input as an error, never throws', () => {
    expect(() => combine('+', '1e99999999999', '1')).not.toThrow();
    expect(combine('+', '1e99999999999', '1')).toHaveProperty('error');
    expect(combine('×', '9'.repeat(5000), '1')).toHaveProperty('error');
  });

  it('explains adding to an ambiguous integer by the place it rounds to, not "0 ตำแหน่ง"', () => {
    const r = done(combine('+', '1500', '2.5'));
    expect(r.value).toBe('1.5 × 10^3');
    expect(r.explanationTh).toMatch(/หลักร้อย/);
    expect(r.explanationTh).not.toMatch(/0 ตำแหน่ง/);
  });
});
