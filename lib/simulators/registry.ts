import type { SimulatorMeta } from './types';

/**
 * Every simulator on the site (PLAN §7.1). Metadata only — the components are
 * code-split in components/simulators/loader.tsx and load on the page that uses them.
 */
export const SIMULATORS: SimulatorMeta[] = [
  {
    id: 'measurement-lab',
    title: 'ห้องแล็บการวัด',
    subtitle: 'อ่านค่าบิวเรต กระบอกตวง และเครื่องชั่ง เลือกอุปกรณ์ให้เหมาะกับงาน และคำนวณตามกฎเลขนัยสำคัญ',
    chapterId: 'm4-01',
    strand: 'practice',
    tryThis: [
      'อ่านค่าบิวเรตให้ถึงหลักทศนิยมที่สอง แล้วนับว่ามีเลขนัยสำคัญกี่ตัว',
      'เลือกอุปกรณ์สำหรับถ่ายสารละลาย 25.00 mL แล้วดูว่าทำไมกระบอกตวงไม่เหมาะ',
      'ลองบวก 12.11 กับ 0.3 แล้วเทียบกับการคูณ 2.0 กับ 3.14159',
    ],
    tags: ['เลขนัยสำคัญ', 'บิวเรต', 'กระบอกตวง', 'ปิเปตต์', 'เครื่องชั่ง', 'ความเที่ยง', 'ความแม่น'],
  },
];

export const getAllSimulators = (): SimulatorMeta[] => SIMULATORS;
export const getSimulator = (id: string): SimulatorMeta | undefined => SIMULATORS.find((s) => s.id === id);
export const getSimulatorsByChapter = (chapterId: string): SimulatorMeta[] => SIMULATORS.filter((s) => s.chapterId === chapterId);
