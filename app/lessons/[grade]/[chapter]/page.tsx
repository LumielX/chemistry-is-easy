import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BlockRenderer } from '@/components/learning/BlockRenderer';
import { FormulaCard } from '@/components/learning/FormulaCard';
import { PracticeList } from '@/components/learning/PracticeList';
import { ReviewSection } from '@/components/learning/ReviewSection';
import { ChapterProgress } from '@/components/learning/ChapterProgress';
import { StageDone, StageNav } from '@/components/learning/StageNav';
import { STAGE_ICON } from '@/components/learning/stage-icons';
import { QuizRunner } from '@/components/quiz/QuizRunner';
import { SimulatorEmbed } from '@/components/simulators/SimulatorEmbed';
import { Badge } from '@/components/ui/Badge';
import { ChemTile } from '@/components/ui/ChemTile';
import { Icon, type IconName } from '@/components/ui/Icon';
import { assertContentValid } from '@/lib/content/assert';
import { chapterHref, getAllChapters, getChapter, getChapterById, getChapterOutline, getNeighbours } from '@/lib/content/registry';
import { preparePractice, prepareQuiz, type RichContext } from '@/lib/content/rich-text';
import { DIFFICULTY_LABEL, GRADE_MAP, STRAND_MAP } from '@/lib/content/taxonomy';
import type { Chapter } from '@/lib/content/types';
import type { ChemEquation } from '@/lib/chemistry-engine/equation/types';

export const dynamicParams = false;

export function generateStaticParams() {
  assertContentValid();
  return getAllChapters().map((c) => ({ grade: c.grade, chapter: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ grade: string; chapter: string }> }): Promise<Metadata> {
  const { grade, chapter } = await params;
  const c = getChapter(grade, chapter);
  return c ? { title: `บทที่ ${c.number} ${c.title}`, description: c.tagline } : {};
}

function richContext(c: Chapter): RichContext {
  const equations = new Map<string, ChemEquation>();
  for (const b of c.learn) if (b.kind === 'equation') equations.set(b.id, b.equation);
  return { equations };
}

function Stage({ id, icon, title, intro, children }: { id: string; icon: IconName; title: string; intro?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-[calc(var(--header-h)+64px)] border-t border-line py-12 first:border-t-0">
      <h2 id={`${id}-title`} className="flex items-center gap-3 text-[1.6rem]">
        <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-accent-soft text-accent-ink">
          <Icon name={icon} size={22} />
        </span>
        {title}
      </h2>
      {intro ? <p className="mt-1 max-w-[65ch] text-muted">{intro}</p> : null}
      <div className="mt-6">{children}</div>
    </section>
  );
}

export default async function ChapterPage({ params }: { params: Promise<{ grade: string; chapter: string }> }) {
  const { grade, chapter: slug } = await params;
  const c = getChapter(grade, slug);
  if (!c) notFound();

  const ctx = richContext(c);
  const strand = STRAND_MAP[c.strand];
  const outline = getChapterOutline(c);
  const headings = Object.fromEntries(outline.map((h) => [h.id, h.text]));
  const before = (c.prerequisites ?? []).map((id) => getChapterById(id)).filter((x): x is Chapter => Boolean(x));
  const { prev, next } = getNeighbours(c.id);

  return (
    <article data-accent={c.strand}>
      <header
        className="relative isolate overflow-hidden border-b border-line"
        style={{ background: 'linear-gradient(180deg, color-mix(in oklab, var(--accent) 9%, var(--surface)), var(--surface) 70%)', ['--lattice-at' as string]: '92% 0%' }}
      >
        <div aria-hidden="true" className="cie-lattice" />
        <div className="cie-container relative grid gap-6 py-10 md:grid-cols-[auto_1fr] md:items-start">
          <ChemTile number={c.number} symbol={strand.tile} label={strand.tileLabel} strand={c.strand} size="lg" />
          <div>
            <nav aria-label="เส้นทาง" className="text-[0.9rem] text-muted">
              <Link href="/lessons" className="hover:text-text">บทเรียน</Link> /{' '}
              <Link href={`/lessons/${c.grade}`} className="inline-block min-w-6 text-center hover:text-text">{GRADE_MAP[c.grade].short}</Link>
            </nav>
            <h1 className="mt-1 text-[clamp(1.7rem,4vw,2.4rem)]">
              บทที่ {c.number} {c.title}
            </h1>
            <p lang="en" className="mt-0.5 text-[0.85rem] font-medium uppercase tracking-[0.12em] text-accent-ink">
              {c.titleEn}
            </p>
            <p className="mt-2 max-w-[65ch] text-[1.05rem] text-muted">{c.tagline}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge tone="accent">{strand.label}</Badge>
              <Badge>{DIFFICULTY_LABEL[c.difficulty]}</Badge>
              <Badge>ประมาณ {c.estimatedMinutes} นาที</Badge>
            </div>
            <ChapterProgress chapterId={c.id} />
            <section aria-labelledby="objectives" className="mt-5 max-w-[70ch]">
              <h2 id="objectives" className="text-[1rem]">จุดประสงค์การเรียนรู้</h2>
              <ul className="mt-1.5 grid gap-1">
                {c.objectives.map((o) => (
                  <li key={o} className="flex gap-2">
                    <Icon name="check" size={18} className="mt-1 shrink-0 text-accent-ink" />
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </header>

      <StageNav chapterId={c.id} />

      <div className="cie-container">
        <Stage id="learn" icon={STAGE_ICON.learn} title="เรียน">
          <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_15rem] xl:gap-10">
            <div className="min-w-0">
              <BlockRenderer blocks={c.learn} ctx={ctx} />
              <StageDone chapterId={c.id} stage="learn" />
            </div>
            <aside aria-label="สารบัญบทนี้" className="hidden xl:block">
              <div className="sticky top-[calc(var(--header-h)+76px)] grid gap-5">
                <nav aria-labelledby="toc-title">
                  <h3 id="toc-title" className="text-[0.9rem] text-muted">หัวข้อในบทนี้</h3>
                  <ol className="mt-2 grid gap-0.5 border-l border-line">
                    {outline.filter((h) => h.level === 2).map((h) => (
                      <li key={h.id}>
                        <a href={`#${h.id}`} className="-ml-px block border-l-2 border-transparent py-1 pl-3 text-[0.88rem] leading-snug text-muted hover:border-accent hover:text-text">
                          {h.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
                {before.length ? (
                  <section aria-labelledby="before-title" className="rounded-md border border-line bg-surface p-3.5">
                    <h3 id="before-title" className="text-[0.9rem] text-muted">ควรอ่านก่อน</h3>
                    <ul className="mt-1.5 grid gap-1">
                      {before.map((b) => (
                        <li key={b.id}>
                          <Link href={chapterHref(b)} className="text-[0.88rem] leading-snug hover:text-accent-ink">
                            บทที่ {b.number} {b.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                ) : null}
              </div>
            </aside>
          </div>
        </Stage>

        <Stage id="explore" icon={STAGE_ICON.explore} title="สำรวจสูตร" intro="ทุกสูตรบอกความหมายและหน่วยของตัวแปรครบ">
          <div className="grid gap-4 lg:grid-cols-2">
            {c.formulas.map((f) => (
              <FormulaCard key={f.id} formula={f} anchorId={`formula-${f.id}`} />
            ))}
          </div>
          <StageDone chapterId={c.id} stage="explore" />
        </Stage>

        <Stage id="experiment" icon={STAGE_ICON.experiment} title="ทดลอง" intro="ปรับค่าแล้วดูผลทันที ทุกตัวเลขคำนวณจริง">
          <div className="grid gap-8">
            {c.simulators.map((id) => (
              <SimulatorEmbed key={id} id={id} />
            ))}
          </div>
          <StageDone chapterId={c.id} stage="experiment" />
        </Stage>

        <Stage id="practice" icon={STAGE_ICON.practice} title="ฝึก" intro="ลองทำเองก่อน แล้วค่อยเปิดคำใบ้หรือเฉลยทีละขั้น">
          <PracticeList problems={preparePractice(c.practice, ctx)} />
          <StageDone chapterId={c.id} stage="practice" />
        </Stage>

        <Stage id="quiz" icon={STAGE_ICON.quiz} title="ทดสอบ" intro="ตรวจคำตอบอัตโนมัติ ส่วนข้ออธิบายให้เทียบกับคำตอบตัวอย่างและไม่นับคะแนน">
          <QuizRunner chapterId={c.id} questions={prepareQuiz(c.quiz, ctx)} headings={headings} />
        </Stage>

        <Stage id="review" icon={STAGE_ICON.review} title="ทบทวน">
          <ReviewSection chapter={c} ctx={ctx} />
          <StageDone chapterId={c.id} stage="review" />
        </Stage>

        <nav aria-label="บทก่อนหน้าและบทถัดไป" className="grid gap-3 border-t border-line py-10 sm:grid-cols-2">
          {prev ? (
            <Link href={chapterHref(prev)} className="cie-lift rounded-md border border-line bg-surface p-4">
              <span className="text-[0.85rem] text-muted">บทก่อนหน้า</span>
              <span className="block font-semibold">บทที่ {prev.number} {prev.title}</span>
            </Link>
          ) : <span />}
          {next ? (
            <Link href={chapterHref(next)} className="cie-lift rounded-md border border-line bg-surface p-4 text-right">
              <span className="text-[0.85rem] text-muted">บทถัดไป</span>
              <span className="block font-semibold">บทที่ {next.number} {next.title}</span>
            </Link>
          ) : null}
        </nav>
      </div>
    </article>
  );
}
