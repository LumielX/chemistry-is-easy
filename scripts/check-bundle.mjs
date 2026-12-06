/**
 * Post-build guard (PLAN §3.6): KaTeX/mhchem must never reach the browser, and
 * we want to know how much JavaScript each page actually loads.
 *  - fails if any client chunk in .next/static contains "katex" or "mhchem"
 *  - prints the JS each prerendered page references (uncompressed and gzip)
 */
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { gzipSync } from 'node:zlib';

const NEXT = '.next';
if (!existsSync(join(NEXT, 'static'))) {
  console.error('check-bundle: run `npm run build` first');
  process.exit(1);
}

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const chunks = walk(join(NEXT, 'static')).filter((f) => f.endsWith('.js'));
const leaks = chunks.filter((f) => /katex|mhchem/i.test(readFileSync(f, 'utf8')));
if (leaks.length) {
  console.error('check-bundle: KaTeX/mhchem found in client chunks:\n  ' + leaks.map((f) => relative('.', f)).join('\n  '));
  process.exit(1);
}
console.log(`check-bundle: ${chunks.length} client chunks, none contain katex/mhchem ✓`);

const pages = walk(join(NEXT, 'server', 'app')).filter((f) => f.endsWith('.html'));
const rows = pages.map((page) => {
  const html = readFileSync(page, 'utf8');
  const srcs = [...new Set([...html.matchAll(/\/_next\/(static\/[^"'\s]+?\.js)/g)].map((m) => m[1]))];
  let raw = 0;
  let gz = 0;
  for (const s of srcs) {
    const p = join(NEXT, s);
    if (!existsSync(p)) continue;
    const buf = readFileSync(p);
    raw += buf.length;
    gz += gzipSync(buf).length;
  }
  const route = '/' + relative(join(NEXT, 'server', 'app'), page).split('\\').join('/').replace(/(index)?\.html$/, '');
  return { route, raw, gz };
});
rows.sort((a, b) => a.route.localeCompare(b.route));
const kb = (n) => `${(n / 1024).toFixed(0)} KB`;
for (const r of rows) console.log(`  ${r.route.padEnd(48)} ${kb(r.raw).padStart(8)}  (gzip ${kb(r.gz)})`);

// Budget (PLAN §10, set when M2 closed, DECISIONS D-030): the largest page measured
// 193 KB gzip (chapter pages); allow about 9% growth before the build fails.
const BUDGET_GZIP_KB = 210;
const over = rows.filter((r) => r.gz / 1024 > BUDGET_GZIP_KB);
if (over.length) {
  console.error(`check-bundle: ${over.length} page(s) over the ${BUDGET_GZIP_KB} KB gzip budget:\n  ` + over.map((r) => `${r.route} ${kb(r.gz)}`).join('\n  '));
  process.exit(1);
}
console.log(`check-bundle: every page within ${BUDGET_GZIP_KB} KB gzip ✓`);
