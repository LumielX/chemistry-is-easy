/**
 * A small but complete chapter used to test validation, search and the
 * renderers. Every number in it is about a *made-up* substance, so nothing here
 * is a factual claim that needs a source.
 */
import type { Chapter } from '@/lib/content/types';

export function validChapter(): Chapter {
  return {
    id: 'm4-99',
    grade: 'm4',
    number: 99,
    slug: 'fixture',
    title: 'บทสมมุติสำหรับทดสอบ ความปลอดภัยในปฏิบัติการ',
    titleEn: 'Fixture chapter',
    tagline: 'บทนี้ใช้ทดสอบระบบเท่านั้น',
    strand: 'practice',
    estimatedMinutes: 10,
    difficulty: 1,
    objectives: ['อธิบายเรื่องหนึ่งได้', 'คำนวณเรื่องหนึ่งได้', 'เลือกอุปกรณ์ได้'],
    learn: [
      { kind: 'heading', id: 'intro', text: 'บทนำ' },
      { kind: 'lead', text: 'ย่อหน้านำของบทสมมุติ' },
      { kind: 'text', text: 'ปฏิกิริยาในบทนี้คือ {{eq:e1}} ซึ่งดุลแล้ว' },
      { kind: 'equation', id: 'e1', equation: { kind: 'chemical', reactants: [{ formula: 'H2', coef: 2 }, { formula: 'O2' }], products: [{ formula: 'H2O', coef: 2 }], arrow: 'forward' } },
      { kind: 'heading', id: 'titration', text: 'การไทเทรตสารสมมุติ' },
      { kind: 'text', text: 'สาร **A** เป็นสารสมมุติ' },
      { kind: 'callout', variant: 'mistake', text: 'จุดที่มักเข้าใจผิด' },
      { kind: 'safety', hazards: ['GHS05'], text: 'สวมแว่นตานิรภัย' },
      { kind: 'simulator', simulatorId: 'sim-a' },
    ],
    formulas: [
      {
        id: 'f1',
        name: 'สูตรสมมุติ',
        latex: 'x = 2y',
        variables: [
          { symbol: 'x', meaning: 'ค่าเอ็กซ์', unit: 'mol' },
          { symbol: 'y', meaning: 'ค่าวาย', unit: 'mol' },
        ],
      },
    ],
    simulators: ['sim-a'],
    practice: [1, 2, 3].map((n) => ({
      id: `p${n}`,
      prompt: `โจทย์ฝึกข้อ ${n}`,
      solution: [{ label: 'ขั้นที่ 1' }],
      answer: 'คำตอบ',
      difficulty: 1 as const,
    })),
    quiz: [
      {
        id: 'q1',
        type: 'mcq',
        prompt: 'ข้อใดถูก',
        options: [{ text: 'ถูก', correct: true }, { text: 'ผิด ก', whyWrong: 'เพราะ ก' }, { text: 'ผิด ข', whyWrong: 'เพราะ ข' }],
        explanation: 'คำอธิบายยาวพอสมควรสำหรับข้อนี้',
        topic: 'หัวข้อ ก',
        difficulty: 1,
        anchor: 'intro',
      },
      {
        id: 'q2',
        type: 'mcq',
        prompt: 'สองเท่าของ 3 คือเท่าไร',
        options: [{ text: '6', value: 6, correct: true }, { text: '5', value: 5, whyWrong: 'บวกแทนคูณ' }, { text: '9', value: 9, whyWrong: 'ยกกำลัง' }],
        check: { fn: 'double', args: { x: 3 } },
        explanation: 'คำอธิบายยาวพอสมควรสำหรับข้อนี้',
        topic: 'หัวข้อ ข',
        difficulty: 1,
      },
      { id: 'q3', type: 'truefalse', prompt: 'จริงหรือไม่', correct: true, explanation: 'คำอธิบายยาวพอสมควรสำหรับข้อนี้', topic: 'หัวข้อ ก', difficulty: 1 },
      {
        id: 'q4',
        type: 'numerical',
        prompt: 'สองเท่าของ 4',
        answer: 8,
        unit: 'mol',
        tolerance: 0.01,
        check: { fn: 'double', args: { x: 4 } },
        explanation: 'คำอธิบายยาวพอสมควรสำหรับข้อนี้',
        topic: 'หัวข้อ ข',
        difficulty: 1,
      },
      {
        id: 'q5',
        type: 'multi',
        prompt: 'เลือกทุกข้อที่ถูก',
        options: [{ text: 'ก', correct: true }, { text: 'ข', correct: true }, { text: 'ค', whyWrong: 'เพราะ ค' }],
        explanation: 'คำอธิบายยาวพอสมควรสำหรับข้อนี้',
        topic: 'หัวข้อ ก',
        difficulty: 2,
      },
      {
        id: 'q6',
        type: 'problem',
        prompt: 'โจทย์หลายขั้น',
        steps: [{ prompt: 'ขั้น 1', answer: 2, unit: 'mol', tolerance: 0.02, check: { fn: 'double', args: { x: 1 } } }],
        explanation: 'คำอธิบายยาวพอสมควรสำหรับข้อนี้',
        topic: 'หัวข้อ ข',
        difficulty: 3,
      },
      {
        id: 'q7',
        type: 'conceptual',
        prompt: 'อธิบาย',
        keywords: ['ก'],
        sampleAnswer: 'คำตอบตัวอย่าง',
        scored: false,
        explanation: 'คำอธิบายยาวพอสมควรสำหรับข้อนี้',
        topic: 'หัวข้อ ก',
        difficulty: 2,
      },
      { id: 'q8', type: 'truefalse', prompt: 'ข้อ 8', correct: false, explanation: 'คำอธิบายยาวพอสมควรสำหรับข้อนี้', topic: 'หัวข้อ ก', difficulty: 1 },
    ],
    applications: [
      { title: 'การใช้ 1', text: 'ข้อความ' },
      { title: 'การใช้ 2', text: 'ข้อความ' },
    ],
    importance: 'บทนี้สำคัญเพราะใช้ทดสอบระบบตรวจเนื้อหาทั้งหมดของเว็บให้ทำงานถูกต้อง',
    funFacts: ['เกร็ดสมมุติ'],
    furtherReading: [{ title: 'อ่านเพิ่ม', detail: 'รายละเอียด' }],
    sources: [
      { kind: 'web', title: 'หน้าเว็บ', publisher: 'ผู้เผยแพร่', url: 'https://example.org/', accessed: '2026-12-01' },
      { kind: 'book', title: 'หนังสือเรียน', publisher: 'สสวท.', chapterRef: 'บทที่ 1' },
    ],
    keywords: ['ทดสอบ'],
  };
}

export const FIXTURE_CTX = {
  simulatorIds: new Set(['sim-a']),
  figureIds: new Set<string>(['fig-a']),
  checks: { double: (a: Record<string, number | string>) => 2 * Number(a.x) },
};
