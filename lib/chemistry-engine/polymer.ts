/**
 * Chapter 13: joining monomers into a linear polymer, counted per repeat unit
 * (end groups ignored, D-028). The type comes from the functional groups:
 * a C=C gives addition (repeat unit = monomer, nothing lost); two groups that
 * react (–COOH or –COCl with –NH₂ or –OH) give condensation, losing H₂O
 * (or HCl from an acyl chloride) at every new link.
 */
import { MONOMERS, type Monomer } from './data/monomers';
import { molarMass } from './formula/mass';
import { parseFormula } from './formula/parse';
import { fail, okResult, type Result } from './result';

export interface PolymerResult {
  type: 'addition' | 'condensation';
  repeatUnitFormula: string;
  /** Molar mass of n repeat units, g/mol (end groups ignored). */
  molarMass: number;
  repeatUnitMass: number;
  /** Small molecule lost, or null for addition. */
  byproduct: 'H2O' | 'HCl' | null;
  byproductCount: number;
  /** New link in a condensation polymer. */
  link: 'amide' | 'ester' | null;
  /** Name of the polymer when the sources name it (PE, nylon-6,6 …), else null. */
  nameEn: string | null;
  reasonTh: string;
}

const NAMES: Record<string, string> = {
  ethene: 'polyethene (PE)',
  propene: 'polypropene (PP)',
  chloroethene: 'poly(chloroethene) (PVC)',
  styrene: 'polystyrene (PS)',
  tetrafluoroethene: 'PTFE',
  isoprene: 'polyisoprene',
  'hexane-1,6-diamine+hexanedioic-acid': 'nylon-6,6',
  'hexane-1,6-diamine+hexanedioyl-dichloride': 'nylon-6,6',
  'ethane-1,2-diol+terephthalic-acid': 'PET',
  'benzene-1,4-diamine+terephthalic-acid': 'Kevlar',
  'lactic-acid': 'PLA',
};

export const MIN_N = 2;
export const MAX_N = 100_000;

function counts(formula: string): Record<string, number> {
  const r = parseFormula(formula);
  if (!r.ok) throw new Error(`monomer formula ${formula}: ${r.error.messageTh}`);
  return r.value.counts;
}

/** Hill order: C, H, then the other elements alphabetically. */
function hill(c: Record<string, number>): string {
  const keys = Object.keys(c).filter((k) => c[k]);
  const order = keys.includes('C') ? ['C', ...(keys.includes('H') ? ['H'] : []), ...keys.filter((k) => k !== 'C' && k !== 'H').sort()] : keys.sort();
  return order.map((k) => `${k}${c[k] === 1 ? '' : c[k]}`).join('');
}

const acidEnds = (m: Monomer) => (m.groups.acid ?? 0) + (m.groups.acylChloride ?? 0);
const baseEnds = (m: Monomer) => (m.groups.amine ?? 0) + (m.groups.alcohol ?? 0);

export function polymerize(monomerIds: string[], n: number): Result<PolymerResult> {
  if (!Number.isInteger(n) || n < MIN_N || n > MAX_N) return fail(`จำนวนหน่วยซ้ำ n ต้องเป็นจำนวนเต็มตั้งแต่ ${MIN_N} ถึง ${MAX_N.toLocaleString('en-US')}`);
  const ms: Monomer[] = [];
  for (const id of new Set(monomerIds)) {
    const m = MONOMERS.find((x) => x.id === id);
    if (!m) return fail(`ไม่รู้จักมอนอเมอร์ ${id}`);
    ms.push(m);
  }
  if (ms.length === 0 || ms.length > 2) return fail('เลือกมอนอเมอร์ 1 หรือ 2 ชนิด');
  const key = ms
    .map((m) => m.id)
    .sort()
    .join('+');

  let type: PolymerResult['type'];
  let perUnit = 0;
  let byproduct: PolymerResult['byproduct'] = null;
  let link: PolymerResult['link'] = null;
  let reasonTh: string;

  if (ms.some((m) => m.groups.alkene)) {
    if (ms.length > 1) return fail('เครื่องนี้ต่อแบบเติมได้ทีละมอนอเมอร์ชนิดเดียว การต่อมอนอเมอร์ต่างชนิดกัน (โคพอลิเมอร์) อธิบายไว้ในเนื้อหา');
    type = 'addition';
    reasonTh = `${ms[0]!.nameEn} มีพันธะคู่ C=C พันธะหนึ่งในพันธะคู่แตกออกแล้วต่อกับโมเลกุลข้าง ๆ จึงเป็นพอลิเมอร์แบบเติม หน่วยซ้ำมีอะตอมเท่ากับมอนอเมอร์และไม่มีโมเลกุลเล็กหลุดออก`;
  } else {
    // Condensation: every link joins an acid end (–COOH, –COCl) to an –NH2 or –OH end.
    const pair = ms.length === 2 && ((acidEnds(ms[0]!) === 2 && baseEnds(ms[0]!) === 0 && baseEnds(ms[1]!) === 2 && acidEnds(ms[1]!) === 0) || (acidEnds(ms[1]!) === 2 && baseEnds(ms[1]!) === 0 && baseEnds(ms[0]!) === 2 && acidEnds(ms[0]!) === 0));
    const single = ms.length === 1 && acidEnds(ms[0]!) === 1 && baseEnds(ms[0]!) === 1;
    const mixed = ms.some((m) => acidEnds(m) === 1 && baseEnds(m) === 1);
    if (!pair && !single && ms.length === 2 && mixed) return fail('ยังไม่รองรับในเครื่องนี้: การต่อมอนอเมอร์ที่มีสองหมู่ในโมเลกุลเดียวต่างชนิดกัน (เช่น กรดอะมิโนสองชนิด) เครื่องนี้ต่อได้ทีละชนิด');
    if (!pair && !single) {
      return fail(
        ms.length === 1
          ? 'มอนอเมอร์นี้ไม่มีพันธะคู่ C=C และมีหมู่ฟังก์ชันที่ทำปฏิกิริยากันได้ไม่ครบสองปลาย จึงต่อเป็นสายยาวเองไม่ได้ ลองเลือกมอนอเมอร์อีกชนิดมาคู่กัน'
          : 'มอนอเมอร์คู่นี้ต่อกันเป็นสายยาวไม่ได้ ต้องมีชนิดหนึ่งที่มี –COOH หรือ –COCl สองหมู่ และอีกชนิดที่มี –NH₂ หรือ –OH สองหมู่',
      );
    }
    type = 'condensation';
    perUnit = pair ? 2 : 1;
    byproduct = ms.some((m) => m.groups.acylChloride) ? 'HCl' : 'H2O';
    link = ms.some((m) => m.groups.amine) ? 'amide' : 'ester';
    const lost = byproduct === 'HCl' ? 'HCl' : 'H₂O';
    reasonTh = pair
      ? `มอนอเมอร์แต่ละชนิดมีหมู่ฟังก์ชันสองหมู่ที่ปลายทั้งสองข้าง หมู่ของชนิดหนึ่งทำปฏิกิริยากับหมู่ของอีกชนิดเกิดพันธะ${link === 'amide' ? 'เอไมด์' : 'เอสเทอร์'}และเสีย ${lost} จึงเป็นพอลิเมอร์แบบควบแน่น หน่วยซ้ำมีมอนอเมอร์สองชนิดและเกิดพันธะใหม่ 2 พันธะ จึงเสีย ${lost} 2 โมเลกุลต่อหน่วยซ้ำ`
      : `มอนอเมอร์มีหมู่ฟังก์ชันสองชนิดที่ทำปฏิกิริยากันได้อยู่ในโมเลกุลเดียว จึงต่อกันเองเกิดพันธะ${link === 'amide' ? 'เอไมด์' : 'เอสเทอร์'}และเสีย ${lost} 1 โมเลกุลต่อหน่วยซ้ำ เป็นพอลิเมอร์แบบควบแน่น`;
  }

  const c: Record<string, number> = {};
  for (const m of ms) for (const [el, k] of Object.entries(counts(m.formula))) c[el] = (c[el] ?? 0) + k;
  if (byproduct) for (const [el, k] of Object.entries(counts(byproduct))) c[el] = (c[el] ?? 0) - perUnit * k;
  const repeatUnitMass = molarMass(c);
  return okResult({
    type,
    repeatUnitFormula: hill(c),
    repeatUnitMass,
    molarMass: n * repeatUnitMass,
    byproduct,
    byproductCount: perUnit * n,
    link,
    nameEn: NAMES[key] ?? null,
    reasonTh,
  });
}
