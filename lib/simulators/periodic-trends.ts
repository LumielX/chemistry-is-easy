/**
 * Pure helpers for the periodic-trends simulator (PLAN §7.1 #2): a property
 * along one period (left → right) or one group (top → bottom). Values come only
 * from the element data; an element without a value is listed, never estimated.
 */
import { ELEMENTS, type Element } from '@/lib/chemistry-engine/data/elements';
import { IONIC_RADII } from '@/lib/chemistry-engine/data/ionic-radii';
import { TREND_INFO, USUAL_ION_CHARGE, excludedFromTrend, type TrendKey } from '@/lib/chemistry-engine/periodic';

export type Along = { kind: 'period'; n: number } | { kind: 'group'; n: number };

export interface TrendLine {
  /** Every element on the line, in order, including those without data. */
  elements: Element[];
  /** [position on the line (1 = first element), value] for elements that have a value. */
  points: [number, number][];
  /** Symbols of elements the site's data have no value for (the research covered Z ≤ 38 plus I, Cs, Ba for radii). */
  missing: string[];
  /** Symbols left out of this trend on purpose (TrendInfo.excludeGroups). */
  excluded: string[];
}

export function trendAlong(key: TrendKey, along: Along): TrendLine {
  const elements =
    along.kind === 'period'
      ? ELEMENTS.filter((e) => e.period === along.n && e.group !== null).sort((a, b) => a.group! - b.group!)
      : ELEMENTS.filter((e) => e.group === along.n).sort((a, b) => a.period - b.period);
  const points: [number, number][] = [];
  const missing: string[] = [];
  const excluded: string[] = [];
  elements.forEach((e, i) => {
    const v = e[key];
    if (excludedFromTrend(key, e)) excluded.push(e.symbol);
    else if (v === null) missing.push(e.symbol);
    else points.push([i + 1, v]);
  });
  return { elements, points, missing, excluded };
}

const fmt = (v: number) => String(Number(v.toPrecision(4)));

const SUP: Record<string, string> = { '1': '', '2': '²', '3': '³' };

/**
 * Ionic radii down a group (the group's usual ion), to draw beside the atomic
 * radius. Only ions in the Shannon table (data/ionic-radii.ts); null when the
 * group has none.
 */
export function ionicAlongGroup(group: number): { label: string; points: [number, number][]; note?: string } | null {
  const charge = USUAL_ION_CHARGE[group];
  if (charge === undefined) return null;
  // x matches trendAlong(…, { kind: 'group' }): the element's position down the group.
  const line = trendAlong('atomicRadius', { kind: 'group', n: group }).elements.map((e) => e.symbol);
  const ions = IONIC_RADII.filter((r) => r.charge === charge && line.includes(r.symbol))
    .map((r) => ({ ...r, position: line.indexOf(r.symbol) + 1 }))
    .sort((a, b) => a.position - b.position);
  if (!ions.length) return null;
  const sign = charge > 0 ? '+' : '−';
  const odd = ions.filter((r) => r.cn !== 6);
  return {
    label: `รัศมีไอออน (ประจุ ${Math.abs(charge)}${sign})`,
    // A point for every element down the group (NaN where the table has no ion), so a readout never shows a neighbour's value.
    points: line.map((_, i): [number, number] => [i + 1, ions.find((r) => r.position === i + 1)?.pm ?? Number.NaN]),
    ...(odd.length
      ? { note: odd.map((r) => `${r.symbol}${SUP[String(Math.abs(charge))]}${charge > 0 ? '⁺' : '⁻'} ใช้ค่าที่เลขโคออร์ดิเนชัน ${r.cn} (ตารางไม่มีค่าที่ 6)`).join(' · ') }
      : {}),
  };
}

export function trendSummary(key: TrendKey, along: Along): string {
  const t = trendAlong(key, along);
  const info = TREND_INFO[key];
  const unit = info.unit ? ` ${info.unit}` : '';
  const where = along.kind === 'period' ? `ตามคาบที่ ${along.n} จากซ้ายไปขวา` : `ตามหมู่ที่ ${along.n} จากบนลงล่าง`;
  const withData = t.elements.filter((e) => !t.missing.includes(e.symbol) && !t.excluded.includes(e.symbol));
  const noData =
    (t.missing.length ? ` ไม่มีข้อมูลของ ${t.missing.join(', ')}` : '') +
    (t.excluded.length && info.excludeReasonTh ? ` ไม่รวม ${t.excluded.join(', ')} (${info.excludeReasonTh})` : '');
  if (t.points.length < 2) return `${info.labelTh} ${where}: ข้อมูลไม่พอให้เห็นแนวโน้ม${noData}`;
  const first = t.points[0]![1];
  const last = t.points.at(-1)![1];
  const up = last > first;
  const breaks = t.points.flatMap((p, i) => (i > 0 && (up ? p[1] < t.points[i - 1]![1] : p[1] > t.points[i - 1]![1]) ? [withData[i]!.symbol] : []));
  return (
    `${info.labelTh} ${where} โดยรวม${up ? 'เพิ่มขึ้น' : 'ลดลง'} จาก ${withData[0]!.symbol} ${fmt(first)}${unit} ถึง ${withData.at(-1)!.symbol} ${fmt(last)}${unit}` +
    (breaks.length ? ` แต่ ${breaks.join(', ')} สวนแนวโน้ม (${up ? 'ต่ำกว่า' : 'สูงกว่า'}ธาตุก่อนหน้า)` : '') +
    noData
  );
}
