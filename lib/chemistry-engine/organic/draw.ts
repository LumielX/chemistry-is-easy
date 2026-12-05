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
      else if (a.el === 'O' && j === mol.linkO) tail += `O${alkylText(mol, mol.partner[0]!, j)}`;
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

/** Zigzag main chain, then every other atom placed in the free direction that is farthest from the atoms already drawn. */
export function skeletalPoints(s: OrganicStructure, principalChain: number[]): Skeletal {
  const mol = buildMolecule(s);
  const pos = new Map<number, { x: number; y: number }>();
  const H = Math.sqrt(3) / 2;
  principalChain.forEach((c, i) => pos.set(c, { x: i * H, y: i % 2 === 0 ? 0 : 0.5 }));
  const angles = Array.from({ length: 12 }, (_, k) => (k * Math.PI) / 6);
  const queue = [...principalChain];
  while (queue.length) {
    const u = queue.shift()!;
    const pu = pos.get(u)!;
    for (const { j } of neighbours(mol, u)) {
      if (pos.has(j)) continue;
      let best = { x: pu.x, y: pu.y - 1 };
      let bestScore = -Infinity;
      for (const t of angles) {
        const cand = { x: pu.x + Math.cos(t), y: pu.y + Math.sin(t) };
        const score = Math.min(...[...pos.values()].map((p) => Math.hypot(p.x - cand.x, p.y - cand.y)));
        if (score > bestScore + 1e-9) {
          bestScore = score;
          best = cand;
        }
      }
      pos.set(j, best);
      queue.push(j);
    }
  }
  const atoms: SkeletalAtom[] = mol.atoms.map((a, i) => {
    const p = pos.get(i)!;
    const label = a.el === 'C' ? (mol.atoms.length === 1 ? 'CH₄' : undefined) : `${a.el}${a.h ? `H${sub(a.h)}` : ''}`;
    return { x: p.x, y: p.y, ...(label ? { label } : {}) };
  });
  return { atoms, bonds: mol.bonds.map((b) => ({ a: b.a, b: b.b, order: b.order })) };
}
