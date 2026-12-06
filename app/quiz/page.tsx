import type { Metadata } from 'next';
import { PageBackdrop } from '@/components/layout/PageBackdrop';
import Link from 'next/link';
import { BestScore } from '@/components/quiz/BestScore';
import { getAllChapters, quizHref } from '@/lib/content/registry';
import { GRADE_MAP } from '@/lib/content/taxonomy';

export const metadata: Metadata = {
  title: 'แบบทดสอบ',
  description: 'แบบทดสอบเคมีรายบท ตรวจคำตอบทันที พร้อมคำอธิบายและลิงก์กลับไปหัวข้อที่ควรทบทวน',
};

export default function QuizIndex() {
  const chapters = getAllChapters();
  return (
    <div className="cie-container relative isolate py-10">
      <PageBackdrop />
      <h1 className="text-[2rem]">แบบทดสอบ</h1>
      <p className="mt-2 max-w-[65ch] text-muted">
        แบบทดสอบรายบทมีหลายรูปแบบ ทั้งเลือกตอบ ถูกหรือผิด คำนวณ เลือกหลายข้อ และหลายขั้นตอน ระบบตรวจให้ทันที ส่วนข้ออธิบายให้เทียบกับคำตอบตัวอย่าง และไม่นับคะแนน
      </p>
      {chapters.length ? (
        <ul className="mt-8 grid gap-3">
          {chapters.map((c) => (
            <li key={c.id} data-accent={c.strand} className="flex flex-wrap items-center gap-3 rounded-md border border-line bg-surface p-4">
              <div className="min-w-0 flex-1">
                <Link href={quizHref(c)} className="font-semibold hover:text-accent-ink">
                  บทที่ {c.number} {c.title}
                </Link>
                <p className="text-[0.88rem] text-muted">
                  {GRADE_MAP[c.grade].short} · {c.quiz.length} ข้อ
                </p>
              </div>
              <BestScore chapterId={c.id} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-8 rounded-md border border-dashed border-line-strong bg-surface-2 px-4 py-4 text-muted">ยังไม่มีแบบทดสอบ จะเพิ่มขึ้นพร้อมเนื้อหาแต่ละบท</p>
      )}
    </div>
  );
}
