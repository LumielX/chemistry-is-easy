/**
 * Single source of truth for every colour on the site (PLAN §5).
 *
 * `scripts/gen-theme-css.ts` turns this file into `styles/theme.generated.css`,
 * and `tests/theme.test.ts` checks every pair in CONTRAST_PAIRS against WCAG AA
 * in both themes — so a colour change that breaks contrast fails the build.
 *
 * Story behind the palette: the brand colour is phenolphthalein pink (the end
 * point of an acid–base titration); strand colours come from metal flame tests.
 */
import { mixOklab } from './contrast';

export type ThemeName = 'light' | 'dark';
export type Strand = 'practice' | 'structure' | 'quantities' | 'reactions' | 'ionic' | 'organic';
export const STRAND_IDS: readonly Strand[] = ['practice', 'structure', 'quantities', 'reactions', 'ionic', 'organic'];

export interface ThemeTokens {
  bg: string;
  surface: string;
  surface2: string;
  text: string;
  muted: string;
  faint: string;
  border: string;
  borderStrong: string;
  onAccent: string;
  primary: string;
  secondary: string;
  ok: string;
  bad: string;
  warn: string;
  strands: Record<Strand, string>;
}

export const TOKENS: Record<ThemeName, ThemeTokens> = {
  light: {
    bg: '#faf7f2',
    surface: '#ffffff',
    surface2: '#f4efe7',
    text: '#1f1a1d',
    muted: '#5d5459',
    faint: '#7a7076',
    border: '#e6dfd6',
    borderStrong: '#8f858a',
    onAccent: '#ffffff',
    primary: '#c12c83',
    secondary: '#117878',
    ok: '#017b37',
    bad: '#c92f33',
    warn: '#9c5c00',
    strands: {
      practice: '#926209',
      structure: '#8152c3',
      quantities: '#186bc5',
      reactions: '#197c28',
      ionic: '#c12c83',
      organic: '#b64a02',
    },
  },
  dark: {
    bg: '#121014',
    surface: '#1b181d',
    surface2: '#252027',
    text: '#f3eef1',
    muted: '#aca2a9',
    faint: '#8d838a',
    border: '#332c34',
    borderStrong: '#7d727a',
    onAccent: '#140f13',
    primary: '#e652a3',
    secondary: '#0c9b9b',
    ok: '#2c9d51',
    bad: '#ee5552',
    warn: '#c77912',
    strands: {
      practice: '#bb7e00',
      structure: '#a274e8',
      quantities: '#3e8be9',
      reactions: '#409d48',
      ionic: '#e652a3',
      organic: '#dc692e',
    },
  },
};

/** Share of the accent in its soft tint: `color-mix(in oklab, accent N%, surface)`. */
export const SOFT_MIX: Record<ThemeName, number> = { light: 0.12, dark: 0.16 };

/**
 * Share of the accent in its "ink": the colour used for accent-coloured TEXT on a
 * soft tint. Plain accent text on its own soft tint lands just under 4.5:1
 * (PLAN §5.3), so text there is pulled toward the body text colour instead.
 * CSS: `color-mix(in oklab, accent N%, var(--text))`.
 */
export const INK_MIX: Record<ThemeName, number> = { light: 0.8, dark: 0.8 };

/**
 * A token path is a key of ThemeTokens, `strands.<id>`, `soft:<path>` for the
 * soft tint of that colour over `surface`, or `ink:<path>` for its text-on-soft colour.
 */
export type TokenPath = string;

export function resolveToken(theme: ThemeName, path: TokenPath): string {
  const t = TOKENS[theme];
  if (path.startsWith('ink:')) return mixOklab(resolveToken(theme, path.slice(4)), t.text, INK_MIX[theme]);
  if (path.startsWith('soft:')) return mixOklab(resolveToken(theme, path.slice(5)), t.surface, SOFT_MIX[theme]);
  if (path.startsWith('strands.')) {
    const v = t.strands[path.slice(8) as Strand];
    if (!v) throw new Error(`Unknown strand token: ${path}`);
    return v;
  }
  const v = t[path as keyof Omit<ThemeTokens, 'strands'>];
  if (typeof v !== 'string') throw new Error(`Unknown token: ${path}`);
  return v;
}

const SURFACES = ['bg', 'surface', 'surface2'] as const;
const ACCENTS: TokenPath[] = ['primary', 'secondary', 'ok', 'bad', 'warn', ...STRAND_IDS.map((s) => `strands.${s}`)];

/** Every foreground/background pairing the UI actually uses, with its WCAG floor. */
export const CONTRAST_PAIRS: { fg: TokenPath; bg: TokenPath; min: 4.5 | 3 }[] = [
  ...(['text', 'muted'] as const).flatMap((fg) => SURFACES.map((bg) => ({ fg, bg, min: 4.5 as const }))),
  ...(['faint', 'borderStrong'] as const).flatMap((fg) => SURFACES.map((bg) => ({ fg, bg, min: 3 as const }))),
  ...ACCENTS.flatMap((fg) => [
    ...SURFACES.map((bg) => ({ fg, bg, min: 4.5 as const })),
    { fg: 'onAccent', bg: fg, min: 4.5 as const },
    { fg, bg: `soft:${fg}`, min: 3 as const },
    { fg: `ink:${fg}`, bg: `soft:${fg}`, min: 4.5 as const },
    { fg: `ink:${fg}`, bg: 'surface', min: 4.5 as const },
    { fg: 'text', bg: `soft:${fg}`, min: 4.5 as const },
  ]),
];
