/**
 * Reading laboratory instruments (chapter 1). Conventions, with sources in
 * docs/research/ch01.md and DECISIONS D-012:
 *  - graduated glassware: read the bottom of the meniscus at eye level and
 *    estimate one tenth of the smallest graduation;
 *  - digital balances: record every displayed digit;
 *  - single-mark glassware measures only its nominal volume, to its tolerance.
 */
import { INSTRUMENTS, type Instrument } from './data/instruments';
import { countSigFigs, parseMeasured, roundToDecimals } from './sigfig';

/** Decimals of a power-of-ten step (0.01 → 2). */
const decimalsOf = (step: number) => Math.max(0, Math.round(-Math.log10(step)));
/** Decimals down to the first significant digit of a tolerance (±0.08 → 2, ±0.12 → 1). */
const decimalsOfTolerance = (t: number) => Math.max(0, Math.ceil(-Math.log10(t) - 1e-9));

export interface Reading {
  reading: string;
  /** Place value of the last (estimated or displayed) digit. */
  estimatedPlace: number;
  sigFigs: number;
  /** Class A tolerance (±) when the instrument has one. */
  tolerance: number | null;
}

export function readInstrument(inst: Instrument, trueValue: number): Reading {
  let place: number;
  if (inst.kind === 'balance') place = inst.division!;
  else if (inst.division !== null) place = inst.division / 10;
  else place = 10 ** -decimalsOfTolerance(inst.toleranceClassA!); // e.g. ±0.03 → read as 25.00
  const value = inst.fixedVolume ?? trueValue;
  const reading = roundToDecimals(value, decimalsOf(place));
  const sf = countSigFigs(reading);
  return { reading, estimatedPlace: place, sigFigs: 'count' in sf ? sf.count : 0, tolerance: inst.toleranceClassA };
}

/** How far a student's estimated digit may differ (teaching leniency, stated in the simulator). */
export const ESTIMATE_LENIENCY_STEPS = 2;

export function checkReading(inst: Instrument, trueValue: number, typed: string): { ok: boolean; expected: string; reasonTh: string } {
  const expected = readInstrument(inst, trueValue);
  const p = parseMeasured(typed);
  if (!p.ok) return { ok: false, expected: expected.reading, reasonTh: 'พิมพ์เป็นตัวเลข เช่น 23.47' };
  const wantDp = decimalsOf(expected.estimatedPlace);
  const gotDp = Math.max(0, p.digits.length - 1 - p.exponent);
  if (gotDp !== wantDp) {
    return {
      ok: false,
      expected: expected.reading,
      reasonTh: `ควรบันทึกทศนิยม ${wantDp} ตำแหน่ง (ประมาณได้ถึง ${expected.estimatedPlace} ${inst.unit}) แต่พิมพ์มา ${gotDp} ตำแหน่ง`,
    };
  }
  const typedValue = Number(`${p.negative ? '-' : ''}${p.coef}e${p.scale}`);
  const diff = Math.abs(typedValue - Number(expected.reading));
  const ok = diff <= ESTIMATE_LENIENCY_STEPS * expected.estimatedPlace + 1e-9;
  return {
    ok,
    expected: expected.reading,
    reasonTh: ok ? 'อ่านค่าได้ถูกต้อง หลักสุดท้ายเป็นหลักที่ประมาณ' : `ค่าที่อ่านห่างจาก ${expected.reading} มากเกินไป ลองดูจุดต่ำสุดของส่วนโค้งอีกครั้ง`,
  };
}

/**
 * Whether glassware can do a job at all: single-mark glassware only its nominal
 * volume and its own use; graduated glassware anything up to its capacity
 * (a cylinder can both contain and pour out a measured volume).
 */
export function canUseFor(i: Instrument, volume: number, use: 'delivery' | 'contain'): boolean {
  if (i.unit !== 'mL' || i.toleranceClassA === null) return false;
  if (i.fixedVolume !== undefined) return i.fixedVolume === volume && i.use === use;
  return i.capacity >= volume && (i.use === use || i.kind === 'cylinder');
}

/** The most accurate (smallest Class A tolerance) glassware for a volume and a use. */
export function bestInstrumentFor(volume: number, use: 'delivery' | 'contain'): Instrument {
  const fits = INSTRUMENTS.filter((i) => canUseFor(i, volume, use));
  if (!fits.length) throw new Error(`no instrument for ${volume} mL (${use})`);
  return fits.reduce((a, b) => (b.toleranceClassA! < a.toleranceClassA! ? b : a));
}
