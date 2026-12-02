/**
 * Pure helpers for the periodic-trends simulator (PLAN §7.1 #2): a property
 * along one period (left → right) or one group (top → bottom). Values come only
 * from the element data; an element without a value is listed, never estimated.
 */
import { ELEMENTS, type Element } from '@/lib/chemistry-engine/data/elements';
import { TREND_INFO, type TrendKey } from '@/lib/chemistry-engine/periodic';

export type Along = { kind: 'period'; n: number } | { kind: 'group'; n: number };

export interface TrendLine {
  /** Every element on the line, in order, including those without data. */
  elements: Element[];
  /** [group or period, value] for elements that have a value. */
  points: [number, number][];
  /** Symbols of elements the source gives no value for. */
  missing: string[];
}

export function trendAlong(key: TrendKey, along: Along): TrendLine {
  const elements =
    along.kind === 'period'
      ? ELEMENTS.filter((e) => e.period === along.n && e.group !== null).sort((a, b) => a.group! - b.group!)
      : ELEMENTS.filter((e) => e.group === along.n).sort((a, b) => a.period - b.period);
  const points: [number, number][] = [];
  const missing: string[] = [];
  for (const e of elements) {
    const v = e[key];
    if (v === null) missing.push(e.symbol);
    else points.push([along.kind === 'period' ? e.group! : e.period, v]);
  }
  return { elements, points, missing };
}

const fmt = (v: number) => String(Number(v.toPrecision(4)));

export function trendSummary(key: TrendKey, along: Along): string {
  const t = trendAlong(key, along);
  const info = TREND_INFO[key];
  const unit = info.unit ? ` ${info.unit}` : '';
  const where = along.kind === 'period' ? `ตามคาบที่ ${along.n} จากซ้ายไปขวา` : `ตามหมู่ที่ ${along.n} จากบนลงล่าง`;
  const withData = t.elements.filter((e) => !t.missing.includes(e.symbol));
  const noData = t.missing.length ? ` ไม่มีข้อมูลของ ${t.missing.join(', ')}` : '';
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
