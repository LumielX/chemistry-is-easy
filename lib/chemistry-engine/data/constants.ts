import type { DataSource } from './source';

export interface Constant {
  value: number;
  unit: string;
  nameTh: string;
  /** Key into SOURCES (by title) so every number can be traced. */
  source: string;
  exact?: boolean;
  note?: string;
}

const CODATA = 'NIST CODATA 2022';
const IPST = 'IPST chemistry curriculum guide (2560)';
const STP_PAGE = 'Standard temperature and pressure (Wikipedia)';
const BIPM_SI = 'The International System of Units (SI), 9th edition (BIPM)';
const CK12_CHARLES = "14.4: Charles's Law (CK-12)";

export const SOURCES: DataSource[] = [
  {
    title: CODATA,
    publisher: 'National Institute of Standards and Technology (NIST), CODATA Internationally recommended 2022 values',
    url: 'https://physics.nist.gov/cuu/Constants/index.html',
    accessed: '2026-12-01',
    fields: ['N_A', 'R', 'F', 'e', 'h', 'c'],
  },
  {
    title: IPST,
    publisher: 'สถาบันส่งเสริมการสอนวิทยาศาสตร์และเทคโนโลยี (สสวท.) — คู่มือการใช้หลักสูตรรายวิชาเพิ่มเติม วิชาเคมี (ฉบับปรับปรุง พ.ศ. 2560)',
    url: 'https://www.scimath.org/e-books/8417/flippingbook/41/',
    accessed: '2026-12-01',
    fields: ['N_A_CURRICULUM', 'MOLAR_VOLUME_STP', 'KW_25C'],
  },
  {
    title: STP_PAGE,
    publisher: 'Wikipedia (CC BY-SA 4.0), "273.15 K (0 °C)"; docs/research/ch04.md T5',
    url: 'https://en.wikipedia.org/wiki/Standard_temperature_and_pressure',
    accessed: '2026-12-03',
    fields: ['ZERO_CELSIUS_IN_K'],
  },
  {
    title: BIPM_SI,
    publisher: 'Bureau International des Poids et Mesures (BIPM), CC BY 4.0: 10th CGPM (1954) Resolution 4, 1 standard atmosphere = 101 325 N/m²; docs/research/ch04.md T5',
    url: 'https://www.bipm.org/documents/20126/41483022/SI-Brochure-9-EN.pdf',
    accessed: '2026-12-03',
    fields: ['ATM_IN_PA'],
  },
  {
    title: CK12_CHARLES,
    publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts: "K = °C + 273"; docs/research/ch07.md T2, DECISIONS D-021',
    url: "https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/14%3A_The_Behavior_of_Gases/14.04%3A_Charles%27s_Law",
    accessed: '2026-12-04',
    fields: ['CELSIUS_OFFSET_COURSE'],
  },
];

/**
 * Exact CODATA values for calculations, plus the rounded values the Thai
 * curriculum teaches with (DECISIONS D-007). Content uses the curriculum
 * values and says so; the /data page shows both side by side.
 */
export const CONSTANTS = {
  N_A: { value: 6.02214076e23, unit: 'mol⁻¹', nameTh: 'เลขอาโวกาโดร', source: CODATA, exact: true },
  R: { value: 8.314462618, unit: 'J mol⁻¹ K⁻¹', nameTh: 'ค่าคงตัวของแก๊ส', source: CODATA, exact: true, note: 'ค่าแน่นอน ทศนิยมไม่รู้จบ' },
  F: { value: 96485.33212, unit: 'C mol⁻¹', nameTh: 'ค่าคงตัวฟาราเดย์', source: CODATA, exact: true, note: 'ค่าแน่นอน ทศนิยมไม่รู้จบ' },
  e: { value: 1.602176634e-19, unit: 'C', nameTh: 'ประจุมูลฐาน', source: CODATA, exact: true },
  h: { value: 6.62607015e-34, unit: 'J s', nameTh: 'ค่าคงตัวของพลังค์', source: CODATA, exact: true },
  c: { value: 299792458, unit: 'm s⁻¹', nameTh: 'อัตราเร็วแสงในสุญญากาศ', source: CODATA, exact: true },
  N_A_CURRICULUM: {
    value: 6.02e23,
    unit: 'อนุภาค/mol',
    nameTh: 'เลขอาโวกาโดร (ค่าที่ใช้ในหลักสูตร)',
    source: IPST,
  },
  ATM_IN_PA: {
    value: 101325,
    unit: 'Pa',
    nameTh: 'ความดัน 1 บรรยากาศมาตรฐาน (atm)',
    source: BIPM_SI,
    exact: true,
  },
  CELSIUS_OFFSET_COURSE: {
    value: 273,
    unit: 'K',
    nameTh: 'ค่าที่เว็บนี้ใช้แปลงองศาเซลเซียสเป็นเคลวิน (K = °C + 273)',
    source: CK12_CHARLES,
    note: 'ค่าแน่นอนคือ 273.15 เว็บนี้ใช้ 273 ทุกบท',
  },
  ZERO_CELSIUS_IN_K: {
    value: 273.15,
    unit: 'K',
    nameTh: '0 °C ในหน่วยเคลวิน (ศูนย์สัมบูรณ์ 0 K = −273.15 °C)',
    source: STP_PAGE,
    exact: true,
    note: 'เว็บนี้ใช้ 273 ในการคำนวณ',
  },
  MOLAR_VOLUME_STP: {
    value: 22.4,
    unit: 'dm³/mol',
    nameTh: 'ปริมาตรของแก๊ส 1 โมลที่ STP (0 °C, 1 atm)',
    source: IPST,
  },
  KW_25C: {
    value: 1.0e-14,
    unit: '–',
    nameTh: 'ค่าคงที่การแตกตัวของน้ำที่ 25 °C',
    source: IPST,
    note: 'ระบุในตารางผลการเรียนรู้ หน้า flippingbook 37 ของคู่มือเดียวกัน',
  },
} satisfies Record<string, Constant>;
