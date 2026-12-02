/** Pure helpers for the electron-config simulator (PLAN §7.1 #3). */
import { ELEMENTS } from '@/lib/chemistry-engine/data/elements';
import { electronConfiguration, ionConfiguration, type Subshell } from '@/lib/chemistry-engine/electron-config';

const BOXES = { s: 1, p: 3, d: 5, f: 7 } as const;

/** Electrons per orbital box by Hund's rule: one in each box first, then pairs. */
export function orbitalBoxes(l: Subshell['l'], electrons: number): number[] {
  const n = BOXES[l];
  const ups = Math.min(electrons, n);
  const downs = Math.max(0, electrons - n);
  return Array.from({ length: n }, (_, i) => (i < ups ? 1 : 0) + (i < downs ? 1 : 0));
}

const SUPERSCRIPT: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
const ionLabel = (symbol: string, charge: number) => {
  const mag = Math.abs(charge) === 1 ? '' : String(Math.abs(charge)).replace(/\d/g, (d) => SUPERSCRIPT[d]!);
  return `${symbol}${mag}${charge > 0 ? '⁺' : '⁻'}`;
};

/** Usual ion charge for the groups the tool shows. */
const GROUP_CHARGE: Record<number, number> = { 1: 1, 2: 2, 13: 3, 15: -3, 16: -2, 17: -1 };

export type ConfigView =
  | {
      ok: true;
      title: string;
      subshells: Subshell[];
      shells: number[];
      text: string;
      shorthand: string;
      exception: boolean;
      outerShell: { n: number; electrons: number };
      summary: string;
    }
  | { ok: false; reasonTh: string };

export function configView(z: number, asIon: boolean): ConfigView {
  const el = ELEMENTS.find((e) => e.z === z);
  const name = el ? (el.nameTh ?? el.nameEn) : '';
  let r = electronConfiguration(z);
  let title = el?.symbol ?? '';
  if (r.ok && asIon && el) {
    const charge = el.group !== null ? GROUP_CHARGE[el.group] : undefined;
    r = ionConfiguration(z, charge ?? 99);
    if (r.ok) title = ionLabel(el.symbol, charge!);
  }
  if (!r.ok) return r;
  const outerN = r.shells.length;
  const outerShell = { n: outerN, electrons: r.shells[outerN - 1] ?? 0 };
  const who = asIon ? `ไอออน ${title} ของ${name}` : `${name} (${title}) เลขอะตอม ${z}`;
  const summary =
    `${who} จัดเรียงอิเล็กตรอนเป็น ${r.text} ระดับพลังงานหลักมีอิเล็กตรอน ${r.shells.join(', ')} ` +
    `ระดับนอกสุดคือ n = ${outerN} มี ${outerShell.electrons} อิเล็กตรอน` +
    (r.exception ? ' เป็นข้อยกเว้นของลำดับการเติม ค่านี้มาจากข้อมูลที่วัดได้ ไม่ได้คำนวณ' : '');
  return { ok: true, title, subshells: r.subshells, shells: r.shells, text: r.text, shorthand: r.shorthand, exception: r.exception, outerShell, summary };
}
