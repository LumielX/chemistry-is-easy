import type { DataSource } from './source';

/**
 * Acid–base indicators for the ph-indicator and titration simulators
 * (PLAN §7.1 #21–22). Every range and colour name comes from one table
 * (filled in from docs/research/ch10.md). The CSS colour is only a picture of
 * the named colour; the name is always shown as text.
 */
export interface Indicator {
  id: string;
  nameTh: string;
  nameEn: string;
  /** pH range over which the colour changes, as printed. */
  low: number;
  high: number;
  acidColorTh: string;
  baseColorTh: string;
  acidCss: string;
  baseCss: string;
}

export const INDICATOR_SOURCE: DataSource = {
  title: 'pH indicator (main table)',
  publisher: 'Wikipedia (CC BY-SA 4.0)',
  url: 'https://en.wikipedia.org/wiki/PH_indicator',
  accessed: '2026-12-05',
  fields: ['low', 'high', 'acid colour', 'base colour'],
};

const RED = '#d1352b';
const YELLOW = '#f2c230';
const BLUE = '#2f6fd0';
/** Shown for "colorless": the page background shows through, the name says ไม่มีสี. */
const COLOURLESS = 'transparent';
const PURPLE_PINK = '#c0399a';

/**
 * Six indicators from one table (D-024). Phenolphthalein's second change
 * (12.0–13.0, back to colourless) and thymol blue (two changes) are left out.
 */
export const INDICATORS: readonly Indicator[] = [
  { id: 'methyl-orange', nameTh: 'เมทิลออเรนจ์', nameEn: 'methyl orange', low: 3.1, high: 4.4, acidColorTh: 'แดง', baseColorTh: 'เหลือง', acidCss: RED, baseCss: YELLOW },
  { id: 'bromocresol-green', nameTh: 'บรอมอครีซอลกรีน', nameEn: 'bromocresol green', low: 3.8, high: 5.4, acidColorTh: 'เหลือง', baseColorTh: 'น้ำเงิน', acidCss: YELLOW, baseCss: BLUE },
  { id: 'methyl-red', nameTh: 'เมทิลเรด', nameEn: 'methyl red', low: 4.4, high: 6.2, acidColorTh: 'แดง', baseColorTh: 'เหลือง', acidCss: RED, baseCss: YELLOW },
  { id: 'litmus', nameTh: 'ลิตมัส', nameEn: 'litmus (azolitmin)', low: 4.5, high: 8.3, acidColorTh: 'แดง', baseColorTh: 'น้ำเงิน', acidCss: RED, baseCss: BLUE },
  { id: 'bromothymol-blue', nameTh: 'บรอมอไทมอลบลู', nameEn: 'bromothymol blue', low: 6.0, high: 7.6, acidColorTh: 'เหลือง', baseColorTh: 'น้ำเงิน', acidCss: YELLOW, baseCss: BLUE },
  { id: 'phenolphthalein', nameTh: 'ฟีนอล์ฟทาลีน', nameEn: 'phenolphthalein', low: 8.3, high: 10.0, acidColorTh: 'ไม่มีสี', baseColorTh: 'ชมพูม่วง', acidCss: COLOURLESS, baseCss: PURPLE_PINK },
];
