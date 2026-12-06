import type { Metadata } from 'next';
import { PageBackdrop } from '@/components/layout/PageBackdrop';
import Link from 'next/link';
import { ChapterCard } from '@/components/learning/ChapterCard';
import { getChaptersByGrade } from '@/lib/content/registry';
import { GRADES } from '@/lib/content/taxonomy';

export const metadata: Metadata = {
  title: 'บทเรียน',
  description: 'บทเรียนเคมี ม.4–ม.6 ทั้ง 14 บทตามขอบเขตหลักสูตร สสวท. แยกตามชั้น',
};

export default function LessonsIndex() {
  return (
    <div className="cie-container relative isolate py-10">
      <PageBackdrop />
      <h1 className="text-[2rem]">บทเรียน</h1>
      <p className="mt-2 max-w-[65ch] text-muted">
        14 บทตามขอบเขตหนังสือเรียนรายวิชาเพิ่มเติมเคมี เล่ม 1–6 ของ สสวท. (หลักสูตรฉบับปรับปรุง พ.ศ. 2560) เนื้อหาเขียนขึ้นใหม่ทั้งหมด
        ทุกบทเดินจากเรียน สำรวจ ทดลอง ฝึก ทดสอบ แล้วทบทวน
      </p>
      <div className="mt-8 grid gap-12">
        {GRADES.map((g) => {
          const chapters = getChaptersByGrade(g.id);
          return (
            <section key={g.id} aria-labelledby={`grade-${g.id}`}>
              <h2 id={`grade-${g.id}`} className="text-[1.4rem]">
                <Link href={`/lessons/${g.id}`} className="hover:text-accent-ink">
                  {g.label}
                </Link>
                <span className="ml-2 text-[0.9rem] font-medium text-muted">{g.books}</span>
              </h2>
              <p className="mt-1 max-w-[65ch] text-muted">{g.description}</p>
              {chapters.length ? (
                <ul className="mt-4 grid gap-3 md:grid-cols-2">
                  {chapters.map((c) => (
                    <li key={c.id}>
                      <ChapterCard chapter={c} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 rounded-md border border-dashed border-line-strong bg-surface-2 px-4 py-4 text-muted">
                  บทของ {g.short} กำลังเขียน จะเปิดให้เรียนเมื่อผ่านการตรวจความถูกต้องแล้ว
                </p>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
