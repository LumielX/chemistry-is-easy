import { GHS } from '@/lib/chemistry-engine/data/ghs';
import type { GhsCode } from '@/lib/content/types';

/**
 * Simplified GHS pictograms drawn as SVG: a red-framed diamond with a black
 * symbol on white (the required GHS form). Always paired with a text name —
 * the drawing alone is not relied on to carry the meaning.
 */
const GLYPHS: Record<GhsCode, string> = {
  GHS01: 'M50 36l5 9 10-3-6 9 8 7-11 1 1 11-7-8-7 8 1-11-11-1 8-7-6-9 10 3z',
  GHS02: 'M50 30c8 9 13 17 13 26a13 13 0 0 1-26 0c0-6 3-10 6-14 1 5 3 8 6 9-2-8 0-15 1-21z',
  GHS03: 'M50 31c6 7 10 13 10 19a10 10 0 0 1-20 0c0-5 3-8 5-11 1 4 2 6 4 7-1-6 0-11 1-15zM38 66a12 6 0 1 0 24 0 12 6 0 1 0-24 0z',
  GHS04: 'M43 38h14v6h-14zM40 44h20a3 3 0 0 1 3 3v19a3 3 0 0 1-3 3H40a3 3 0 0 1-3-3V47a3 3 0 0 1 3-3z',
  GHS05: 'M34 40h12l-4 8h-4zM54 40h12l-4 8h-4zM30 62h18v4H30zM52 62h18v4H52zM40 52v6M60 52v6',
  GHS06: 'M50 32a12 11 0 0 1 12 11c0 5-3 8-6 9v4H44v-4c-3-1-6-4-6-9a12 11 0 0 1 12-11zM44 43a3 3 0 1 0 0.1 0zM56 43a3 3 0 1 0 0.1 0zM34 60l32 10M66 60L34 70',
  GHS07: 'M47 31h6l-1 26h-4zM50 62a4 4 0 1 0 0.1 0z',
  GHS08: 'M50 30a6 6 0 1 0 0.1 0zM40 44h20l-3 26H43zM44 54l6-4 6 4-6 4z',
  GHS09: 'M32 66h36M38 66c2-10 6-16 12-18M62 66c-2-8-5-13-10-15M44 40h12v6H44z',
};

export function GhsIcon({ code, size = 56 }: { code: GhsCode; size?: number }) {
  const g = GHS[code];
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={`สัญลักษณ์ GHS: ${g.nameTh} (${g.meaningTh})`} className="shrink-0">
      <title>{`${g.nameTh} — ${g.meaningTh}`}</title>
      <path d="M50 4 96 50 50 96 4 50z" fill="#ffffff" stroke="#d40000" strokeWidth="8" strokeLinejoin="round" />
      <path d={GLYPHS[code]} fill="#111111" stroke="#111111" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
