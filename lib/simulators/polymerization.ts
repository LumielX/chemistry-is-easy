/**
 * Pure helpers for the polymerization simulator (PLAN §7.1 #28): presets,
 * repeat-unit text, the equation as plain text, and the qualitative structure
 * notes (linear, branched, network) from the IPST guide (docs/research/ch13.md T1).
 */
import { MONOMERS, type Monomer } from '@/lib/chemistry-engine/data/monomers';
import type { PolymerResult } from '@/lib/chemistry-engine/polymer';

export const NONE = 'none';

export const POLYMER_PRESETS: readonly { id: string; label: string; monomers: [string, string] }[] = [
  { id: 'pe', label: 'PE', monomers: ['ethene', NONE] },
  { id: 'pvc', label: 'PVC', monomers: ['chloroethene', NONE] },
  { id: 'ps', label: 'PS', monomers: ['styrene', NONE] },
  { id: 'nylon', label: 'ไนลอน-6,6', monomers: ['hexanedioic-acid', 'hexane-1,6-diamine'] },
  { id: 'nylon-cl', label: 'ไนลอน-6,6 (จากแอซิดคลอไรด์)', monomers: ['hexanedioyl-dichloride', 'hexane-1,6-diamine'] },
  { id: 'pet', label: 'PET', monomers: ['terephthalic-acid', 'ethane-1,2-diol'] },
  { id: 'pla', label: 'PLA', monomers: ['lactic-acid', NONE] },
  { id: 'peptide', label: 'พอลิเพปไทด์ (ไกลซีน)', monomers: ['glycine', NONE] },
];

/** Repeat units of addition polymers: one C=C opens (for isoprene, 1,4-addition leaves C=C in the middle). */
const ADDITION_UNIT: Record<string, string> = {
  ethene: 'CH2-CH2',
  propene: 'CH2-CH(CH3)',
  chloroethene: 'CH2-CHCl',
  styrene: 'CH2-CH(C6H5)',
  tetrafluoroethene: 'CF2-CF2',
  isoprene: 'CH2-C(CH3)=CH-CH2',
};

/** Repeat units of single-monomer condensation polymers. */
const SELF_UNIT: Record<string, string> = {
  'lactic-acid': 'OCH(CH3)CO',
  glycine: 'NHCH2CO',
  alanine: 'NHCH(CH3)CO',
};

/** The part of a diacid (or diacyl chloride) left in the chain: HOOC…COOH → CO…CO. */
const acidCore = (m: Monomer) => m.display.replace(/^(HOOC|ClOC)/, 'CO').replace(/(COOH|COCl)$/, 'CO');
/** The part of a diamine or diol left in the chain: H2N…NH2 → NH…NH, HO…OH → O…O. */
const baseCore = (m: Monomer) => m.display.replace(/^H2N/, 'NH').replace(/NH2$/, 'NH').replace(/^HO/, 'O').replace(/OH$/, 'O');

export const monomerById = (id: string) => MONOMERS.find((m) => m.id === id);

/** Repeat unit as plain text with bond marks, e.g. "CO(CH2)4CO-NH(CH2)6NH". */
export function repeatUnitText(ids: string[], r: PolymerResult): string {
  const ms = [...new Set(ids)].map((id) => monomerById(id)!);
  if (r.type === 'addition') return ADDITION_UNIT[ms[0]!.id] ?? ms[0]!.formula;
  if (ms.length === 1) return SELF_UNIT[ms[0]!.id] ?? ms[0]!.formula;
  const acid = ms.find((m) => (m.groups.acid ?? 0) + (m.groups.acylChloride ?? 0) === 2)!;
  const base = ms.find((m) => m !== acid)!;
  return `${acidCore(acid)}-${baseCore(base)}`;
}

const SUB = '₀₁₂₃₄₅₆₇₈₉';
/** Subscript every count that follows an atom or a closing bracket; bond marks become –, =. */
export const pretty = (s: string) => s.replace(/([A-Za-z)])(\d+)/g, (_m, a: string, d: string) => a + d.replace(/\d/g, (x) => SUB[Number(x)]!)).replace(/-/g, '–');

/** The polymerisation equation as display text, e.g. "n CH₂=CH₂ → [–CH₂–CH₂–]ₙ". */
export function equationText(ids: string[], r: PolymerResult): string {
  const unique = [...new Set(ids)];
  const left = unique.map((id) => `n ${pretty(monomerById(id)!.display).replace(/–/g, '-')}`).join(' + ');
  const per = r.byproductCount && r.type === 'condensation' ? (unique.length === 2 ? '2n' : 'n') : '';
  const lost = r.byproduct ? ` + ${per} ${r.byproduct === 'H2O' ? 'H₂O' : 'HCl'}` : '';
  return `${left} → [–${pretty(repeatUnitText(ids, r))}–]ₙ${lost}`;
}

export type Structure = 'linear' | 'branched' | 'network';

/** Structure notes paraphrased from the IPST guide (outcomes ๑๒–๑๔) and the vulcanization source (ch13.md T3). */
export const STRUCTURE_NOTES: Record<Structure, { label: string; textTh: string }> = {
  linear: { label: 'แบบเส้น', textTh: 'สายพอลิเมอร์เรียงชิดกันได้ดี เมื่อได้รับความร้อนจะอ่อนตัวและขึ้นรูปใหม่ได้ (พอลิเมอร์เทอร์มอพลาสติก)' },
  branched: { label: 'แบบกิ่ง', textTh: 'มีกิ่งแตกออกจากสายหลัก สายจึงเรียงชิดกันได้น้อยลง ความหนาแน่นต่ำกว่าแบบเส้น เมื่อได้รับความร้อนยังอ่อนตัวได้ (พอลิเมอร์เทอร์มอพลาสติก)' },
  network: { label: 'แบบร่างแห', textTh: 'สายต่าง ๆ เชื่อมกันด้วยพันธะโคเวเลนต์เป็นร่างแห เมื่อได้รับความร้อนไม่อ่อนตัวและขึ้นรูปใหม่ไม่ได้ (พอลิเมอร์เทอร์มอเซต) เช่น ยางที่ผ่านวัลคาไนเซชันซึ่งมีกำมะถันเชื่อมระหว่างสาย' },
};
