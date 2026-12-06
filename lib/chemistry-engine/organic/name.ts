/**
 * Chapter 12: systematic IUPAC names for the structures in PLAN §8.1.
 * Principal chain: among all carbon paths that hold the principal group (and
 * end at it for -al, -oic acid, -amide, -oate), take the longest, then the
 * one with the multiple bond, then the one with more substituents. Numbering:
 * lowest locant to the suffix, then to the multiple bond, then to the set of
 * prefixes, then to the prefix cited first in alphabetical order.
 * Retained names (acetic acid …) and the Thai reading are added by callers.
 */
import { fail, okResult, type Result } from '../result';
import { buildMolecule, validateStructure, type Molecule, type OrganicStructure } from './structure';

export const STEMS = ['meth', 'eth', 'prop', 'but', 'pent', 'hex', 'hept', 'oct', 'non', 'dec'] as const;
const ALKYL = (n: number) => `${STEMS[n - 1]}yl`;
const ALKOXY = (n: number) => (n <= 4 ? `${STEMS[n - 1]}oxy` : `${STEMS[n - 1]}yloxy`);
const MULT = ['', '', 'di', 'tri', 'tetra'];
const HALO: Record<string, string> = { F: 'fluoro', Cl: 'chloro', Br: 'bromo', I: 'iodo' };
const NOT_SUPPORTED = 'ยังไม่รองรับในเครื่องมือนี้';

export interface NameResult {
  name: string;
  steps: string[];
  mayHaveGeometricIsomers: boolean;
  /** Carbons of the principal chain, C1 first (atom indices of the molecule). */
  principalChain: number[];
}

interface Prefix {
  name: string;
  locant: number;
}
interface Candidate {
  path: number[];
  suffixLocant: number | null;
  unsatLocant: number | null;
  prefixes: Prefix[];
}

function neighbours(mol: Molecule, i: number): { j: number; order: number }[] {
  return mol.bonds.filter((b) => b.a === i || b.b === i).map((b) => ({ j: b.a === i ? b.b : b.a, order: b.order }));
}

/** Path between two carbons inside an allowed set (the carbon skeleton is a tree, so it is unique). */
function pathBetween(mol: Molecule, from: number, to: number, allowed: Set<number>): number[] | null {
  const prev = new Map<number, number>([[from, -1]]);
  const queue = [from];
  while (queue.length) {
    const u = queue.shift()!;
    if (u === to) break;
    for (const { j } of neighbours(mol, u)) {
      if (allowed.has(j) && !prev.has(j)) {
        prev.set(j, u);
        queue.push(j);
      }
    }
  }
  if (!prev.has(to)) return null;
  const out: number[] = [];
  for (let v = to; v !== -1; v = prev.get(v)!) out.unshift(v);
  return out;
}

/** A side branch that must be a straight saturated chain of 1–2 carbons (methyl or ethyl). */
function branchName(mol: Molecule, start: number, from: number): Result<string> {
  const seen = new Set([from]);
  let cur = start;
  let length = 0;
  for (;;) {
    seen.add(cur);
    length++;
    const next = neighbours(mol, cur).filter(({ j }) => !seen.has(j));
    if (next.some(({ order }) => order > 1) || next.some(({ j }) => mol.atoms[j]!.el !== 'C')) return fail(`${NOT_SUPPORTED}: หมู่แทนที่ที่มีพันธะคู่ พันธะสาม หรือหมู่ฟังก์ชัน`);
    if (next.length > 1) return fail(`${NOT_SUPPORTED}: หมู่แทนที่ที่แตกกิ่ง`);
    if (!next.length) break;
    cur = next[0]!.j;
  }
  if (length > 2) return fail(`${NOT_SUPPORTED}: หมู่แทนที่ที่ยาวกว่าเอทิล (ลองเลือกโซ่หลักใหม่)`);
  return okResult(ALKYL(length));
}

function compareLocantSets(a: number[], b: number[]): number {
  const x = [...a].sort((p, q) => p - q);
  const y = [...b].sort((p, q) => p - q);
  for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i]! - y[i]!;
  return 0;
}

const alphaKey = (p: Prefix) => p.name;

function compareCandidates(a: Candidate, b: Candidate): number {
  if (a.suffixLocant !== null && b.suffixLocant !== null && a.suffixLocant !== b.suffixLocant) return a.suffixLocant - b.suffixLocant;
  if (a.unsatLocant !== null && b.unsatLocant !== null && a.unsatLocant !== b.unsatLocant) return a.unsatLocant - b.unsatLocant;
  const set = compareLocantSets(
    a.prefixes.map((p) => p.locant),
    b.prefixes.map((p) => p.locant),
  );
  if (set !== 0) return set;
  // First point of difference in alphabetical order of citation.
  const sa = [...a.prefixes].sort((p, q) => alphaKey(p).localeCompare(alphaKey(q)) || p.locant - q.locant);
  const sb = [...b.prefixes].sort((p, q) => alphaKey(p).localeCompare(alphaKey(q)) || p.locant - q.locant);
  for (let i = 0; i < Math.min(sa.length, sb.length); i++) if (sa[i]!.locant !== sb[i]!.locant) return sa[i]!.locant - sb[i]!.locant;
  return 0;
}

/** Prefix text: groups by name, "2,2-dimethyl", alphabetical by the name without di/tri/tetra. */
function prefixText(prefixes: Prefix[], withLocants: boolean): string {
  const groups = new Map<string, number[]>();
  for (const p of prefixes) groups.set(p.name, [...(groups.get(p.name) ?? []), p.locant]);
  return [...groups.entries()]
    .sort((x, y) => x[0].localeCompare(y[0]))
    .map(([name, locs]) => {
      const sorted = [...locs].sort((p, q) => p - q);
      const body = `${MULT[sorted.length] ?? ''}${name}`;
      return withLocants ? `${sorted.join(',')}-${body}` : body;
    })
    .join(withLocants ? '-' : '');
}

export function nameStructure(s: OrganicStructure): { ok: true; value: NameResult } | { ok: false; reasonTh: string } {
  const v = validateStructure(s);
  if (!v.ok) return v;
  const mol = buildMolecule(s);
  const g = s.group;
  const carbons = mol.atoms.map((a, i) => (a.el === 'C' ? i : -1)).filter((i) => i >= 0);
  const partner = new Set(mol.partner);
  let parentSet = new Set(carbons.filter((i) => !partner.has(i)));

  // Ether: the longer side is the parent; the other side becomes the alkoxy prefix.
  let alkoxyFromMain: { at: number; length: number } | null = null;
  if (g === 'ether') {
    const longest = (set: Set<number>) => {
      let best = 0;
      for (const u of set) for (const w of set) best = Math.max(best, pathBetween(mol, u, w, set)?.length ?? 0);
      return best;
    };
    const mainLen = longest(parentSet);
    const partnerLen = mol.partner.length;
    const oAtEnd = s.groupPosition === 1 || s.groupPosition === s.chainLength;
    // Equal sides with O in the middle of one: the parent is the straight side and the prefix is branched (propan-2-yloxy).
    if (partnerLen === mainLen && !oAtEnd) return { ok: false, reasonTh: `${NOT_SUPPORTED}: หมู่แอลคอกซีที่แตกกิ่ง (เช่น propan-2-yloxy)` };
    if (partnerLen > mainLen) {
      const straight = s.substituents.length === 0 && !s.multipleBond && (s.groupPosition === 1 || s.groupPosition === s.chainLength);
      if (!straight) return { ok: false, reasonTh: `${NOT_SUPPORTED}: หมู่แอลคอกซีที่แตกกิ่งหรือมีหมู่แทนที่` };
      alkoxyFromMain = { at: mol.partner[0]!, length: s.chainLength };
      parentSet = new Set(mol.partner);
    }
  }

  const terminal = g === 'aldehyde' || g === 'carboxylic-acid' || g === 'amide' || g === 'ester';
  const anchor = g === 'none' || g === 'ether' ? null : mol.chain[(terminal ? 1 : (s.groupPosition ?? 1)) - 1]!;

  // All carbon paths on the parent side that satisfy the principal-group rule.
  const paths: number[][] = [];
  const list = [...parentSet];
  for (const u of list) {
    for (const w of list) {
      const p = pathBetween(mol, u, w, parentSet);
      if (!p) continue;
      if (anchor !== null && terminal && p[0] !== anchor) continue;
      if (anchor !== null && !p.includes(anchor)) continue;
      paths.push(p);
    }
  }
  const multipleIn = (p: number[]) => p.slice(1).filter((x, i) => mol.bonds.some((b) => ((b.a === x && b.b === p[i]) || (b.b === x && b.a === p[i])) && b.order > 1)).length;
  const attachments = (p: number[]) => {
    const inPath = new Set(p);
    let n = 0;
    for (const x of p) for (const { j } of neighbours(mol, x)) if (!inPath.has(j) && (mol.atoms[j]!.role === 'branch' || mol.atoms[j]!.role === 'chain' || mol.atoms[j]!.role === 'halogen' || j === mol.linkO || mol.atoms[j]!.role === 'partner')) n++;
    return n;
  };
  const maxLen = Math.max(...paths.map((p) => p.length));
  let best = paths.filter((p) => p.length === maxLen);
  const maxMult = Math.max(...best.map(multipleIn));
  best = best.filter((p) => multipleIn(p) === maxMult);
  const maxAtt = Math.max(...best.map(attachments));
  best = best.filter((p) => attachments(p) === maxAtt);

  // Build each candidate numbering.
  const candidates: Candidate[] = [];
  for (const path of best) {
    const inPath = new Set(path);
    const prefixes: Prefix[] = [];
    let error: string | null = null;
    path.forEach((x, i) => {
      for (const { j } of neighbours(mol, x)) {
        if (inPath.has(j)) continue;
        const a = mol.atoms[j]!;
        if (a.role === 'halogen') prefixes.push({ name: HALO[a.el]!, locant: i + 1 });
        else if (j === mol.linkO && g === 'ether' && !alkoxyFromMain) prefixes.push({ name: ALKOXY(mol.partner.length), locant: i + 1 });
        else if (a.el === 'O' && g === 'ether' && alkoxyFromMain) prefixes.push({ name: ALKOXY(alkoxyFromMain.length), locant: i + 1 });
        else if (a.el === 'C' && !(alkoxyFromMain && !parentSet.has(j))) {
          const b = branchName(mol, j, x);
          if (!b.ok) error = b.reasonTh;
          else prefixes.push({ name: b.value, locant: i + 1 });
        }
      }
    });
    if (error) return { ok: false, reasonTh: error };
    const idx = (atom: number) => path.indexOf(atom) + 1;
    const mbIdx = path.findIndex((x, i) => i > 0 && mol.bonds.some((b) => ((b.a === x && b.b === path[i - 1]) || (b.b === x && b.a === path[i - 1])) && b.order > 1));
    candidates.push({ path, suffixLocant: anchor === null ? null : idx(anchor), unsatLocant: mbIdx > 0 ? mbIdx : null, prefixes });
    if (!terminal) {
      const rev = [...path].reverse();
      const L = path.length;
      candidates.push({
        path: rev,
        suffixLocant: anchor === null ? null : L + 1 - idx(anchor),
        unsatLocant: mbIdx > 0 ? L - mbIdx : null,
        prefixes: prefixes.map((p) => ({ name: p.name, locant: L + 1 - p.locant })),
      });
    }
  }
  if (s.multipleBond && candidates.every((c) => c.unsatLocant === null)) return { ok: false, reasonTh: `${NOT_SUPPORTED}: พันธะคู่หรือพันธะสามอยู่นอกโซ่หลัก` };
  candidates.sort(compareCandidates);
  const c = candidates[0]!;
  const L = c.path.length;

  // Which locants to show (IUPAC 2013, P-14.3.4): none on C1; on C2 only when there is more than one
  // prefix or suffix position to tell apart, and never for an acid, ester or amide, whose C2 holds every
  // substituent (dichloroethanoic acid); the multiple-bond locant is dropped for C2 and for unsubstituted
  // C3 hydrocarbons (propene, propyne) but kept once anything else is attached (2-methylprop-1-ene).
  const features = c.prefixes.length + (c.suffixLocant !== null && !terminal ? 1 : 0);
  const acyl = g === 'carboxylic-acid' || g === 'ester' || g === 'amide';
  const showLocants = L >= 3 || (L === 2 && features > 1 && !acyl);
  const showUnsat = L >= 4 || (L === 3 && (c.prefixes.length > 0 || g !== 'none'));
  const stem = STEMS[L - 1]!;
  const unsat = s.multipleBond ? (s.multipleBond.order === 2 ? 'en' : 'yn') : 'an';
  const core = c.unsatLocant !== null && showUnsat ? `${stem}-${c.unsatLocant}-${unsat}` : `${stem}${unsat}`;
  const suffixLoc = (sfx: string) => (showLocants && L >= 2 ? `${core}-${c.suffixLocant}-${sfx}` : `${core}${sfx}`);
  let parent: string;
  switch (g) {
    case 'none':
    case 'ether':
      parent = `${core}e`;
      break;
    case 'alcohol':
      parent = suffixLoc('ol');
      break;
    case 'amine':
      parent = suffixLoc('amine');
      break;
    case 'ketone':
      parent = `${core}-${c.suffixLocant}-one`;
      break;
    case 'aldehyde':
      parent = `${core}al`;
      break;
    case 'carboxylic-acid':
      parent = `${core}oic acid`;
      break;
    case 'amide':
      parent = `${core}amide`;
      break;
    case 'ester':
      parent = `${core}oate`;
      break;
  }
  const pre = prefixText(c.prefixes, showLocants);
  let name = `${pre}${parent}`;
  if (g === 'ester') name = `${ALKYL(mol.partner.length)} ${name}`;

  const steps = [
    `โซ่หลักมีคาร์บอน ${L} อะตอม (${stem}-)${anchor !== null ? ' และมีคาร์บอนของหมู่ฟังก์ชันหลัก' : ''}${c.unsatLocant !== null ? ' และมีพันธะคู่หรือพันธะสาม' : ''}`,
    terminal
      ? 'คาร์บอนของหมู่ฟังก์ชันหลักเป็นตำแหน่งที่ 1 เสมอ'
      : c.suffixLocant !== null
        ? `นับเลขจากปลายที่ทำให้หมู่ฟังก์ชันหลักได้ตำแหน่งต่ำสุด (${c.suffixLocant})`
        : c.unsatLocant !== null
          ? `นับเลขจากปลายที่ทำให้พันธะ${s.multipleBond?.order === 2 ? 'คู่' : 'สาม'}ได้ตำแหน่งต่ำสุด (${c.unsatLocant})`
          : 'นับเลขจากปลายที่ทำให้หมู่แทนที่ได้ตำแหน่งต่ำสุด',
    c.prefixes.length ? `หมู่แทนที่: ${prefixText(c.prefixes, true)} (เรียงตามตัวอักษร ไม่นับ di-, tri-, tetra-)` : 'ไม่มีหมู่แทนที่',
    `ชื่อ: ${name}`,
  ];

  // Geometric isomers: each carbon of a double bond carries two different groups.
  let mayHaveGeometricIsomers = false;
  const db = mol.bonds.find((b) => b.order === 2 && mol.atoms[b.a]!.el === 'C' && mol.atoms[b.b]!.el === 'C');
  if (db) {
    const key = (atom: number, from: number): string => {
      const a = mol.atoms[atom]!;
      const kids = neighbours(mol, atom)
        .filter(({ j }) => j !== from)
        .map(({ j, order }) => `${order}${key(j, atom)}`)
        .sort();
      return `${a.el}${a.h}(${kids.join(',')})`;
    };
    const twoDifferent = (x: number, other: number) => {
      const groups = neighbours(mol, x)
        .filter(({ j }) => j !== other)
        .map(({ j }) => key(j, x));
      for (let k = 0; k < mol.atoms[x]!.h; k++) groups.push('H');
      return groups.length === 2 && groups[0] !== groups[1];
    };
    mayHaveGeometricIsomers = twoDifferent(db.a, db.b) && twoDifferent(db.b, db.a);
  }
  return { ok: true, value: { name, steps, mayHaveGeometricIsomers, principalChain: c.path } };
}

