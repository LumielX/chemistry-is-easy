import { CardLink } from '@/components/ui/Card';
import { ChemTile } from '@/components/ui/ChemTile';
import { chapterHref } from '@/lib/content/registry';
import { STRAND_MAP } from '@/lib/content/taxonomy';
import type { Chapter } from '@/lib/content/types';

export function ChapterCard({ chapter }: { chapter: Chapter }) {
  const strand = STRAND_MAP[chapter.strand];
  return (
    <CardLink href={chapterHref(chapter)} className="flex h-full gap-4">
      <ChemTile number={chapter.number} symbol={strand.tile} label={strand.label} strand={chapter.strand} />
      <div className="min-w-0">
        <h3 className="text-[1.05rem]">
          บทที่ {chapter.number} · {chapter.title}
        </h3>
        <p className="mt-1 text-[0.92rem] text-muted">{chapter.tagline}</p>
        <p className="mt-2 text-[0.82rem] text-muted">
          {strand.label} · ประมาณ {chapter.estimatedMinutes} นาที
        </p>
      </div>
    </CardLink>
  );
}
