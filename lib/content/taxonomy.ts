import type { Grade } from './types';
import { STRAND_IDS, type Strand } from '@/lib/theme/tokens';

export type { Strand } from '@/lib/theme/tokens';

export interface GradeInfo {
  id: Grade;
  label: string;
  short: string;
  books: string;
  description: string;
}

export const GRADES: GradeInfo[] = [
  {
    id: 'm4',
    label: 'มัธยมศึกษาปีที่ 4',
    short: 'ม.4',
    books: 'เล่ม 1–2',
    description: 'พื้นฐานของเคมีทั้งหมด ทั้งความปลอดภัยในแล็บ อะตอม พันธะ โมล สารละลาย และปริมาณสัมพันธ์',
  },
  {
    id: 'm5',
    label: 'มัธยมศึกษาปีที่ 5',
    short: 'ม.5',
    books: 'เล่ม 3–4',
    description: 'แก๊ส อัตราการเกิดปฏิกิริยา สมดุลเคมี กรด-เบส และเคมีไฟฟ้า',
  },
  {
    id: 'm6',
    label: 'มัธยมศึกษาปีที่ 6',
    short: 'ม.6',
    books: 'เล่ม 5–6',
    description: 'เคมีอินทรีย์ พอลิเมอร์ และการใช้ความรู้เคมีแก้ปัญหาจริง',
  },
];

export const GRADE_MAP: Record<Grade, GradeInfo> = Object.fromEntries(GRADES.map((g) => [g.id, g])) as Record<Grade, GradeInfo>;

export interface StrandInfo {
  id: Strand;
  label: string;
  labelEn: string;
  /** Two letters shown on the element-style chapter tile (never the only cue: the label is shown too). */
  tile: string;
  /** One short word under the tile's letters, like an element name; must fit the smallest tile without cutting. */
  tileLabel: string;
  /** Where the colour comes from (PLAN §5). */
  colourStory: string;
}

const INFO: Record<Strand, Omit<StrandInfo, 'id'>> = {
  practice: { label: 'การทำงานแบบนักเคมี', labelEn: 'Chemistry in Practice', tile: 'Pr', tileLabel: 'ปฏิบัติการ', colourStory: 'สีเปลวไฟของโซเดียม' },
  structure: { label: 'อะตอมและพันธะ', labelEn: 'Atoms & Bonding', tile: 'St', tileLabel: 'โครงสร้าง', colourStory: 'สีเปลวไฟของโพแทสเซียม' },
  quantities: { label: 'ปริมาณสาร', labelEn: 'Chemical Quantities', tile: 'Qt', tileLabel: 'ปริมาณสาร', colourStory: 'สีของสารละลายคอปเปอร์แอมมีน' },
  reactions: { label: 'แก๊ส อัตรา และสมดุล', labelEn: 'Gases, Rates & Equilibrium', tile: 'Rx', tileLabel: 'ปฏิกิริยา', colourStory: 'สีเปลวไฟของแบเรียม' },
  ionic: { label: 'กรด-เบสและเคมีไฟฟ้า', labelEn: 'Acids, Bases & Electrochemistry', tile: 'Io', tileLabel: 'ไอออน', colourStory: 'สีชมพูของฟีนอล์ฟทาลีน' },
  organic: { label: 'เคมีอินทรีย์และพอลิเมอร์', labelEn: 'Organic & Polymers', tile: 'Or', tileLabel: 'อินทรีย์', colourStory: 'สีเปลวไฟของแคลเซียม' },
};

export const STRANDS: StrandInfo[] = STRAND_IDS.map((id) => ({ id, ...INFO[id] }));
export const STRAND_MAP: Record<Strand, StrandInfo> = Object.fromEntries(STRANDS.map((s) => [s.id, s])) as Record<Strand, StrandInfo>;

export const DIFFICULTY_LABEL: Record<1 | 2 | 3, string> = { 1: 'พื้นฐาน', 2: 'ปานกลาง', 3: 'ท้าทาย' };
