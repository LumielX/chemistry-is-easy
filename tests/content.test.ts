import { describe, expect, it } from 'vitest';
import { SITE_CONTEXT, validateAll } from '@/lib/content/assert';
import { getAllChapters } from '@/lib/content/registry';
import { CHAPTER_IDS } from '@/lib/content/generated/chapter-ids';

/** Every real chapter on the site must pass the same validation the build runs. */
describe('site content', () => {
  const chapters = getAllChapters();

  it('validates every chapter with no errors', () => {
    expect(validateAll(chapters, SITE_CONTEXT)).toEqual([]);
  });

  it('uses the id derived from each file name', () => {
    expect(chapters.map((c) => c.id).sort()).toEqual([...CHAPTER_IDS].sort());
  });

  it('numbers chapters uniquely', () => {
    const n = chapters.map((c) => c.number);
    expect(new Set(n).size).toBe(n.length);
  });

  it('uses at least 5 of the 6 question types across the site', () => {
    expect(new Set(chapters.flatMap((c) => c.quiz.map((q) => q.type))).size).toBeGreaterThanOrEqual(5);
  });
});
