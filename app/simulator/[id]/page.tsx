import type { Metadata } from 'next';
import { PageBackdrop } from '@/components/layout/PageBackdrop';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SimulatorEmbed } from '@/components/simulators/SimulatorEmbed';
import { chapterHref, getChapterById } from '@/lib/content/registry';
import { getAllSimulators, getSimulator } from '@/lib/simulators/registry';

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllSimulators().map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const sim = getSimulator((await params).id);
  return sim ? { title: sim.title, description: sim.subtitle } : {};
}

export default async function SimulatorPage({ params }: { params: Promise<{ id: string }> }) {
  const sim = getSimulator((await params).id);
  if (!sim) notFound();
  const chapter = getChapterById(sim.chapterId);

  return (
    <div className="cie-container relative isolate py-8" data-accent={sim.strand}>
      <PageBackdrop />
      <nav aria-label="เส้นทาง" className="text-[0.9rem] text-muted">
        <Link href="/simulator" className="hover:text-text">เครื่องจำลอง</Link>
        {chapter ? (
          <>
            {' / '}
            <Link href={chapterHref(chapter)} className="hover:text-text">บทที่ {chapter.number} {chapter.title}</Link>
          </>
        ) : null}
      </nav>
      <h1 className="mt-2 text-[1.8rem]">{sim.title}</h1>
      <p className="mt-1 max-w-[65ch] text-muted">{sim.subtitle}</p>
      <div className="mt-6">
        <SimulatorEmbed id={sim.id} headingLevel={2} />
      </div>
      <section className="mt-8 max-w-[70ch]" aria-labelledby="try">
        <h2 id="try" className="text-[1.2rem]">ลองทำดู</h2>
        <ul className="mt-2 grid list-disc gap-1.5 pl-5">
          {sim.tryThis.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
