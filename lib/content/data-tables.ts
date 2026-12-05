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
  {
    id: 'radii',
    title: 'รัศมีอะตอมและรัศมีไอออน',
    detail: 'รัศมีโคเวเลนต์ (Cordero 2008) และรัศมีไอออนแบบ effective (Shannon 1976) หน่วย pm',
    keywords: ['รัศมีอะตอม', 'รัศมีไอออน', 'รัศมีโคเวเลนต์', 'ขนาดอะตอม', 'atomic radius', 'ionic radius'],
  },
  {
    id: 'half-lives',
    title: 'ครึ่งชีวิตของไอโซโทปกัมมันตรังสี',
    detail: 'ครึ่งชีวิตและแบบการสลายตัวจาก LNHB/DDEP',
    keywords: ['ครึ่งชีวิต', 'ไอโซโทปกัมมันตรังสี', 'half-life', 'คาร์บอน-14', 'ไอโอดีน-131'],
  },
  {
    id: 'bond-energies',
    title: 'พลังงานพันธะและความยาวพันธะเฉลี่ย',
    detail: 'ค่าเฉลี่ยในสถานะแก๊ส หน่วย kJ/mol และ pm (Moore, Zhou & Garand, LibreTexts)',
    keywords: ['พลังงานพันธะ', 'ความยาวพันธะ', 'bond energy', 'bond enthalpy', 'bond length'],
  },
  {
    id: 'isotopic-composition',
    title: 'ปริมาณไอโซโทปในธรรมชาติ',
    detail: 'มวลและปริมาณร้อยละของไอโซโทปเสถียรของ B, C, Ne, Mg, Cl, Cu (NIST)',
    keywords: ['ไอโซโทป', 'มวลอะตอมเฉลี่ย', 'isotopic abundance', 'คลอรีน-35'],
  },
  {
    id: 'gases-at-stp',
    title: 'สารที่เป็นแก๊สที่ STP',
    detail: 'สารที่ใช้ 22.4 dm³/mol ได้ (0 °C, 1 atm) และจุดเดือดจาก PubChem (HSDB)',
    keywords: ['แก๊ส', 'STP', 'จุดเดือด', 'ปริมาตรต่อโมล'],
  },
  {
    id: 'solvents',
    title: 'ค่าคงที่ของตัวทำละลาย',
    detail: 'Kb ค่าคงที่ของการเพิ่มขึ้นของจุดเดือด และ Kf ค่าคงที่ของการลดลงของจุดเยือกแข็ง (CK-12)',
    keywords: ['Kb', 'Kf', 'ค่าคงที่ของการเพิ่มขึ้นของจุดเดือด', 'ค่าคงที่ของการลดลงของจุดเยือกแข็ง', 'จุดเดือด', 'จุดเยือกแข็ง', 'สมบัติคอลลิเกทีฟ'],
  },
  {
    id: 'acid-base-constants',
    title: 'ค่าคงที่การแตกตัวของกรดอ่อนและเบสอ่อน',
    detail: 'Ka และ Kb ที่ 25 °C จากภาคผนวก C และ D ของ Saylor (ข้อมูลจาก CRC Handbook)',
    keywords: ['Ka', 'Kb', 'ค่าคงที่การแตกตัวของกรด', 'ค่าคงที่การแตกตัวของเบส', 'กรดแอซีติก', 'แอมโมเนีย'],
  },
  {
    id: 'indicators',
    title: 'อินดิเคเตอร์กรด-เบส',
    detail: 'ช่วง pH ที่เปลี่ยนสีและสีของอินดิเคเตอร์ 6 ชนิด (Wikipedia)',
    keywords: ['อินดิเคเตอร์', 'ฟีนอล์ฟทาลีน', 'เมทิลออเรนจ์', 'ลิตมัส', 'บรอมอไทมอลบลู', 'ช่วง pH'],
  },
  {
    id: 'reduction-potentials',
    title: 'ศักย์ไฟฟ้ารีดักชันมาตรฐาน',
    detail: 'E° ที่ 25 °C ของครึ่งปฏิกิริยารีดักชัน (CK-12 ตาราง 23.6.1)',
    keywords: ['E°', 'ศักย์ไฟฟ้ามาตรฐาน', 'ศักย์ไฟฟ้ารีดักชัน', 'ครึ่งเซลล์', 'ขั้วไฮโดรเจนมาตรฐาน'],
  },
];

export const dataTable = (id: string): DataTableInfo => {
  const t = DATA_TABLES.find((x) => x.id === id);
  if (!t) throw new Error(`unknown data table ${id}`);
  return t;
};
