import { ELEMENTS, type Element } from './data/elements';

/**
 * Cell of an element in the 18-column table used in Thai school books: La and
 * Ac sit in group 3; Ce–Lu and Th–Lr go to two rows below (rows 9 and 10).
 */
export function elementGridPosition(z: number): { row: number; col: number } {
  if (z >= 58 && z <= 71) return { row: 9, col: z - 54 };
  if (z >= 90 && z <= 103) return { row: 10, col: z - 86 };
  const e = ELEMENTS[z - 1];
  if (!e || e.group === null) throw new Error(`no grid cell for Z=${z}`);
  return { row: e.period, col: e.group };
}

/** The usual ion charge of the main groups the course covers (chapters 2–3). */
export const USUAL_ION_CHARGE: Readonly<Record<number, number>> = { 1: 1, 2: 2, 13: 3, 15: -3, 16: -2, 17: -1 };

export type TrendKey = 'atomicRadius' | 'electronegativity' | 'ionizationEnergy' | 'electronAffinity';

export interface TrendInfo {
  labelTh: string;
  unit: string;
  /** Groups left out of this trend on purpose, with the reason (not "no data"). */
  excludeGroups?: number[];
  excludeReasonTh?: string;
}

export const TREND_INFO: Record<TrendKey, TrendInfo> = {
  atomicRadius: {
    labelTh: 'รัศมีอะตอม (รัศมีโคเวเลนต์)',
    unit: 'pm',
    excludeGroups: [18],
    // A teaching choice (DECISIONS D-014), not a claim from the source: the values are still shown per element.
    excludeReasonTh: 'เว็บนี้ไม่นำแก๊สมีตระกูลมาเทียบในแนวโน้มรัศมี ดูค่าของแต่ละธาตุได้ที่รายละเอียดธาตุ',
  },
  electronegativity: { labelTh: 'อิเล็กโทรเนกาติวิตี (สเกลพอลิง)', unit: '' },
  ionizationEnergy: { labelTh: 'พลังงานไอออไนเซชันลำดับที่ 1', unit: 'kJ/mol' },
  electronAffinity: { labelTh: 'สัมพรรคภาพอิเล็กตรอน', unit: 'kJ/mol' },
};

/** True when the element is left out of this trend on purpose (see TrendInfo.excludeGroups). */
export const excludedFromTrend = (key: TrendKey, e: Element) => (TREND_INFO[key].excludeGroups ?? []).includes(e.group ?? -1);

/** A property's value for the trend: null when there is no data or the element is excluded (never estimated). */
export const trendValue = (key: TrendKey, e: Element): number | null => (excludedFromTrend(key, e) ? null : e[key]);

/** Normalizes a property to 0–1 over the elements that have a value; null = no data or excluded. */
export function trendScale(key: TrendKey) {
  const vals = ELEMENTS.map((e) => trendValue(key, e)).filter((v): v is number => v !== null);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  return {
    min,
    max,
    value(e: Element): number | null {
      const v = trendValue(key, e);
      return v === null ? null : (v - min) / (max - min);
    },
  };
}

/** Strongest share of the primary colour in a trend cell; tests keep body text ≥ 4.5:1 on it. */
export const TREND_MAX_MIX = 0.4;

export type Category =
  | 'alkali'
  | 'alkaline-earth'
  | 'transition'
  | 'post-transition'
  | 'metalloid'
  | 'nonmetal'
  | 'halogen'
  | 'noble-gas'
  | 'lanthanide'
  | 'actinide';

const FROM_PUBCHEM: Record<string, Category> = {
  'Alkali metal': 'alkali',
  'Alkaline earth metal': 'alkaline-earth',
  'Transition metal': 'transition',
  'Post-transition metal': 'post-transition',
  Metalloid: 'metalloid',
  Nonmetal: 'nonmetal',
  Halogen: 'halogen',
  'Noble gas': 'noble-gas',
  Lanthanide: 'lanthanide',
  Actinide: 'actinide',
};

/** Category text is always shown (abbreviation in the cell, full name in the legend) — never colour alone. */
export const CATEGORY_INFO: Record<Category, { labelTh: string; abbr: string; tint: string }> = {
  alkali: { labelTh: 'โลหะแอลคาไล', abbr: 'AK', tint: '--strand-organic' },
  'alkaline-earth': { labelTh: 'โลหะแอลคาไลน์เอิร์ท', abbr: 'AE', tint: '--strand-practice' },
  transition: { labelTh: 'โลหะแทรนซิชัน', abbr: 'TR', tint: '--strand-quantities' },
  'post-transition': { labelTh: 'โลหะหลังแทรนซิชัน', abbr: 'PT', tint: '--secondary' },
  metalloid: { labelTh: 'กึ่งโลหะ', abbr: 'MD', tint: '--strand-reactions' },
  nonmetal: { labelTh: 'อโลหะ', abbr: 'NM', tint: '--strand-structure' },
  halogen: { labelTh: 'แฮโลเจน', abbr: 'HL', tint: '--primary' },
  'noble-gas': { labelTh: 'แก๊สมีตระกูล', abbr: 'NG', tint: '--text-muted' },
  lanthanide: { labelTh: 'แลนทาไนด์', abbr: 'LN', tint: '--strand-practice' },
  actinide: { labelTh: 'แอกทิไนด์', abbr: 'AC', tint: '--strand-organic' },
};

export function categoryOf(e: Element): Category {
  const c = FROM_PUBCHEM[e.groupBlock];
  if (!c) throw new Error(`unknown PubChem GroupBlock "${e.groupBlock}" for ${e.symbol}`);
  return c;
}
