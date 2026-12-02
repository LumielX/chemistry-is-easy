import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChapterCard } from '@/components/learning/ChapterCard';
import { getChaptersByGrade } from '@/lib/content/registry';
import { GRADES, GRADE_MAP } from '@/lib/content/taxonomy';
import type { Grade } from '@/lib/content/types';

export const dynamicParams = false;

export function generateStaticParams() {
  return GRADES.map((g) => ({ grade: g.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ grade: string }> }): Promise<Metadata> {
  const g = GRADE_MAP[(await params).grade as Grade];
  return g ? { title: `บทเรียน ${g.short}`, description: g.description } : {};
}

export default async function GradePage({ params }: { params: Promise<{ grade: string }> }) {
  const g = GRADE_MAP[(await params).grade as Grade];
  if (!g) notFound();
  const chapters = getChaptersByGrade(g.id);
  return (
    <div className="cie-container py-10">
      <nav aria-label="เส้นทาง" className="text-[0.9rem] text-muted">
        <Link href="/lessons" className="hover:text-text">บทเรียน</Link> / {g.short}
      </nav>
      <h1 className="mt-2 text-[2rem]">{g.label}</h1>
      <p className="mt-2 max-w-[65ch] text-muted">
        {g.description} · {g.books}
      </p>
      {chapters.length ? (
        <ul className="mt-8 grid gap-3 md:grid-cols-2">
          {chapters.map((c) => (
            <li key={c.id}>
              <ChapterCard chapter={c} headingLevel={2} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-8 rounded-md border border-dashed border-line-strong bg-surface-2 px-4 py-4 text-muted">
          บทของ {g.short} กำลังเขียน จะเปิดให้เรียนเมื่อผ่านการตรวจความถูกต้องแล้ว
        </p>
      )}
    </div>
  );
}
