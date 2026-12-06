import { CardLink } from '@/components/ui/Card';
import { ChemTile } from '@/components/ui/ChemTile';
import { chapterHref } from '@/lib/content/registry';
import { STRAND_MAP } from '@/lib/content/taxonomy';
import type { Chapter } from '@/lib/content/types';

/** `headingLevel` follows the page: 2 when the cards sit right under the h1, 3 under a section h2. */
export function ChapterCard({ chapter, headingLevel = 3 }: { chapter: Chapter; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  const strand = STRAND_MAP[chapter.strand];
  return (
    <CardLink href={chapterHref(chapter)} className="flex h-full gap-4">
      <ChemTile number={chapter.number} symbol={strand.tile} label={strand.tileLabel} strand={chapter.strand} />
      <div className="min-w-0">
        <Heading className="text-[1.05rem]">
          บทที่ {chapter.number} · {chapter.title}
        </Heading>
        <p className="mt-1 text-[0.92rem] text-muted">{chapter.tagline}</p>
        <p className="mt-2 text-[0.82rem] text-muted">
          {strand.label} · ประมาณ {chapter.estimatedMinutes} นาที
        </p>
      </div>
    </CardLink>
  );
}
