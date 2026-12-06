/**
 * Pure helpers for the iupac-namer simulator (PLAN §7.1 #27, §8.1): Thai
 * labels, presets, and PubChem's name where it differs from the systematic
 * name (shown as a supplement). No Thai reading of names: no authoritative
 * source was found (D-027).
 */
import type { FunctionalGroup, OrganicStructure, Substituent } from '@/lib/chemistry-engine/organic/structure';

export const GROUP_TH: Record<FunctionalGroup, string> = {
  none: 'ไม่มี (แอลเคน แอลคีน แอลไคน์)',
  alcohol: 'แอลกอฮอล์ (–OH)',
  ether: 'อีเทอร์ (–O–)',
  aldehyde: 'แอลดีไฮด์ (–CHO)',
  ketone: 'คีโตน (C=O กลางโซ่)',
  'carboxylic-acid': 'กรดคาร์บอกซิลิก (–COOH)',
  ester: 'เอสเทอร์ (–COO–)',
  amine: 'เอมีน (–NH₂)',
  amide: 'เอไมด์ (–CONH₂)',
};

export const SUBSTITUENT_TH: Record<Substituent, string> = {
  methyl: 'เมทิล (–CH₃)',
  ethyl: 'เอทิล (–CH₂CH₃)',
  fluoro: 'ฟลูออโร (–F)',
  chloro: 'คลอโร (–Cl)',
  bromo: 'โบรโม (–Br)',
  iodo: 'ไอโอโด (–I)',
};

const S = (o: Partial<OrganicStructure>): OrganicStructure => ({ chainLength: 1, group: 'none', substituents: [], ...o });

export const NAMER_PRESETS: readonly { id: string; label: string; structure: OrganicStructure }[] = [
  { id: 'isopentane', label: '2-methylbutane', structure: S({ chainLength: 4, substituents: [{ kind: 'methyl', position: 2 }] }) },
  { id: 'but-2-ene', label: 'but-2-ene', structure: S({ chainLength: 4, multipleBond: { position: 2, order: 2 } }) },
  { id: 'propan-2-ol', label: 'propan-2-ol', structure: S({ chainLength: 3, group: 'alcohol', groupPosition: 2 }) },
  { id: 'ethanoic', label: 'กรดเอทาโนอิก', structure: S({ chainLength: 2, group: 'carboxylic-acid' }) },
  { id: 'ethyl-ethanoate', label: 'เอสเทอร์ 4 คาร์บอน', structure: S({ chainLength: 2, group: 'ester', groupPartnerLength: 2 }) },
  { id: 'ethyl-on-c2', label: 'โซ่หลักที่ซ่อนอยู่', structure: S({ chainLength: 4, substituents: [{ kind: 'ethyl', position: 2 }] }) },
];

/**
 * PubChem's IUPAC name where it differs from the systematic name this tool gives (D-027): retained
 * names that IUPAC 2013 also prefers (acetic acid …) and locants that IUPAC 2013 drops (prop-1-ene).
 * Source: PubChem PUG REST, property IUPACName, one request per compound, accessed 2026-12-05
 * (docs/research/ch12.md T3). Shown as a supplement only.
 */
const PUBCHEM_NAME: Record<string, string> = {
  trichloromethane: 'chloroform',
  propene: 'prop-1-ene',
  ethyne: 'acetylene',
  propyne: 'prop-1-yne',
  methanal: 'formaldehyde',
  ethanal: 'acetaldehyde',
  'methanoic acid': 'formic acid',
  'ethanoic acid': 'acetic acid',
  'chloroethanoic acid': '2-chloroacetic acid',
  'methyl methanoate': 'methyl formate',
  'methyl ethanoate': 'methyl acetate',
  'ethyl ethanoate': 'ethyl acetate',
  'propyl ethanoate': 'propyl acetate',
  methanamide: 'formamide',
  ethanamide: 'acetamide',
};

/** New chain length with every position moved back onto the chain (a ketone stays off the ends). */
export function resizeChain(s: OrganicStructure, n: number): OrganicStructure {
  const clamp = (p: number, lo: number, hi: number) => Math.max(lo, Math.min(p, hi));
  const next: OrganicStructure = { ...s, chainLength: n, substituents: s.substituents.map((x) => ({ ...x, position: clamp(x.position, 1, n) })) };
  if (s.multipleBond) {
    if (n < 2) delete next.multipleBond;
    else next.multipleBond = { ...s.multipleBond, position: clamp(s.multipleBond.position, 1, n - 1) };
  }
  if (s.groupPosition !== undefined) next.groupPosition = s.group === 'ketone' ? clamp(s.groupPosition, 2, Math.max(2, n - 1)) : clamp(s.groupPosition, 1, n);
  return next;
}

export const pubchemNameOf = (systematic: string): string | null => PUBCHEM_NAME[systematic] ?? null;
