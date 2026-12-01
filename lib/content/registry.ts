import { allChapters } from './generated/index';
import type { Chapter, Formula, Grade } from './types';

export interface OutlineEntry {
  id: string;
  text: string;
  level: 2 | 3;
}

/** All lookups over a fixed chapter list. The site uses the default instance below. */
export function createRegistry(input: readonly Chapter[]) {
  const chapters = [...input].sort((x, y) => x.number - y.number);
  const ids = new Set<string>();
  const numbers = new Set<number>();
  for (const c of chapters) {
    if (ids.has(c.id) || numbers.has(c.number)) throw new Error(`duplicate chapter id or number: ${c.id} / ${c.number}`);
    ids.add(c.id);
    numbers.add(c.number);
  }

  const chapterHref = (c: Pick<Chapter, 'grade' | 'slug'>) => `/lessons/${c.grade}/${c.slug}`;
  const quizHref = (c: Pick<Chapter, 'grade' | 'slug'>) => `/quiz/${c.grade}-${c.slug}`;

  return {
    getAllChapters: (): Chapter[] => chapters,
    getChapterById: (id: string) => chapters.find((c) => c.id === id),
    getChapter: (grade: string, slug: string) => chapters.find((c) => c.grade === grade && c.slug === slug),
    getChaptersByGrade: (grade: Grade) => chapters.filter((c) => c.grade === grade),
    chapterHref,
    quizHref,
    getNeighbours(id: string): { prev?: Chapter; next?: Chapter } {
      const i = chapters.findIndex((c) => c.id === id);
      return { prev: i > 0 ? chapters[i - 1] : undefined, next: i >= 0 ? chapters[i + 1] : undefined };
    },
    getChapterOutline(c: Chapter): OutlineEntry[] {
      return c.learn.flatMap((b) => (b.kind === 'heading' ? [{ id: b.id, text: b.text, level: b.level ?? 2 }] : []));
    },
    getAllFormulas(): { chapter: Chapter; formula: Formula }[] {
      return chapters.flatMap((chapter) => chapter.formulas.map((formula) => ({ chapter, formula })));
    },
  };
}

export type Registry = ReturnType<typeof createRegistry>;

const site = createRegistry(allChapters);
export const {
  getAllChapters,
  getChapterById,
  getChapter,
  getChaptersByGrade,
  chapterHref,
  quizHref,
  getNeighbours,
  getChapterOutline,
  getAllFormulas,
} = site;
