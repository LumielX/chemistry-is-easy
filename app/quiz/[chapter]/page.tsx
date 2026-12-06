import type { Metadata } from 'next';
import { PageBackdrop } from '@/components/layout/PageBackdrop';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { QuizRunner } from '@/components/quiz/QuizRunner';
import { assertContentValid } from '@/lib/content/assert';
import { chapterHref, getAllChapters, getChapterOutline } from '@/lib/content/registry';
import { prepareQuiz } from '@/lib/content/rich-text';
import type { ChemEquation } from '@/lib/chemistry-engine/equation/types';

export const dynamicParams = false;

const key = (c: { grade: string; slug: string }) => `${c.grade}-${c.slug}`;

export function generateStaticParams() {
  assertContentValid();
  return getAllChapters().map((c) => ({ chapter: key(c) }));
}

const find = (k: string) => getAllChapters().find((c) => key(c) === k);

export async function generateMetadata({ params }: { params: Promise<{ chapter: string }> }): Promise<Metadata> {
  const c = find((await params).chapter);
  return c ? { title: `แบบทดสอบ บทที่ ${c.number} ${c.title}` } : {};
}

export default async function ChapterQuiz({ params }: { params: Promise<{ chapter: string }> }) {
  const c = find((await params).chapter);
  if (!c) notFound();
  const equations = new Map<string, ChemEquation>();
  for (const b of c.learn) if (b.kind === 'equation') equations.set(b.id, b.equation);
  // Review links point at the lesson page, since this page has no lesson sections.
  const lesson = chapterHref(c);
  const headings = Object.fromEntries(getChapterOutline(c).map((h) => [h.id, h.text]));
  const questions = prepareQuiz(c.quiz, { equations }).map((q) => (q.anchor ? { ...q, anchor: `${lesson}#${q.anchor}` } : q));

  return (
    <div className="cie-container relative isolate max-w-3xl py-10" data-accent={c.strand}>
      <PageBackdrop />
      <nav aria-label="เส้นทาง" className="text-[0.9rem] text-muted">
        <Link href="/quiz" className="hover:text-text">แบบทดสอบ</Link> /{' '}
        <Link href={lesson} className="hover:text-text">บทที่ {c.number}</Link>
      </nav>
      <h1 className="mt-2 text-[1.8rem]">แบบทดสอบ บทที่ {c.number} {c.title}</h1>
      <p className="mt-1 text-muted">{c.quiz.length} ข้อ · ตรวจคำตอบทันทีหลังส่ง</p>
      <div className="mt-6">
        <QuizRunner chapterId={c.id} questions={questions} headings={Object.fromEntries(Object.entries(headings).map(([id, t]) => [`${lesson}#${id}`, t]))} />
      </div>
    </div>
  );
}
