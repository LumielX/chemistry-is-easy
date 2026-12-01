import { describe, expect, it } from 'vitest';
import { createRegistry } from '@/lib/content/registry';
import { GRADES, STRANDS, STRAND_MAP } from '@/lib/content/taxonomy';
import { STRAND_IDS } from '@/lib/theme/tokens';
import { validChapter } from './fixtures/chapters';

const a = validChapter();
const b = { ...validChapter(), id: 'm5-98', grade: 'm5' as const, number: 98, slug: 'second' };
const reg = createRegistry([b, a]);

describe('content registry', () => {
  it('sorts chapters by number', () => {
    expect(reg.getAllChapters().map((c) => c.id)).toEqual(['m5-98', 'm4-99']);
  });

  it('finds chapters by id and by grade/slug', () => {
    expect(reg.getChapterById('m4-99')?.slug).toBe('fixture');
    expect(reg.getChapter('m5', 'second')?.id).toBe('m5-98');
    expect(reg.getChapter('m4', 'second')).toBeUndefined();
    expect(reg.getChaptersByGrade('m4').map((c) => c.id)).toEqual(['m4-99']);
  });

  it('builds hrefs', () => {
    expect(reg.chapterHref(a)).toBe('/lessons/m4/fixture');
    expect(reg.quizHref(a)).toBe('/quiz/m4-fixture');
  });

  it('gives neighbours in course order', () => {
    expect(reg.getNeighbours('m5-98')).toEqual({ prev: undefined, next: a });
    expect(reg.getNeighbours('m4-99')).toEqual({ prev: b, next: undefined });
  });

  it('extracts the heading outline', () => {
    expect(reg.getChapterOutline(a)).toEqual([
      { id: 'intro', text: 'บทนำ', level: 2 },
      { id: 'titration', text: 'การไทเทรตสารสมมุติ', level: 2 },
    ]);
  });

  it('lists every formula with its chapter', () => {
    expect(reg.getAllFormulas()).toHaveLength(2);
  });

  it('rejects duplicate chapter ids or numbers', () => {
    expect(() => createRegistry([a, a])).toThrow(/duplicate/);
  });
});

describe('taxonomy', () => {
  it('has the three grades', () => expect(GRADES.map((g) => g.id)).toEqual(['m4', 'm5', 'm6']));
  it('describes every strand with a two-letter tile code', () => {
    expect(STRANDS.map((s) => s.id)).toEqual([...STRAND_IDS]);
    for (const s of STRANDS) expect(s.tile).toMatch(/^[A-Z][a-z]$/);
    expect(STRAND_MAP.ionic.label).toBe('กรด-เบสและเคมีไฟฟ้า');
  });
});
