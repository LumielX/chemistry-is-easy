/**
 * Scripted WCAG checks on rendered pages, both themes (PLAN §10; used to close
 * every chapter in M2). It is the automated part of an audit only; keyboard and
 * screen-reader passes are still done by hand.
 *
 *   npm run build && npm run start -- -p 3100        (in another terminal)
 *   npm run check:a11y -- http://localhost:3100       (every page in the sitemap)
 *   npm run check:a11y -- http://localhost:3100 /lessons/m4/lab-safety /simulator/measurement-lab
 *
 * Uses the installed Chrome (PW_CHANNEL=msedge for Edge); never downloads a browser (DECISIONS D-009).
 * Exit code 1 when anything fails.
 */
import { chromium } from '@playwright/test';

const [base = 'http://localhost:3100', ...given] = process.argv.slice(2);

async function sitemapPaths() {
  const res = await fetch(`${base}/sitemap.xml`).catch(() => null);
  if (!res?.ok) {
    console.error(`check:a11y: cannot reach ${base}/sitemap.xml — start the production server first (npm run start -- -p 3100)`);
    process.exit(2);
  }
  const xml = await res.text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
}

/** Runs inside the page. Returns human-readable findings. */
function pageChecks() {
  const found = [];
  const parse = (c) => {
    const m = /rgba?\(([^)]+)\)/.exec(c);
    if (!m) return null;
    const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const lum = ({ r, g, b }) => {
    const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const blend = (top, bot) => ({ r: top.r * top.a + bot.r * (1 - top.a), g: top.g * top.a + bot.g * (1 - top.a), b: top.b * top.a + bot.b * (1 - top.a), a: 1 });
  /** Effective background: stacks translucent layers; null under a gradient or image (skipped). */
  const bgOf = (el) => {
    const stack = [];
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') return null;
      const c = parse(cs.backgroundColor);
      if (c && c.a > 0) {
        stack.push(c);
        if (c.a >= 1) break;
      }
    }
    let col = { r: 255, g: 255, b: 255, a: 1 };
    for (let i = stack.length - 1; i >= 0; i--) col = blend(stack[i], col);
    return col;
  };

  // 1.4.3 contrast of every visible text run.
  const seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const t = walker.currentNode;
    const el = t.parentElement;
    if (!t.textContent.trim() || !el || seen.has(el)) continue;
    seen.add(el);
    if (el.closest('svg, .katex-mathml, [aria-hidden="true"], .sr-only, script, style, noscript, [disabled], [aria-disabled="true"]')) continue;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    if (!r.width || !r.height || cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue;
    const fg = parse(cs.color);
    const bg = bgOf(el);
    if (!fg || !bg) continue;
    const l1 = lum(blend(fg, bg));
    const l2 = lum(bg);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const size = parseFloat(cs.fontSize);
    const need = size >= 24 || (Number(cs.fontWeight) >= 700 && size >= 18.66) ? 3 : 4.5;
    if (ratio < need) found.push(`contrast ${ratio.toFixed(2)} < ${need}: "${t.textContent.trim().slice(0, 30)}"`);
  }

  // 4.1.2 names and 2.5.8 target size (inline links in text are exempt).
  for (const el of document.querySelectorAll('a[href], button, input, select, textarea, [role="button"], [role="radio"], [role="tab"], [role="slider"], [tabindex]:not([tabindex="-1"])')) {
    const r = el.getBoundingClientRect();
    if (!r.width && !r.height) continue;
    const labelled = el.getAttribute('aria-labelledby')?.split(' ').map((id) => document.getElementById(id)?.textContent ?? '').join(' ');
    const name = (el.getAttribute('aria-label') || labelled || el.labels?.[0]?.textContent || el.textContent || el.getAttribute('title') || '').trim();
    const what = `${el.tagName.toLowerCase()}${el.type ? `[${el.type}]` : ''} "${name.slice(0, 30)}"`;
    if (!name && el.type !== 'hidden') found.push(`no accessible name: ${what}`);
    const inline = el.tagName === 'A' && getComputedStyle(el).display === 'inline';
    const box = el.type === 'radio' || el.type === 'checkbox' ? (el.closest('label') ?? el.labels?.[0] ?? el).getBoundingClientRect() : r;
    if (!inline && (box.width < 24 || box.height < 24)) found.push(`target ${Math.round(box.width)}×${Math.round(box.height)} < 24: ${what}`);
  }

  // Structure.
  if (document.documentElement.lang !== 'th') found.push('html lang is not "th"');
  if (document.querySelectorAll('h1').length !== 1) found.push(`${document.querySelectorAll('h1').length} h1 elements`);
  if (document.querySelectorAll('main').length !== 1) found.push('main landmark missing or repeated');
  let prev = 0;
  for (const h of document.querySelectorAll('h1, h2, h3, h4, h5, h6')) {
    const level = Number(h.tagName[1]);
    if (prev && level > prev + 1) found.push(`heading jumps h${prev}→h${level}: "${h.textContent.trim().slice(0, 30)}"`);
    prev = level;
  }
  const ids = {};
  for (const e of document.querySelectorAll('[id]')) ids[e.id] = (ids[e.id] ?? 0) + 1;
  for (const [id, n] of Object.entries(ids)) if (n > 1) found.push(`duplicate id "${id}" ×${n}`);
  for (const img of document.querySelectorAll('img:not([alt])')) found.push(`img without alt: ${img.src.slice(-40)}`);
  for (const el of document.querySelectorAll('svg[role="img"], [role="img"], canvas')) {
    if (!el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby') && !el.querySelector('title')) found.push(`picture without a name: ${el.tagName.toLowerCase()}`);
  }
  return found;
}

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'chrome' });
const paths = given.length ? given : await sitemapPaths();
let failures = 0;
const report = (label, list) => {
  if (!list.length) return;
  failures += list.length;
  console.log(`\n${label}`);
  for (const f of [...new Set(list)]) console.log(`  ${f}`);
};

for (const theme of ['light', 'dark']) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: theme });
  await ctx.addInitScript((t) => localStorage.setItem('cie:settings', JSON.stringify({ v: 1, theme: t })), theme);
  const page = await ctx.newPage();
  for (const p of paths) {
    await page.goto(base + p, { waitUntil: 'networkidle' });
    await page.waitForTimeout(150); // simulators load in their own chunk
    report(`[${theme}] ${p}`, await page.evaluate(pageChecks));
  }
  await ctx.close();
}

// 2.4.7 visible focus on every simulator page, and 1.4.10 reflow at 640 px (200% zoom) and 360 px.
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
for (const p of paths.filter((x) => x.startsWith('/simulator/'))) {
  await page.goto(base + p, { waitUntil: 'networkidle' });
  const noRing = [];
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press('Tab');
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      // .cie-range draws its focus ring on the thumb (app/globals.css), which getComputedStyle cannot read in Chrome.
      // Checked by screenshot on 2026-12-02 (M2 Task 5); if that CSS changes, re-check by eye.
      if (el.classList.contains('cie-range')) return null;
      const cs = getComputedStyle(el);
      const ring = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || (cs.boxShadow && cs.boxShadow !== 'none');
      return ring ? null : `${el.tagName.toLowerCase()} "${(el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 25)}"`;
    });
    if (info) noRing.push(`focus not visible: ${info}`);
  }
  report(`[focus] ${p}`, noRing);
}
for (const width of [640, 360]) {
  await page.setViewportSize({ width, height: 900 });
  for (const p of paths) {
    await page.goto(base + p, { waitUntil: 'networkidle' });
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (over > 0) report(`[reflow ${width}px] ${p}`, [`page scrolls sideways by ${over}px`]);
  }
}
await browser.close();

console.log(`\ncheck:a11y: ${paths.length} pages × 2 themes, ${failures} problem${failures === 1 ? '' : 's'}`);
process.exit(failures ? 1 : 0);
