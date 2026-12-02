/**
 * Chemical formula parser (PLAN §8.3).
 *
 * Accepts what students type or paste: element symbols, nested () and [],
 * hydrates (· or *), charges written ^2+ / + / unicode superscripts, and
 * unicode subscripts. Anything else is rejected with a Thai message and the
 * index of the offending character in the ORIGINAL input — never a guess.
 */
import { ELEMENT_BY_SYMBOL } from '../data/elements';

export interface ParsedFormula {
  counts: Record<string, number>;
  charge: number;
  /** Canonical plain form, e.g. "SO4^2-", "CuSO4·5H2O". */
  normalized: string;
}
export interface ParseError {
  messageTh: string;
  index: number;
}
export type ParseResult = { ok: true; value: ParsedFormula } | { ok: false; error: ParseError };

const SUB = '₀₁₂₃₄₅₆₇₈₉';
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const SUP_PLUS = '⁺';
const SUP_MINUS = '⁻';

/** Plain ASCII form of the input plus, for each output char, its index in the original. */
function normalize(input: string): { text: string; map: number[] } {
  let text = '';
  const map: number[] = [];
  let inSup = false;
  const push = (s: string, i: number) => {
    for (const c of s) {
      text += c;
      map.push(i);
    }
  };
  for (let i = 0; i < input.length; i++) {
    const ch = input[i]!;
    if (/\s/.test(ch)) continue;
    const sub = SUB.indexOf(ch);
    const sup = SUP.indexOf(ch);
    if (sup >= 0 || ch === SUP_PLUS || ch === SUP_MINUS) {
      const plain = sup >= 0 ? String(sup) : ch === SUP_PLUS ? '+' : '-';
      push((inSup ? '' : '^') + plain, i);
      inSup = true;
      continue;
    }
    inSup = false;
    if (sub >= 0) push(String(sub), i);
    else if (ch === '*' || ch === '•' || ch === '∙') push('·', i);
    else if (ch === '−' || ch === '–') push('-', i);
    else push(ch, i);
  }
  return { text, map };
}

const fail = (messageTh: string, index: number): ParseResult => ({ ok: false, error: { messageTh, index } });

function add(into: Record<string, number>, from: Record<string, number>, k: number) {
  for (const [el, n] of Object.entries(from)) into[el] = (into[el] ?? 0) + n * k;
}

export function parseFormula(input: string): ParseResult {
  const { text, map } = normalize(input);
  const at = (i: number) => map[Math.min(i, map.length - 1)] ?? 0;
  if (text.length === 0) return fail('สูตรว่างอยู่ ลองพิมพ์ เช่น H2O', 0);

  if (text === 'e-' || text === 'e^-') return { ok: true, value: { counts: {}, charge: -1, normalized: 'e^-' } };

  // Split off the charge.
  let body = text;
  let charge = 0;
  let chargeText = '';
  const caret = text.indexOf('^');
  if (caret >= 0) {
    const m = /^\^(\d*)([+-])$/.exec(text.slice(caret));
    if (!m) return fail('เขียนประจุไม่ถูกรูปแบบ ให้เขียนแบบ ^2+ หรือ ^-', at(caret));
    const n = m[1] === '' ? 1 : Number(m[1]);
    if (n === 0) return fail('ประจุเป็น 0 ไม่ได้ ถ้าไม่มีประจุให้ลบ ^ ออก', at(caret + 1));
    charge = m[2] === '+' ? n : -n;
    chargeText = `^${m[1]}${m[2]}`;
    body = text.slice(0, caret);
  } else if (/[+-]$/.test(text)) {
    // Like mhchem, "NH4+" means NH₄ with charge 1+. But a lone element with a
    // number ("Fe3+", "Al3+") is almost always a student meaning Fe³⁺, so ask.
    const amb = /^([A-Z][a-z]?)(\d+)([+-])$/.exec(text);
    if (amb && ELEMENT_BY_SYMBOL.has(amb[1]!)) {
      const guess = `${amb[1]}^${amb[2]}${amb[3]}`;
      return fail(
        `กำกวม: หมายถึงประจุ ${amb[2]}${amb[3]} หรือไม่? ถ้าใช่ให้ใส่ ^ เช่น ${guess}`,
        at(amb[1]!.length),
      );
    }
    // Two or more digits before the sign ("SO42-", "PO43-"): the last digit is
    // probably the charge, but could be part of the count — ask, never guess.
    const poly = /^(.*\D)(\d+)(\d)([+-])$/.exec(text);
    if (poly) {
      const guess = `${poly[1]}${poly[2]}^${poly[3]}${poly[4]}`;
      return fail(`กำกวม: หมายถึงประจุ ${poly[3]}${poly[4]} หรือไม่? ถ้าใช่ให้ใส่ ^ เช่น ${guess}`, at(poly[1]!.length + poly[2]!.length));
    }
    charge = text.endsWith('+') ? 1 : -1;
    chargeText = text.slice(-1);
    body = text.slice(0, -1);
  }
  if (body.length === 0) return fail('ไม่มีธาตุในสูตร', 0);

  // Hydrate parts:  CuSO4·5H2O
  const counts: Record<string, number> = {};
  const parts: string[] = [];
  let offset = 0;
  for (const part of body.split('·')) {
    if (part.length === 0) return fail('มีจุดแยกไฮเดรต (·) โดยไม่มีสูตรอยู่ข้าง ๆ', at(offset));
    const lead = /^\d+/.exec(part);
    if (lead && offset === 0) return fail('ตัวเลขต้องอยู่หลังสัญลักษณ์ธาตุหรือวงเล็บ', at(0));
    const k = lead ? Number(lead[0]) : 1;
    if (k === 0) return fail('จำนวนโมเลกุลในไฮเดรตเป็น 0 ไม่ได้', at(offset));
    const r = parseGroup(part, lead ? lead[0].length : 0, offset, at);
    if (!r.ok) return r;
    add(counts, r.counts, k);
    parts.push(part);
    offset += part.length + 1;
  }
  return { ok: true, value: { counts, charge, normalized: parts.join('·') + chargeText } };
}

type GroupResult = { ok: true; counts: Record<string, number> } | { ok: false; error: ParseError };

const CLOSE: Record<string, string> = { '(': ')', '[': ']' };
const isTwoLetter = (s: string) => /^[A-Z][a-z]$/.test(s);

/** Recursive-descent over one hydrate part. `base` is the part's offset inside the normalized text. */
function parseGroup(s: string, start: number, base: number, at: (i: number) => number): GroupResult {
  const stack: { counts: Record<string, number>; open: string; pos: number }[] = [{ counts: {}, open: '', pos: start }];
  let i = start;
  const bad = (messageTh: string, pos: number): GroupResult => ({ ok: false, error: { messageTh, index: at(base + pos) } });
  const readNumber = (): { n: number; pos: number } | null => {
    const m = /^\d+/.exec(s.slice(i));
    if (!m) return null;
    const r = { n: Number(m[0]), pos: i };
    i += m[0].length;
    return r;
  };

  while (i < s.length) {
    const ch = s[i]!;
    if (ch === '(' || ch === '[') {
      stack.push({ counts: {}, open: ch, pos: i });
      i++;
    } else if (ch === ')' || ch === ']') {
      if (stack.length === 1) return bad(`วงเล็บปิด "${ch}" ไม่มีวงเล็บเปิดคู่กัน`, i);
      const top = stack.pop()!;
      if (CLOSE[top.open] !== ch) return bad(`วงเล็บไม่เข้าคู่: เปิดด้วย "${top.open}" แต่ปิดด้วย "${ch}"`, i);
      if (Object.keys(top.counts).length === 0) return bad('ในวงเล็บไม่มีธาตุ', top.pos);
      i++;
      const num = readNumber();
      if (num && num.n === 0) return bad('ตัวห้อยเป็น 0 ไม่ได้', num.pos);
      add(stack[stack.length - 1]!.counts, top.counts, num ? num.n : 1);
    } else if (/[A-Z]/.test(ch)) {
      const two = s.slice(i, i + 2);
      let sym: string;
      if (isTwoLetter(two) && ELEMENT_BY_SYMBOL.has(two)) sym = two;
      else if (isTwoLetter(two)) return bad(`ไม่มีธาตุสัญลักษณ์ "${two}"`, i);
      else if (ELEMENT_BY_SYMBOL.has(ch)) sym = ch;
      else return bad(`ไม่มีธาตุสัญลักษณ์ "${ch}"`, i);
      i += sym.length;
      const num = readNumber();
      if (num && num.n === 0) return bad('ตัวห้อยเป็น 0 ไม่ได้', num.pos);
      const top = stack[stack.length - 1]!.counts;
      top[sym] = (top[sym] ?? 0) + (num ? num.n : 1);
    } else if (/[a-z]/.test(ch)) {
      return bad(`สัญลักษณ์ธาตุต้องขึ้นต้นด้วยตัวพิมพ์ใหญ่${suggest(s.slice(i))}`, i);
    } else if (/\d/.test(ch)) {
      return bad('ตัวเลขต้องอยู่หลังสัญลักษณ์ธาตุหรือวงเล็บ', i);
    } else {
      return bad(`ใช้อักขระ "${ch}" ในสูตรไม่ได้`, i);
    }
  }
  if (stack.length > 1) {
    const open = stack[stack.length - 1]!;
    return bad(`วงเล็บ "${open.open}" ยังไม่ได้ปิด`, open.pos);
  }
  return { ok: true, counts: stack[0]!.counts };
}

const subscript = (d: string) => d.replace(/\d/g, (x) => SUB[Number(x)]!);

/** For input like "co2": offer the readings a student most likely meant. */
function suggest(rest: string): string {
  const m = /^([a-z])([a-z])?(\d*)/.exec(rest);
  if (!m) return '';
  const a = m[1]!;
  const b = m[2];
  const digits = subscript(m[3] ?? '');
  const options: string[] = [];
  if (b) {
    if (ELEMENT_BY_SYMBOL.has(a.toUpperCase()) && ELEMENT_BY_SYMBOL.has(b.toUpperCase())) {
      options.push(`${a.toUpperCase()}${b.toUpperCase()}${digits}`);
    }
    const one = `${a.toUpperCase()}${b}`;
    if (ELEMENT_BY_SYMBOL.has(one)) options.push(one + digits);
  } else if (ELEMENT_BY_SYMBOL.has(a.toUpperCase())) {
    options.push(a.toUpperCase() + digits);
  }
  return options.length ? ` หมายถึง ${options.join(' หรือ ')} ใช่ไหม?` : '';
}
