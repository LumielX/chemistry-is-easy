import { ELEMENT_RECORDS } from './elements.generated';
import type { ElementRecord } from './element-types';
import { atomicRadiusPm } from './radii';
import type { DataSource } from './source';

export type { ElementRecord } from './element-types';

export interface Element extends ElementRecord {
  period: number;
  /** IUPAC group 1–18; null for the f-block rows (Ce–Lu, Th–Lr). */
  group: number | null;
  block: 's' | 'p' | 'd' | 'f';
  /** Covalent radius in pm (data/radii.ts); null where the table has no value or it is left out (D-014). */
  atomicRadius: number | null;
}

const PERIOD_ENDS = [2, 10, 18, 36, 54, 86, 118];

function periodOf(z: number): number {
  return PERIOD_ENDS.findIndex((end) => z <= end) + 1;
}

/** Group and block in the 18-column layout used by Thai school tables (La and Ac in group 3). */
function placeOf(z: number): { group: number | null; block: Element['block'] } {
  const p = periodOf(z);
  const start = p === 1 ? 1 : PERIOD_ENDS[p - 2]! + 1;
  const i = z - start; // 0-based position within the period
  if (p === 1) return { group: z === 1 ? 1 : 18, block: 's' };
  if (i < 2) return { group: i + 1, block: 's' };
  if (p <= 3) return { group: i + 11, block: 'p' }; // periods 2–3: 6 p-elements after 2 s
  if (p <= 5) return i < 12 ? { group: i + 1, block: 'd' } : { group: i + 1, block: 'p' };
  // periods 6–7: s(2), group-3 La/Ac, 14 f, then groups 4–18
  if (i === 2) return { group: 3, block: 'd' };
  if (i < 17) return { group: null, block: 'f' };
  const group = i - 13;
  return { group, block: group <= 12 ? 'd' : 'p' };
}

export const ELEMENTS: readonly Element[] = ELEMENT_RECORDS.map((r) => ({ ...r, period: periodOf(r.z), ...placeOf(r.z), atomicRadius: atomicRadiusPm(r.z) }));

export const ELEMENT_BY_SYMBOL: ReadonlyMap<string, Element> = new Map(ELEMENTS.map((e) => [e.symbol, e]));

export const SOURCES: DataSource[] = [
  {
    title: 'Abridged Standard Atomic Weights 2024',
    publisher: 'IUPAC Commission on Isotopic Abundances and Atomic Weights (CIAAW)',
    url: 'https://www.ciaaw.org/abridged-atomic-weights.htm',
    accessed: '2026-12-01',
    fields: ['atomicWeight'],
  },
  {
    title: 'ชื่อธาตุ (ข้อมูลเปิดภาครัฐ) ตามประกาศสำนักนายกรัฐมนตรี เรื่อง ศัพท์บัญญัติชื่อธาตุ (ราชกิจจานุเบกษา 25 กันยายน 2550)',
    publisher: 'สำนักงานราชบัณฑิตยสภา',
    url: 'https://gdcatalog.go.th/dataset/gdpublish-orst-0501',
    accessed: '2026-12-01',
    fields: ['nameTh'],
  },
  {
    title: 'PubChem Periodic Table (PUG REST periodictable/JSON)',
    publisher: 'National Center for Biotechnology Information (NCBI), U.S. National Library of Medicine',
    url: 'https://pubchem.ncbi.nlm.nih.gov/rest/pug/periodictable/JSON',
    accessed: '2026-12-01',
    fields: ['symbol', 'nameEn', 'electronConfiguration', 'electronegativity', 'ionizationEnergy', 'electronAffinity', 'standardState', 'groupBlock'],
  },
];
