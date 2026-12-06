/**
 * Chapter 12: condensed structural formula and coordinates for a skeletal
 * (line) drawing. Both follow the principal chain chosen by the namer.
 * Coordinates are in bond lengths; the drawing component scales them.
 */
import { buildMolecule, type Molecule, type OrganicStructure } from './structure';

const SUB = '₀₁₂₃₄₅₆₇₈₉';
const sub = (n: number) => (n === 1 ? '' : String(n).replace(/\d/g, (d) => SUB[Number(d)]!));
const ch = (h: number) => `C${h ? `H${sub(h)}` : ''}`;

function neighbours(mol: Molecule, i: number): { j: number; order: number }[] {
  return mol.bonds.filter((b) => b.a === i || b.b === i).map((b) => ({ j: b.a === i ? b.b : b.a, order: b.order }));
}

/** A straight carbon chain from `start` away from `from`, as CH₂CH₃ text. */
function alkylText(mol: Molecule, start: number, from: number): string {
  let out = '';
  let prev = from;
  let cur: number | undefined = start;
  while (cur !== undefined) {
    out += ch(mol.atoms[cur]!.h);
    const next: number | undefined = neighbours(mol, cur).find(({ j }) => j !== prev && mol.atoms[j]!.el === 'C')?.j;
    prev = cur;
    cur = next;
  }
  return out;
}

/**
 * Condensed formula along the principal chain, e.g. CH₃CH(CH₃)CH₂CH₃, CH₃CH₂COOH, CH₃COOCH₂CH₃.
 * Chains that end in a carbonyl group are written with that group last.
 */
export function condensedFormula(s: OrganicStructure, principalChain: number[]): string {
  const mol = buildMolecule(s);
  const chain = [...principalChain];
  const terminal = s.group === 'aldehyde' || s.group === 'carboxylic-acid' || s.group === 'amide' || s.group === 'ester';
  const inChain = new Set(chain);
  // Write a group on the first carbon last: CH₃CH₂OH, CH₃CH₂CHO, CH₃COOH.
  const hasGroup = (c: number) => neighbours(mol, c).some(({ j }) => !inChain.has(j) && (mol.atoms[j]!.el === 'O' || mol.atoms[j]!.el === 'N'));
  if (chain.length > 1 && (hasGroup(chain[0]!) || (terminal && chain[0] === mol.chain[0]))) chain.reverse();
  const parts: string[] = [];
  chain.forEach((c, k) => {
    const atom = mol.atoms[c]!;
    const isEnd = k === chain.length - 1;
    let text = ch(atom.h);
    const extras: string[] = [];
    let tail = '';
    for (const { j, order } of neighbours(mol, c)) {
      if (inChain.has(j)) continue;
      const a = mol.atoms[j]!;
      if (a.role === 'halogen') extras.push(a.el);
      else if (a.el === 'C') extras.push(`(${alkylText(mol, j, c)})`);
      else if (a.el === 'O' && order === 2) tail = `O${tail}`;
      // The O's other carbon: the partner chain, or the main-chain side when the partner is the principal chain.
      else if (a.el === 'O' && j === mol.linkO) tail += `O${alkylText(mol, neighbours(mol, j).find(({ j: k }) => k !== c)!.j, j)}`;
      else if (a.el === 'O') tail += 'OH';
      else if (a.el === 'N') tail += 'NH₂';
    }
    // Group identical extras: Cl Cl → Cl₂, (CH₃)(CH₃) → (CH₃)₂.
    const counts = new Map<string, number>();
    for (const e of extras) counts.set(e, (counts.get(e) ?? 0) + 1);
    text += [...counts].map(([e, n]) => `${e}${sub(n)}`).join('');
    // A ketone C=O inside the chain is written CO; any other group inside the chain goes in brackets.
    if (tail) text += isEnd || tail === 'O' ? tail : `(${tail})`;
    parts.push(text);
    if (!isEnd) {
      const b = mol.bonds.find((x) => (x.a === c && x.b === chain[k + 1]) || (x.b === c && x.a === chain[k + 1]))!;
      parts.push(b.order === 2 ? '=' : b.order === 3 ? '≡' : '');
    }
  });
  return parts.join('');
}

export interface SkeletalAtom {
  x: number;
  y: number;
  /** Text drawn at the atom: heteroatoms with their hydrogens (OH, NH₂, Cl …); carbons have none, except a lone carbon. */
  label?: string;
}
export interface Skeletal {
  atoms: SkeletalAtom[];
  bonds: { a: number; b: number; order: 1 | 2 | 3 }[];
}

const DEG = Math.PI / 180;
const angleGap = (a: number, b: number) => {
  const d = Math.abs(a - b) % 360;
  return Math.min(d, 360 - d);
};

/**
 * Zigzag main chain (straight through a triple bond, as sp carbons are linear), then the other
 * atoms outward from the chain. At each atom the new bonds take the directions (in 30° steps)
 * that spread all its bonds most evenly: two bonds 120° apart (a bent chain, also through O),
 * three bonds 120° apart, four 90° apart. Ties go to the directions farthest from atoms already drawn.
 */
export function skeletalPoints(s: OrganicStructure, principalChain: number[]): Skeletal {
  const mol = buildMolecule(s);
  const pos = new Map<number, { x: number; y: number }>();
  const tripleAt = (i: number) => neighbours(mol, i).some(({ order }) => order === 3);
  // Main chain: start at −30° and turn ±60° alternately, except straight on through an sp carbon.
  let dir = -30;
  let turn = 60;
  principalChain.forEach((c, i) => {
    if (i === 0) {
      pos.set(c, { x: 0, y: 0 });
      return;
    }
    const prev = principalChain[i - 1]!;
    if (i > 1 && !tripleAt(prev)) {
      dir += turn;
      turn = -turn;
    }
    const p = pos.get(prev)!;
    pos.set(c, { x: p.x + Math.cos(dir * DEG), y: p.y + Math.sin(dir * DEG) });
  });

  const angleTo = (from: { x: number; y: number }, to: { x: number; y: number }) => Math.atan2(to.y - from.y, to.x - from.x) / DEG;
  const queue = [...principalChain];
  while (queue.length) {
    const u = queue.shift()!;
    const pu = pos.get(u)!;
    const nb = neighbours(mol, u);
    const fresh = nb.filter(({ j }) => !pos.has(j)).map(({ j }) => j);
    if (!fresh.length) continue;
    const fixed = nb.filter(({ j }) => pos.has(j)).map(({ j }) => angleTo(pu, pos.get(j)!));
    const total = fixed.length + fresh.length;
    const steps = Array.from({ length: 12 }, (_, k) => k * 30);
    // Every choice of distinct directions for the new bonds (at most 4 new bonds, 12 directions).
    let best: number[] = [];
    let bestKey = [-Infinity, -Infinity];
    const choose = (from: number, picked: number[]) => {
      if (picked.length === fresh.length) {
        const all = [...fixed, ...picked];
        let minGap = 360;
        for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) minGap = Math.min(minGap, angleGap(all[a]!, all[b]!));
        // Two bonds look best bent at 120°, not straight (a straight line is kept for triple bonds only).
        const spread = total === 2 && !tripleAt(u) ? -Math.abs(minGap - 120) : minGap;
        let room = Infinity;
        for (const t of picked) {
          const cand = { x: pu.x + Math.cos(t * DEG), y: pu.y + Math.sin(t * DEG) };
          for (const [k, p] of pos) if (k !== u) room = Math.min(room, Math.hypot(p.x - cand.x, p.y - cand.y));
        }
        if (spread > bestKey[0]! + 1e-9 || (Math.abs(spread - bestKey[0]!) < 1e-9 && room > bestKey[1]! + 1e-9)) {
          bestKey = [spread, room];
          best = [...picked];
        }
        return;
      }
      for (let k = from; k < steps.length; k++) choose(k + 1, [...picked, steps[k]!]);
    };
    choose(0, []);
    fresh.forEach((j, k) => {
      pos.set(j, { x: pu.x + Math.cos(best[k]! * DEG), y: pu.y + Math.sin(best[k]! * DEG) });
      queue.push(j);
    });
  }
  const atoms: SkeletalAtom[] = mol.atoms.map((a, i) => {
    const p = pos.get(i)!;
    const label = a.el === 'C' ? (mol.atoms.length === 1 ? 'CH₄' : undefined) : `${a.el}${a.h ? `H${sub(a.h)}` : ''}`;
    return { x: p.x, y: p.y, ...(label ? { label } : {}) };
  });
  return { atoms, bonds: mol.bonds.map((b) => ({ a: b.a, b: b.b, order: b.order })) };
}
