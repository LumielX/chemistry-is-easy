import { SIMULATORS } from '@/lib/simulators/registry';
import { FIGURE_IDS } from './figures';
import { getAllChapters } from './registry';
import type { Chapter } from './types';
import { validateChapter, type ValidationContext } from './validate';

export function validateAll(chapters: readonly Chapter[], ctx: ValidationContext): string[] {
  return chapters.flatMap((c) => validateChapter(c, ctx));
}

export const SITE_CONTEXT: ValidationContext = {
  simulatorIds: new Set(SIMULATORS.map((s) => s.id)),
  figureIds: new Set<string>(FIGURE_IDS),
};

let checked = false;

/**
 * Called from generateStaticParams of the content routes: the build fails with
 * every problem listed if any chapter is invalid (PLAN §3.3).
 */
export function assertContentValid(): void {
  if (checked) return;
  const errors = validateAll(getAllChapters(), SITE_CONTEXT);
  if (errors.length) throw new Error(`Content validation failed:\n  ${errors.join('\n  ')}`);
  checked = true;
}
