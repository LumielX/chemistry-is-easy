/**
 * Electron configurations for Z = 1–36 (PLAN §7.1 #3). Subshells fill in Aufbau
 * order; where the data table (PubChem) differs from that order (Cr and Cu),
 * the table wins and the result is marked as an exception, never computed.
 */
import { ELEMENT_BY_SYMBOL, ELEMENTS } from './data/elements';

export const AUFBAU_ORDER = ['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p'] as const;
type SubshellName = (typeof AUFBAU_ORDER)[number];

export interface Subshell {
  n: number;
  l: 's' | 'p' | 'd' | 'f';
  electrons: number;
  capacity: number;
}

export type ConfigResult =
  | { ok: true; subshells: Subshell[]; shells: number[]; text: string; shorthand: string; exception: boolean }
  | { ok: false; reasonTh: string };

const CAPACITY = { s: 2, p: 6, d: 10, f: 14 } as const;
export const MAX_CONFIG_Z = 36;
const NOBLE_Z = [2, 10, 18, 36];

const subshell = (name: SubshellName, electrons: number): Subshell => {
  const l = name[1] as Subshell['l'];
  return { n: Number(name[0]), l, electrons, capacity: CAPACITY[l] };
};

/** Places `count` electrons in Aufbau order. */
function aufbau(count: number): Map<SubshellName, number> {
  const m = new Map<SubshellName, number>();
  let left = count;
  for (const name of AUFBAU_ORDER) {
    if (left <= 0) break;
    const k = Math.min(left, CAPACITY[name[1] as Subshell['l']]);
    m.set(name, k);
    left -= k;
  }
  return m;
}

/** "[Ar]4s2 3d6" from the data table → subshell counts, with the noble-gas core expanded. */
function fromTable(z: number): Map<SubshellName, number> {
  const el = ELEMENTS.find((x) => x.z === z)!;
  const m = new Map<SubshellName, number>();
  let text = el.electronConfiguration;
  const core = /^\[([A-Z][a-z]?)\]/.exec(text);
  if (core) {
    for (const [k, v] of fromTable(ELEMENT_BY_SYMBOL.get(core[1]!)!.z)) m.set(k, v);
    text = text.slice(core[0].length);
  }
  for (const t of text.matchAll(/(\d[spdf])(\d+)/g)) m.set(t[1] as SubshellName, Number(t[2]));
  return m;
}

const fmt = (list: Subshell[]) => list.map((s) => `${s.n}${s.l}${s.electrons}`).join(' ');

function build(m: Map<SubshellName, number>, electrons: number, exception: boolean): Extract<ConfigResult, { ok: true }> {
  const subshells = AUFBAU_ORDER.filter((n) => (m.get(n) ?? 0) > 0).map((n) => subshell(n, m.get(n)!));
  const shells: number[] = [];
  for (const s of subshells) shells[s.n - 1] = (shells[s.n - 1] ?? 0) + s.electrons;
  const text = fmt(subshells);
  // Shorthand: the largest noble-gas core with fewer electrons, then what differs from it.
  const coreZ = [...NOBLE_Z].reverse().find((n) => n < electrons);
  let shorthand = text;
  if (coreZ) {
    const core = aufbau(coreZ);
    const rest = subshells.filter((s) => core.get(`${s.n}${s.l}` as SubshellName) !== s.electrons);
    shorthand = `[${ELEMENTS.find((x) => x.z === coreZ)!.symbol}] ${fmt(rest)}`;
  }
  return { ok: true, subshells, shells: Array.from(shells, (x) => x ?? 0), text, shorthand, exception };
}

export function electronConfiguration(z: number): ConfigResult {
  if (!Number.isInteger(z) || z < 1 || z > MAX_CONFIG_Z) {
    return { ok: false, reasonTh: `เครื่องมือนี้รองรับธาตุลำดับที่ 1–${MAX_CONFIG_Z} (ไฮโดรเจนถึงคริปทอน) เท่านั้น` };
  }
  const filled = aufbau(z);
  const table = fromTable(z);
  const same = AUFBAU_ORDER.every((n) => (filled.get(n) ?? 0) === (table.get(n) ?? 0));
  return build(same ? filled : table, z, !same);
}

/** The usual ion charge of the main groups the chapter covers. */
const GROUP_CHARGE: Record<number, number> = { 1: 1, 2: 2, 13: 3, 15: -3, 16: -2, 17: -1 };
const SUBSHELL_RANK = 'spdf';

export function ionConfiguration(z: number, charge: number): ConfigResult {
  const atom = electronConfiguration(z);
  if (!atom.ok) return atom;
  const el = ELEMENTS.find((x) => x.z === z)!;
  const expected = el.group !== null ? GROUP_CHARGE[el.group] : undefined;
  if (z === 1 || expected === undefined) {
    return { ok: false, reasonTh: `เครื่องมือนี้แสดงไอออนของธาตุหมู่ 1, 2, 13, 15, 16 และ 17 เท่านั้น ${el.symbol} ไม่อยู่ในหมู่เหล่านี้` };
  }
  if (charge !== expected) {
    const c = `${Math.abs(expected)}${expected > 0 ? '+' : '−'}`;
    return { ok: false, reasonTh: `ธาตุหมู่ ${el.group} มักเกิดไอออนประจุ ${c} เครื่องมือนี้แสดงเฉพาะไอออนนั้น` };
  }
  const electrons = z - charge;
  let m: Map<SubshellName, number>;
  if (charge > 0) {
    // Electrons leave the highest main level first, and within it the highest subshell (4p, then 4s, before 3d).
    m = new Map(atom.subshells.map((s) => [`${s.n}${s.l}` as SubshellName, s.electrons]));
    const order = [...AUFBAU_ORDER].sort((a, b) => Number(b[0]) - Number(a[0]) || SUBSHELL_RANK.indexOf(b[1]!) - SUBSHELL_RANK.indexOf(a[1]!));
    let left = charge;
    for (const n of order) {
      const k = Math.min(left, m.get(n) ?? 0);
      if (k) m.set(n, (m.get(n) ?? 0) - k);
      left -= k;
    }
  } else {
    m = aufbau(electrons);
  }
  return build(m, electrons, false);
}
