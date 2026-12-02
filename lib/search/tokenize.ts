/**
 * Thai has no spaces between words, so plain `split(' ')` finds nothing useful.
 * `Intl.Segmenter('th')` uses the platform's ICU dictionary (Node and all
 * evergreen browsers). Search also falls back to substring matching
 * (lib/search/index.ts) for words the segmenter splits differently.
 */

const segmenter = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter('th', { granularity: 'word' }) : null;

/** NFC, lower case, no zero-width characters, single spaces. */
export function normalizeText(s: string): string {
  return s
    .normalize('NFC')
    .replace(/[​-‍﻿]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenizeThai(text: string): string[] {
  const t = normalizeText(text);
  if (!t) return [];
  if (!segmenter) return t.split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);
  const out: string[] = [];
  for (const s of segmenter.segment(t)) if (s.isWordLike) out.push(s.segment);
  return out;
}
