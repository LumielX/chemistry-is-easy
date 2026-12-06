/**
 * Chapter 12: open-chain organic structures built with controls (PLAN §8.1).
 * The learner sets a main chain, at most one multiple bond, one principal
 * group and up to four substituents; this module checks the structure and
 * turns it into a molecular graph (atoms, bonds, hydrogens) that naming,
 * formulas and drawings all read.
 */
import { fail, okResult, type Result } from '../result';

export type Substituent = 'methyl' | 'ethyl' | 'fluoro' | 'chloro' | 'bromo' | 'iodo';
export type FunctionalGroup = 'none' | 'alcohol' | 'ether' | 'aldehyde' | 'ketone' | 'carboxylic-acid' | 'ester' | 'amine' | 'amide';

export interface OrganicStructure {
  chainLength: number;
  /** Bond between C(position) and C(position + 1). */
  multipleBond?: { position: number; order: 2 | 3 };
  group: FunctionalGroup;
  /** Carbon bearing the group (alcohol, ether, ketone, amine); C1 for aldehyde, acid, amide, ester. */
  groupPosition?: number;
  /** Ether: carbons of the alkoxy chain. Ester: carbons of the alkyl part (the "methyl" in methyl ethanoate). */
  groupPartnerLength?: number;
  substituents: { kind: Substituent; position: number }[];
}

export const MAX_CHAIN = 10;
export const MAX_SUBSTITUENTS = 4;
export const MAX_PARTNER = 6;
/** Groups that sit on C1 and end the chain. */
export const TERMINAL_GROUPS: readonly FunctionalGroup[] = ['aldehyde', 'carboxylic-acid', 'amide', 'ester'];

export type Element = 'C' | 'H' | 'O' | 'N' | 'F' | 'Cl' | 'Br' | 'I';
export interface Atom {
  el: Exclude<Element, 'H'>;
  h: number;
  /** Role used by naming and drawing. */
  role: 'chain' | 'branch' | 'halogen' | 'group-O' | 'group-N' | 'partner';
  /** Main-chain index (0 = C1) for chain atoms. */
  chainIndex?: number;
}
export interface Bond {
  a: number;
  b: number;
  order: 1 | 2 | 3;
}
export interface Molecule {
  atoms: Atom[];
  bonds: Bond[];
  /** Atom index of C1 … Cn of the main chain as built. */
  chain: number[];
  /** Ether O, or ester single-bonded O. */
  linkO?: number;
  /** Carbons of the ether/ester partner chain, from the O outwards. */
  partner: number[];
}

const VALENCE: Record<Atom['el'], number> = { C: 4, O: 2, N: 3, F: 1, Cl: 1, Br: 1, I: 1 };
const HALOGEN: Record<string, Atom['el']> = { fluoro: 'F', chloro: 'Cl', bromo: 'Br', iodo: 'I' };

const NOT_SUPPORTED = 'ยังไม่รองรับในเครื่องมือนี้';

/** Builds the molecular graph; hydrogens fill each atom's remaining valence. */
export function buildMolecule(s: OrganicStructure): Molecule {
  const atoms: Atom[] = [];
  const bonds: Bond[] = [];
  const add = (el: Atom['el'], role: Atom['role'], chainIndex?: number) => {
    atoms.push({ el, h: 0, role, ...(chainIndex === undefined ? {} : { chainIndex }) });
    return atoms.length - 1;
  };
  const link = (a: number, b: number, order: 1 | 2 | 3 = 1) => bonds.push({ a, b, order });
  const chain = Array.from({ length: s.chainLength }, (_, i) => add('C', 'chain', i));
  for (let i = 1; i < chain.length; i++) link(chain[i - 1]!, chain[i]!, s.multipleBond && s.multipleBond.position === i ? s.multipleBond.order : 1);
  for (const sub of s.substituents) {
    const at = chain[sub.position - 1]!;
    if (sub.kind === 'methyl') link(at, add('C', 'branch'));
    else if (sub.kind === 'ethyl') {
      const c1 = add('C', 'branch');
      link(at, c1);
      link(c1, add('C', 'branch'));
    } else link(at, add(HALOGEN[sub.kind]!, 'halogen'));
  }
  let linkO: number | undefined;
  const partner: number[] = [];
  const g = s.group;
  const p = chain[(TERMINAL_GROUPS.includes(g) ? 1 : (s.groupPosition ?? 1)) - 1]!;
  const chainOut = (from: number, n: number) => {
    let prev = from;
    for (let i = 0; i < n; i++) {
      const c = add('C', 'partner');
      link(prev, c);
      partner.push(c);
      prev = c;
    }
  };
  if (g === 'alcohol') link(p, add('O', 'group-O'));
  if (g === 'amine') link(p, add('N', 'group-N'));
  if (g === 'aldehyde' || g === 'ketone') link(p, add('O', 'group-O'), 2);
  if (g === 'carboxylic-acid') {
    link(p, add('O', 'group-O'), 2);
    link(p, add('O', 'group-O'));
  }
  if (g === 'amide') {
    link(p, add('O', 'group-O'), 2);
    link(p, add('N', 'group-N'));
  }
  if (g === 'ether') {
    linkO = add('O', 'group-O');
    link(p, linkO);
    chainOut(linkO, s.groupPartnerLength ?? 1);
  }
  if (g === 'ester') {
    link(p, add('O', 'group-O'), 2);
    linkO = add('O', 'group-O');
    link(p, linkO);
    chainOut(linkO, s.groupPartnerLength ?? 1);
  }
  atoms.forEach((atom, i) => {
    const used = bonds.filter((b) => b.a === i || b.b === i).reduce((t, b) => t + b.order, 0);
    atom.h = VALENCE[atom.el] - used;
  });
  return { atoms, bonds, chain, ...(linkO === undefined ? {} : { linkO }), partner };
}

/** Checks the PLAN §8.1 scope and chemical sense (no carbon with more than 4 bonds). */
export function validateStructure(s: OrganicStructure): Result<OrganicStructure> {
  const n = s.chainLength;
  if (!Number.isInteger(n) || n < 1 || n > MAX_CHAIN) return fail(`${NOT_SUPPORTED}: โซ่หลักต้องมี 1–${MAX_CHAIN} คาร์บอน`);
  if (s.substituents.length > MAX_SUBSTITUENTS) return fail(`${NOT_SUPPORTED}: หมู่แทนที่ได้ไม่เกิน ${MAX_SUBSTITUENTS} หมู่`);
  for (const sub of s.substituents) {
    if (!Number.isInteger(sub.position) || sub.position < 1 || sub.position > n) return fail(`ตำแหน่งของหมู่แทนที่ต้องอยู่บนโซ่ (1–${n})`);
  }
  if (s.multipleBond) {
    const { position, order } = s.multipleBond;
    if (n < 2) return fail('พันธะคู่หรือพันธะสามต้องมีคาร์บอนอย่างน้อย 2 อะตอม');
    if (!Number.isInteger(position) || position < 1 || position >= n) return fail(`ตำแหน่งพันธะต้องอยู่ระหว่าง 1 ถึง ${n - 1}`);
    if (order !== 2 && order !== 3) return fail('พันธะต้องเป็นพันธะคู่หรือพันธะสาม');
  }
  const g = s.group;
  if (TERMINAL_GROUPS.includes(g)) {
    if (s.groupPosition !== undefined && s.groupPosition !== 1) return fail('หมู่นี้อยู่ที่ปลายโซ่ (คาร์บอนตำแหน่งที่ 1) เท่านั้น');
  } else if (g !== 'none') {
    const gp = s.groupPosition ?? 1;
    if (!Number.isInteger(gp) || gp < 1 || gp > n) return fail(`ตำแหน่งของหมู่ฟังก์ชันต้องอยู่บนโซ่ (1–${n})`);
    if (g === 'ketone' && (gp === 1 || gp === n)) return fail('คีโตนต้องอยู่ที่คาร์บอนกลางโซ่ ถ้าอยู่ปลายโซ่จะเป็นแอลดีไฮด์');
    if (g === 'ketone' && n < 3) return fail('คีโตนต้องมีคาร์บอนอย่างน้อย 3 อะตอม');
    if ((g === 'alcohol' || g === 'amine' || g === 'ether') && s.multipleBond && (gp === s.multipleBond.position || gp === s.multipleBond.position + 1))
      return fail(`${NOT_SUPPORTED}: หมู่ OH, NH₂ หรือ O ที่ต่อกับคาร์บอนของพันธะคู่หรือพันธะสามโดยตรง`);
  }
  // An aldehyde C1 with C=C would have no H: that is a ketene (C=C=O), not –CHO.
  if (g === 'aldehyde' && s.multipleBond?.position === 1) return fail(`${NOT_SUPPORTED}: พันธะคู่หรือพันธะสามที่คาร์บอนตำแหน่งที่ 1 ของแอลดีไฮด์ (C1 จะไม่มี H จึงไม่ใช่หมู่ –CHO)`);
  if (g === 'ether' || g === 'ester') {
    const m = s.groupPartnerLength ?? 0;
    if (!Number.isInteger(m) || m < 1 || m > MAX_PARTNER) return fail(`ส่วนที่ต่อกับออกซิเจนต้องมี 1–${MAX_PARTNER} คาร์บอน`);
  }
  if (TERMINAL_GROUPS.includes(g) && s.substituents.some((x) => x.position === 1)) return fail('คาร์บอนตำแหน่งที่ 1 ของหมู่นี้รับหมู่แทนที่ไม่ได้');
  const mol = buildMolecule(s);
  const over = mol.atoms.findIndex((a) => a.h < 0);
  if (over >= 0) {
    const a = mol.atoms[over]!;
    return fail(a.chainIndex !== undefined ? `คาร์บอนตำแหน่งที่ ${a.chainIndex + 1} มีพันธะเกิน 4 พันธะ` : 'มีอะตอมที่มีพันธะเกินกว่าที่เป็นไปได้');
  }
  return okResult(s);
}

/** Hill order: C, H, then the rest alphabetically. */
export function molecularFormula(s: OrganicStructure): string {
  const mol = buildMolecule(s);
  const count: Record<string, number> = {};
  for (const a of mol.atoms) {
    count[a.el] = (count[a.el] ?? 0) + 1;
    if (a.h > 0) count.H = (count.H ?? 0) + a.h;
  }
  const order = ['C', 'H', ...Object.keys(count).filter((k) => k !== 'C' && k !== 'H').sort()];
  return order
    .filter((k) => count[k])
    .map((k) => `${k}${count[k] === 1 ? '' : count[k]}`)
    .join('');
}

const SPEC_SUBSTITUENT: Record<string, Substituent> = { Me: 'methyl', Et: 'ethyl', F: 'fluoro', Cl: 'chloro', Br: 'bromo', I: 'iodo' };

/**
 * Short text form of a structure for tests and quiz checks, tokens separated by spaces:
 * `C4` chain length (first) · `=2` / `#1` double / triple bond from that carbon ·
 * `OH2` alcohol · `O1-2` ether (carbon, alkoxy carbons) · `CHO` · `CO2` ketone · `COOH` ·
 * `COO-2` ester (alkyl carbons) · `NH2-1` amine · `CONH2` · `Me2` `Et3` `F1` `Cl2` `Br1` `I1` substituents.
 * Example: "C4 Me2 Cl3" is 2-chloro-3-methylbutane as built (the namer renumbers).
 */
export function parseStructureSpec(spec: string): Result<OrganicStructure> {
  const tokens = spec.trim().split(/\s+/);
  const head = /^C(\d+)$/.exec(tokens[0] ?? '');
  if (!head) return fail(`รูปแบบโครงสร้างไม่ถูกต้อง: ${spec}`);
  const s: OrganicStructure = { chainLength: Number(head[1]), group: 'none', substituents: [] };
  const setGroup = (g: FunctionalGroup, position?: number, partner?: number) => {
    s.group = g;
    if (position !== undefined) s.groupPosition = position;
    if (partner !== undefined) s.groupPartnerLength = partner;
  };
  for (const t of tokens.slice(1)) {
    let m: RegExpExecArray | null;
    if ((m = /^([=#])(\d+)$/.exec(t))) {
      if (s.multipleBond) return fail(`${NOT_SUPPORTED}: พันธะคู่หรือพันธะสามมากกว่า 1 ตำแหน่ง`);
      s.multipleBond = { position: Number(m[2]), order: m[1] === '=' ? 2 : 3 };
    }
    else if (t === 'CHO') setGroup('aldehyde', 1);
    else if (t === 'COOH') setGroup('carboxylic-acid', 1);
    else if (t === 'CONH2') setGroup('amide', 1);
    else if ((m = /^COO-(\d+)$/.exec(t))) setGroup('ester', 1, Number(m[1]));
    else if ((m = /^CO(\d+)$/.exec(t))) setGroup('ketone', Number(m[1]));
    else if ((m = /^OH(\d+)$/.exec(t))) setGroup('alcohol', Number(m[1]));
    else if ((m = /^O(\d+)-(\d+)$/.exec(t))) setGroup('ether', Number(m[1]), Number(m[2]));
    else if ((m = /^NH2-(\d+)$/.exec(t))) setGroup('amine', Number(m[1]));
    else if ((m = /^(Me|Et|F|Cl|Br|I)(\d+)$/.exec(t))) s.substituents.push({ kind: SPEC_SUBSTITUENT[m[1]!]!, position: Number(m[2]) });
    else return fail(`รูปแบบโครงสร้างไม่ถูกต้อง: ${t}`);
  }
  return okResult(s);
}
