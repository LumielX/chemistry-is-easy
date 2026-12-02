/** GHS hazard pictograms (UN GHS). Defined here so the engine never imports from the content layer. */
export type GhsCode = 'GHS01' | 'GHS02' | 'GHS03' | 'GHS04' | 'GHS05' | 'GHS06' | 'GHS07' | 'GHS08' | 'GHS09';
import type { DataSource } from './source';

export const SOURCES: DataSource[] = [
  {
    title: 'GHS Classification (Rev.11, 2025) Summary — Hazard Class Pictograms',
    publisher: 'PubChem, National Center for Biotechnology Information (summarising UNECE GHS Rev.11)',
    url: 'https://pubchem.ncbi.nlm.nih.gov/ghs/',
    accessed: '2026-12-02',
    fields: ['code', 'pictogramEn', 'hazardClassEn'],
  },
];

export interface GhsPictogram {
  code: GhsCode;
  /** Pictogram name as listed by the source. */
  pictogramEn: string;
  /** Hazard group label as listed by the source (none shown for GHS08/GHS09). */
  hazardClassEn: string | null;
  nameTh: string;
  meaningTh: string;
}

/**
 * The nine GHS pictograms. English names and hazard groups come from the source
 * above; the Thai names are our translations of those labels. Longer
 * explanations with examples belong in chapter 1, cited there.
 */
export const GHS: Record<GhsCode, GhsPictogram> = {
  GHS01: { code: 'GHS01', pictogramEn: 'Exploding Bomb', hazardClassEn: 'Explosives', nameTh: 'ระเบิด', meaningTh: 'วัตถุระเบิด' },
  GHS02: { code: 'GHS02', pictogramEn: 'Flame', hazardClassEn: 'Flammables', nameTh: 'เปลวไฟ', meaningTh: 'สารไวไฟ' },
  GHS03: { code: 'GHS03', pictogramEn: 'Flame Over Circle', hazardClassEn: 'Oxidizers', nameTh: 'เปลวไฟเหนือวงกลม', meaningTh: 'สารออกซิไดซ์' },
  GHS04: { code: 'GHS04', pictogramEn: 'Gas Cylinder', hazardClassEn: 'Compressed Gases', nameTh: 'ถังแก๊ส', meaningTh: 'แก๊สภายใต้ความดัน' },
  GHS05: { code: 'GHS05', pictogramEn: 'Corrosion', hazardClassEn: 'Corrosives', nameTh: 'การกัดกร่อน', meaningTh: 'สารกัดกร่อน' },
  GHS06: { code: 'GHS06', pictogramEn: 'Skull and Crossbones', hazardClassEn: 'Acute Toxicity', nameTh: 'หัวกะโหลกและกระดูกไขว้', meaningTh: 'ความเป็นพิษเฉียบพลัน' },
  GHS07: { code: 'GHS07', pictogramEn: 'Exclamation Mark', hazardClassEn: 'Irritant', nameTh: 'เครื่องหมายตกใจ', meaningTh: 'สารระคายเคือง' },
  GHS08: { code: 'GHS08', pictogramEn: 'Health Hazard', hazardClassEn: null, nameTh: 'อันตรายต่อสุขภาพ', meaningTh: 'อันตรายต่อสุขภาพ' },
  GHS09: { code: 'GHS09', pictogramEn: 'Environment', hazardClassEn: null, nameTh: 'สิ่งแวดล้อม', meaningTh: 'อันตรายต่อสิ่งแวดล้อม' },
};
