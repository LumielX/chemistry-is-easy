/**
 * Pure helpers for the bond-energy simulator (PLAN §7.1 #8). Reactions are
 * gas-phase, and every bond comes from the one chapter table
 * (lib/chemistry-engine/data/bond-energies.ts, DECISIONS D-015).
 */
import { enthalpyFromBonds, type BondCount } from '@/lib/chemistry-engine/bond-energy';
import { BOND_ENERGIES } from '@/lib/chemistry-engine/data/bond-energies';
import type { Result } from '@/lib/chemistry-engine/result';

export interface BondReaction {
  id: string;
  /** Plain text with Unicode subscripts (simulators never load KaTeX). */
  equation: string;
  broken: BondCount[];
  formed: BondCount[];
}

export const REACTIONS: readonly BondReaction[] = [
  { id: 'h2-cl2', equation: 'H₂(g) + Cl₂(g) → 2HCl(g)', broken: [{ bond: 'H-H', count: 1 }, { bond: 'Cl-Cl', count: 1 }], formed: [{ bond: 'H-Cl', count: 2 }] },
  { id: 'h2-o2', equation: '2H₂(g) + O₂(g) → 2H₂O(g)', broken: [{ bond: 'H-H', count: 2 }, { bond: 'O=O', count: 1 }], formed: [{ bond: 'O-H', count: 4 }] },
  { id: 'n2-h2', equation: 'N₂(g) + 3H₂(g) → 2NH₃(g)', broken: [{ bond: 'N#N', count: 1 }, { bond: 'H-H', count: 3 }], formed: [{ bond: 'N-H', count: 6 }] },
  {
    id: 'ch4-o2',
    equation: 'CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(g)',
    broken: [{ bond: 'C-H', count: 4 }, { bond: 'O=O', count: 2 }],
    formed: [{ bond: 'O=C=O', count: 2 }, { bond: 'O-H', count: 4 }],
  },
  { id: 'h2-f2', equation: 'H₂(g) + F₂(g) → 2HF(g)', broken: [{ bond: 'H-H', count: 1 }, { bond: 'F-F', count: 1 }], formed: [{ bond: 'H-F', count: 2 }] },
  { id: 'h2-br2', equation: 'H₂(g) + Br₂(g) → 2HBr(g)', broken: [{ bond: 'H-H', count: 1 }, { bond: 'Br-Br', count: 1 }], formed: [{ bond: 'H-Br', count: 2 }] },
  { id: 'h2-i2', equation: 'H₂(g) + I₂(g) → 2HI(g)', broken: [{ bond: 'H-H', count: 1 }, { bond: 'I-I', count: 1 }], formed: [{ bond: 'H-I', count: 2 }] },
  {
    id: 'c2h4-h2',
    equation: 'C₂H₄(g) + H₂(g) → C₂H₆(g)',
    broken: [{ bond: 'C=C', count: 1 }, { bond: 'C-H', count: 4 }, { bond: 'H-H', count: 1 }],
    formed: [{ bond: 'C-C', count: 1 }, { bond: 'C-H', count: 6 }],
  },
];

export function reactionEnergy(r: BondReaction): Result<{ deltaH: number; broken: number; formed: number }> {
  return enthalpyFromBonds(r.broken, r.formed, BOND_ENERGIES);
}

/** "O=C=O" is the C=O bond in CO₂; triple bonds are stored with # but shown as ≡. */
export const bondLabel = (bond: string) => (bond === 'O=C=O' ? 'C=O (ใน CO₂)' : bond.replace('#', '≡').replace('-', '–'));

export function reactionSummary(r: BondReaction): string {
  const e = reactionEnergy(r);
  if (!e.ok) return e.reasonTh;
  const { deltaH, broken, formed } = e.value;
  const kind = deltaH < 0 ? `คายพลังงานประมาณ ${Math.abs(deltaH)} kJ/mol` : `ดูดพลังงานประมาณ ${deltaH} kJ/mol`;
  return (
    `${r.equation}: สลายพันธะในสารตั้งต้นใช้พลังงาน ${broken} kJ/mol สร้างพันธะในผลิตภัณฑ์คายพลังงาน ${formed} kJ/mol ` +
    `ΔH ≈ ${broken} − ${formed} = ${deltaH} kJ/mol ปฏิกิริยานี้${kind} (ค่าประมาณจากพลังงานพันธะเฉลี่ย ไม่ใช่ค่าที่วัดได้)`
  );
}
