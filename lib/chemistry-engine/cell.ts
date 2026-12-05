/**
 * Chapter 11: galvanic cells at standard conditions (PLAN §7.1 #24).
 * E°cell = E°(cathode) − E°(anode). Positive: the cell reaction is
 * spontaneous (galvanic cell). Negative: it needs electricity (electrolytic).
 * Non-standard concentrations are outside the course.
 */
import { HALF_CELLS, type HalfCell } from './data/reduction-potentials';
import { prettyFormula } from './formula/pretty';
import { fail, okResult, type Result } from './result';

export interface CellResult {
  eCell: number;
  spontaneous: boolean;
  /** Cell notation: anode | anode solution || cathode solution | cathode. */
  notation: string;
  /** Balanced overall reaction (electrons cancelled). */
  reaction: string;
  anodeHalf: string;
  cathodeHalf: string;
  electronFlowTh: string;
  noteTh: string;
}

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const term = (f: string, n: number, state?: string) => `${n === 1 ? '' : n}${prettyFormula(f)}${state ? `(${state})` : ''}`;
const side = (xs: HalfCell['oxidized'], k: number) => xs.map((x) => term(x.formula, x.coef * k)).join(' + ');

/** "Zn(s) | Zn²⁺(aq)" for a metal; "Pt(s) | H₂(g) | H⁺(aq)" for a couple on an inert electrode. */
function halfNotation(h: HalfCell, role: 'anode' | 'cathode'): string {
  const ox = h.oxidized.map((x) => `${prettyFormula(x.formula)}(${x.state})`).join(', ');
  const red = h.reduced.filter((x) => x.formula !== h.electrode).map((x) => `${prettyFormula(x.formula)}(${x.state})`).join(', ');
  const electrode = `${prettyFormula(h.electrode)}(s)`;
  // Species in the same phase (both in solution, e.g. Fe²⁺ and Fe³⁺) are separated by a comma, not a line.
  const samePhase = red && [...h.oxidized, ...h.reduced.filter((x) => x.formula !== h.electrode)].every((x) => x.state === 'aq');
  const parts = !red ? [electrode, ox] : samePhase ? [electrode, role === 'anode' ? `${red}, ${ox}` : `${ox}, ${red}`] : [electrode, red, ox];
  return role === 'anode' ? parts.join(' | ') : [...parts].reverse().join(' | ');
}

export function cellPotential(cathodeId: string, anodeId: string, table: readonly HalfCell[] = HALF_CELLS): Result<CellResult> {
  const cathode = table.find((h) => h.id === cathodeId);
  const anode = table.find((h) => h.id === anodeId);
  if (!cathode || !anode) return fail('ไม่มีครึ่งเซลล์นี้ในตารางศักย์ไฟฟ้ารีดักชันมาตรฐาน');
  if (cathode.id === anode.id) return fail('ต้องเลือกครึ่งเซลล์ 2 ชนิดที่ต่างกัน');
  const eCell = Math.round((cathode.E - anode.E) * 1e6) / 1e6;
  const n = (cathode.electrons * anode.electrons) / gcd(cathode.electrons, anode.electrons);
  const kc = n / cathode.electrons;
  const ka = n / anode.electrons;
  const reaction = `${side(cathode.oxidized, kc)} + ${side(anode.reduced, ka)} → ${side(cathode.reduced, kc)} + ${side(anode.oxidized, ka)}`;
  const spontaneous = eCell > 0;
  return okResult({
    eCell,
    spontaneous,
    notation: `${halfNotation(anode, 'anode')} || ${halfNotation(cathode, 'cathode')}`,
    reaction,
    anodeHalf: `แอโนด (ออกซิเดชัน): ${side(anode.reduced, 1)} → ${side(anode.oxidized, 1)} + ${anode.electrons === 1 ? '' : anode.electrons}e⁻`,
    cathodeHalf: `แคโทด (รีดักชัน): ${side(cathode.oxidized, 1)} + ${cathode.electrons === 1 ? '' : cathode.electrons}e⁻ → ${side(cathode.reduced, 1)}`,
    electronFlowTh: `อิเล็กตรอนไหลในลวดจากขั้ว ${prettyFormula(anode.electrode)} (แอโนด ขั้วลบ) ไปยังขั้ว ${prettyFormula(cathode.electrode)} (แคโทด ขั้วบวก)`,
    noteTh: spontaneous
      ? 'E°cell เป็นบวก ปฏิกิริยาเกิดขึ้นเอง ใช้เป็นเซลล์กัลวานิกให้ไฟฟ้าได้'
      : 'E°cell ติดลบ ปฏิกิริยานี้ไม่เกิดขึ้นเอง ถ้าต่อเป็นเซลล์จริง ขั้วจะสลับกัน หรือต้องจ่ายไฟฟ้าให้ (เซลล์อิเล็กโทรลิติก)',
  });
}
