import { CONSTANTS } from '@/lib/chemistry-engine/data/constants';

/**
 * The reference tables on /data (PLAN §3.8: tables are searchable). The page
 * renders its section headings from this list, so search and page never drift.
 * Add an entry here when a chapter adds a table (Ka/Kb, E°, solvents …).
 */
export interface DataTableInfo {
  /** Section id on /data. */
  id: string;
  title: string;
  detail: string;
  /** Extra words people search for: names of the values inside the table. */
  keywords: string[];
}

export const DATA_TABLES: readonly DataTableInfo[] = [
  {
    id: 'constants',
    title: 'ค่าคงตัว',
    detail: 'ค่าคงตัวทางเคมีจาก CODATA 2022 และค่าที่หลักสูตรใช้',
    keywords: Object.values(CONSTANTS).map((c) => c.nameTh),
  },
  {
    id: 'weights',
    title: 'มวลอะตอมของธาตุ',
    detail: 'มวลอะตอมมาตรฐานแบบย่อของ IUPAC CIAAW 2024',
    keywords: ['atomic weight', 'มวลอะตอมมาตรฐาน'],
  },
];

export const dataTable = (id: string): DataTableInfo => {
  const t = DATA_TABLES.find((x) => x.id === id);
  if (!t) throw new Error(`unknown data table ${id}`);
  return t;
};
