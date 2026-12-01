import { describe, expect, it } from 'vitest';
import { contrastRatio } from '@/lib/theme/contrast';

describe('contrastRatio', () => {
  it('is 21:1 for white on black', () => {
    expect(contrastRatio('#ffffff', '#000000')).toBeCloseTo(21, 2);
  });

  it('matches the value computed for the primary colour in PLAN §5.1', () => {
    expect(contrastRatio('#c12c83', '#ffffff')).toBeCloseTo(5.31, 2);
  });

  it('is symmetric', () => {
    expect(contrastRatio('#117878', '#faf7f2')).toBeCloseTo(contrastRatio('#faf7f2', '#117878'), 10);
  });
});

import { mixOklab } from '@/lib/theme/contrast';
import { CONTRAST_PAIRS, SOFT_MIX, TOKENS, resolveToken, type ThemeName } from '@/lib/theme/tokens';

describe('mixOklab', () => {
  it('returns the endpoints at 0 and 1', () => {
    expect(mixOklab('#c12c83', '#ffffff', 1)).toBe('#c12c83');
    expect(mixOklab('#c12c83', '#ffffff', 0)).toBe('#ffffff');
  });
});

describe('theme tokens', () => {
  const themes: ThemeName[] = ['light', 'dark'];

  it('every declared pair passes AA in both themes', () => {
    const failures: string[] = [];
    for (const theme of themes) {
      for (const pair of CONTRAST_PAIRS) {
        const fg = resolveToken(theme, pair.fg);
        const bg = resolveToken(theme, pair.bg);
        const ratio = contrastRatio(fg, bg);
        if (ratio < pair.min) failures.push(`${theme}: ${pair.fg} on ${pair.bg} = ${ratio.toFixed(2)} < ${pair.min}`);
      }
    }
    expect(failures).toEqual([]);
  });

  it('checks every strand, status and brand colour as text, fill and on its soft tint', () => {
    const fgs = new Set(CONTRAST_PAIRS.map((p) => p.fg));
    for (const s of Object.keys(TOKENS.light.strands)) {
      expect(fgs).toContain(`strands.${s}`);
      expect(CONTRAST_PAIRS.some((p) => p.fg === `strands.${s}` && p.bg === `soft:strands.${s}` && p.min === 3)).toBe(true);
      expect(CONTRAST_PAIRS.some((p) => p.fg === `ink:strands.${s}` && p.bg === `soft:strands.${s}` && p.min === 4.5)).toBe(true);
    }
    for (const k of ['primary', 'secondary', 'ok', 'bad', 'warn', 'text', 'muted']) expect(fgs).toContain(k);
    expect(CONTRAST_PAIRS.some((p) => p.fg === 'onAccent' && p.bg === 'primary')).toBe(true);
  });

  it('derives soft tints with the documented mix', () => {
    expect(SOFT_MIX).toEqual({ light: 0.12, dark: 0.16 });
    expect(resolveToken('light', 'soft:primary')).toBe(mixOklab(TOKENS.light.primary, TOKENS.light.surface, 0.12));
  });
});

import { readFileSync } from 'node:fs';
import { buildThemeCss } from '@/lib/theme/css';

describe('generated theme CSS', () => {
  const css = buildThemeCss();

  it('generated css matches tokens', () => {
    expect(readFileSync('styles/theme.generated.css', 'utf8')).toBe(css);
  });

  it('declares light values on :root and dark values under data-theme=dark', () => {
    expect(css).toMatch(/:root \{[^}]*--primary: #c12c83;/);
    expect(css).toMatch(/:root\[data-theme='dark'\] \{[^}]*--primary: #e652a3;/);
  });

  it('lets any subtree switch accent by strand', () => {
    expect(css).toContain("[data-accent='organic'] { --accent: var(--strand-organic); }");
    expect(css).toContain('--accent-soft: color-mix(in oklab, var(--accent) 12%, var(--surface));');
    expect(css).toContain('--accent-ink: color-mix(in oklab, var(--accent) 80%, var(--text));');
  });
});
