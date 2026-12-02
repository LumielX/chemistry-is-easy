/**
 * Significant figures with exact decimal arithmetic (BigInt), so results never
 * depend on binary floating point (e.g. 2.675 being stored as 2.67499…).
 *
 * Rounding of a dropped digit 5: see ROUND_HALF in this file and
 * docs/research/ch01.md for the rule the site teaches.
 */

export type ParsedMeasured =
  | {
      ok: true;
      negative: boolean;
      /** Significant digits, e.g. "520" for 0.00520; trailing zeros of an integer like 1500 are excluded. */
      digits: string;
      /** Power of ten of the first significant digit (0.00520 → -3). */
      exponent: number;
      /** 1500 (no decimal point) — trailing zeros may or may not be significant. */
      ambiguous: boolean;
      /** Exact value = coef × 10^scale. */
      coef: bigint;
      scale: number;
    }
  | { ok: false; errorTh: string };

const NUMBER = /^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+)|x10\^?\(?([+-]?\d+)\)?)?$/;

/**
 * Limits on typed input. Anything a chemistry lesson needs fits easily
 * (Avogadro is 10^23, Planck 10^-34); beyond this BigInt work gets slow or
 * throws RangeError, and input comes straight from a text box.
 */
export const MAX_EXPONENT = 100;
export const MAX_DIGITS = 60;

export function parseMeasured(input: string): ParsedMeasured {
  const s = input.trim().replace(/[×xX*]/g, 'x').replace(/[−–]/g, '-').replace(/\s+/g, '');
  const m = NUMBER.exec(s);
  if (!s || !m || (m[2] === '' && (m[3] ?? '') === '')) return { ok: false, errorTh: `อ่าน “${input}” เป็นตัวเลขไม่ได้` };
  const [, sign, intPart = '', frac, eExp, xExp] = m;
  const hasPoint = s.includes('.');
  const sci = Number(eExp ?? xExp ?? 0);
  if (intPart.length + (frac ?? '').length > MAX_DIGITS) return { ok: false, errorTh: `ตัวเลขยาวเกิน ${MAX_DIGITS} หลัก ลองเขียนแบบ a × 10^n` };
  if (!Number.isFinite(sci) || Math.abs(sci) > MAX_EXPONENT) {
    return { ok: false, errorTh: `เลขชี้กำลังต้องอยู่ระหว่าง −${MAX_EXPONENT} ถึง ${MAX_EXPONENT}` };
  }
  const fracPart = frac ?? '';
  const all = intPart + fracPart;
  const first = all.search(/[1-9]/);
  const coef = BigInt(all || '0');
  const scale = sci - fracPart.length;
  if (first < 0) {
    // The number zero: count the zeros after the point (at least one).
    return { ok: true, negative: false, digits: '0', exponent: 0, ambiguous: false, coef: 0n, scale };
  }
  const exponent = intPart.length - 1 - first + sci;
  let digits = all.slice(first);
  let ambiguous = false;
  if (!hasPoint && eExp === undefined && xExp === undefined && /0$/.test(intPart)) {
    ambiguous = true;
    digits = digits.replace(/0+$/, '');
  }
  return { ok: true, negative: sign === '-', digits, exponent, ambiguous, coef, scale };
}

export function countSigFigs(input: string): { count: number; ambiguous: boolean } | { error: string } {
  const p = parseMeasured(input);
  if (!p.ok) return { error: p.errorTh };
  return { count: p.digits.length, ambiguous: p.ambiguous };
}

/* ── exact rounding and formatting ─────────────────────────────────────── */

/** How a dropped digit of exactly 5 (nothing after it) is rounded. */
export const ROUND_HALF: 'up' | 'even' = 'up';

const pow10 = (n: number) => 10n ** BigInt(n);
const digitsOf = (v: bigint) => (v < 0n ? -v : v).toString();

/** Rounds |coef × 10^scale| so its last kept digit is at 10^place. Returns digits from the first significant one and its exponent. */
function roundAtPlace(coef: bigint, scale: number, place: number): { digits: string; exponent: number } {
  let c = coef < 0n ? -coef : coef;
  let sc = scale;
  if (place > sc) {
    const drop = place - sc;
    const div = pow10(drop);
    const kept = c / div;
    const rest = c % div;
    const half = div / 2n;
    const up = rest > half || (rest === half && (ROUND_HALF === 'up' || kept % 2n === 1n));
    c = kept + (up ? 1n : 0n);
    sc = place;
  } else if (place < sc) {
    c *= pow10(sc - place);
    sc = place;
  }
  if (c === 0n) return { digits: '0', exponent: place };
  const d = digitsOf(c);
  return { digits: d, exponent: d.length - 1 + sc };
}

/** "1.2 × 10^3" when trailing zeros would be ambiguous, otherwise plain decimal. */
function format(negative: boolean, digits: string, exponent: number): string {
  const n = digits.length;
  const sign = negative && /[1-9]/.test(digits) ? '-' : '';
  const intLen = exponent + 1;
  const ambiguousZeros = intLen > n || (intLen === n && n > 1 && digits.endsWith('0'));
  if (ambiguousZeros) return `${sign}${digits[0]}${n > 1 ? `.${digits.slice(1)}` : ''} × 10^${exponent}`;
  if (exponent < 0) return `${sign}0.${'0'.repeat(-exponent - 1)}${digits}`;
  if (intLen === n) return `${sign}${digits}`;
  return `${sign}${digits.slice(0, intLen)}.${digits.slice(intLen)}`;
}

export function roundToSigFigs(x: string | number, n: number): string {
  const p = parseMeasured(String(x));
  if (!p.ok) throw new Error(p.errorTh);
  if (p.coef === 0n) return n > 1 ? `0.${'0'.repeat(n - 1)}` : '0';
  const exponent = digitsOf(p.coef).length - 1 + p.scale;
  const r = roundAtPlace(p.coef, p.scale, exponent - (n - 1));
  // Rounding up can add a digit (9.996 → 10.00); keep exactly n.
  const digits = r.digits.length > n ? r.digits.slice(0, n) : r.digits.padEnd(n, '0');
  return format(p.negative, digits, r.exponent);
}

/* ── calculations ──────────────────────────────────────────────────────── */

export type Op = '+' | '-' | '×' | '÷';

export type Combined =
  | { value: string; rule: 'decimal-places' | 'sig-figs'; explanationTh: string }
  | { error: string };

/** Decimal places shown by a measured value (1500 → 0, 1.2e3 → -2, 0.050 → 3). */
const decimalPlaces = (p: Extract<ParsedMeasured, { ok: true }>) => p.digits.length - 1 - p.exponent;

const PLACE_NAMES = ['หลักหน่วย', 'หลักสิบ', 'หลักร้อย', 'หลักพัน', 'หลักหมื่น', 'หลักแสน', 'หลักล้าน'];
/** Thai name of the 10^n place: 2 → "หลักร้อย". */
const placeName = (n: number) => PLACE_NAMES[n] ?? `หลัก 10^${n}`;

export function combine(op: Op, a: string, b: string): Combined {
  const pa = parseMeasured(a);
  const pb = parseMeasured(b);
  if (!pa.ok) return { error: pa.errorTh };
  if (!pb.ok) return { error: pb.errorTh };
  const ca = pa.negative ? -pa.coef : pa.coef;
  const cb = pb.negative ? -pb.coef : pb.coef;

  if (op === '+' || op === '-') {
    const s = Math.min(pa.scale, pb.scale);
    const sum = ca * pow10(pa.scale - s) + (op === '+' ? 1n : -1n) * cb * pow10(pb.scale - s);
    const dp = Math.min(decimalPlaces(pa), decimalPlaces(pb));
    const r = roundAtPlace(sum, s, -dp);
    return {
      value: format(sum < 0n, r.digits, r.exponent),
      rule: 'decimal-places',
      explanationTh:
        dp >= 0
          ? `การ${op === '+' ? 'บวก' : 'ลบ'} ให้ผลลัพธ์มีจำนวนตำแหน่งทศนิยมเท่ากับค่าที่มีทศนิยมน้อยที่สุด คือ ${dp} ตำแหน่ง`
          : `การ${op === '+' ? 'บวก' : 'ลบ'} ให้ผลลัพธ์ละเอียดได้เท่ากับค่าที่หยาบที่สุด ซึ่งรู้แน่ถึง${placeName(-dp)} จึงปัดผลลัพธ์ถึง${placeName(-dp)}`,
    };
  }

  if (cb === 0n && op === '÷') return { error: 'หารด้วยศูนย์ไม่ได้' };
  const n = Math.min(pa.digits.length, pb.digits.length);
  // Exact product; for division keep 40 extra digits before rounding.
  const EXTRA = 40;
  const coef = op === '×' ? ca * cb : (ca * pow10(EXTRA)) / cb;
  const scale = op === '×' ? pa.scale + pb.scale : pa.scale - pb.scale - EXTRA;
  if (coef === 0n) return { value: '0', rule: 'sig-figs', explanationTh: 'ผลลัพธ์เป็นศูนย์' };
  const exponent = digitsOf(coef).length - 1 + scale;
  const r = roundAtPlace(coef, scale, exponent - (n - 1));
  const digits = r.digits.length > n ? r.digits.slice(0, n) : r.digits.padEnd(n, '0');
  return {
    value: format(coef < 0n, digits, r.exponent),
    rule: 'sig-figs',
    explanationTh: `การ${op === '×' ? 'คูณ' : 'หาร'} ให้ผลลัพธ์มีจำนวนเลขนัยสำคัญเท่ากับค่าที่มีเลขนัยสำคัญน้อยที่สุด คือ ${n} ตัว`,
  };
}

/** Rounds to a fixed number of decimal places (exact, half-up) and keeps trailing zeros: (2.5, 2) → "2.50". */
export function roundToDecimals(x: string | number, decimals: number): string {
  const p = parseMeasured(String(x));
  if (!p.ok) throw new Error(p.errorTh);
  const r = roundAtPlace(p.coef, p.scale, -decimals);
  // Rebuild as a fixed-point string from digits × 10^exponent.
  const value = BigInt(r.digits) * pow10(Math.max(0, r.exponent - (r.digits.length - 1) + decimals));
  const s = value.toString().padStart(decimals + 1, '0');
  const sign = p.negative && value !== 0n ? '-' : '';
  return decimals > 0 ? `${sign}${s.slice(0, -decimals)}.${s.slice(-decimals)}` : `${sign}${s}`;
}
