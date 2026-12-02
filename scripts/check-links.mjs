/**
 * Checks that every cited URL still opens (PLAN §3.4). Needs network, so it is a
 * manual gate (`npm run check:links`), not part of `npm test`.
 * Reads URLs straight from content and data source files.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (p.endsWith('.ts')) out.push(p);
  }
  return out;
}

const files = [...walk('content'), ...walk('lib/chemistry-engine')];
const urls = new Set();
for (const f of files) for (const m of readFileSync(f, 'utf8').matchAll(/url:\s*'(https?:\/\/[^']+)'/g)) urls.add(m[1]);

const UA = 'Mozilla/5.0 (compatible; chemistry-is-easy link check)';
const results = await Promise.all(
  [...urls].map(async (url) => {
    for (const method of ['HEAD', 'GET']) {
      try {
        const res = await fetch(url, { method, redirect: 'follow', headers: { 'user-agent': UA }, signal: AbortSignal.timeout(15000) });
        if (res.status < 400) return { url, ok: true, status: res.status };
        if (method === 'GET') return { url, ok: false, status: res.status };
      } catch (e) {
        if (method === 'GET') return { url, ok: false, status: String(e.cause?.code ?? e.name) };
      }
    }
    return { url, ok: false, status: '?' };
  }),
);

// 403 usually means bot protection (the page opens in a real browser): listed for a manual check, not a failure.
const blocked = results.filter((r) => !r.ok && r.status === 403);
const bad = results.filter((r) => !r.ok && r.status !== 403);
for (const r of results) console.log(`${r.ok ? 'ok  ' : r.status === 403 ? 'WARN' : 'BAD '} ${r.status}  ${r.url}`);
console.log(`\ncheck-links: ${results.length - bad.length - blocked.length}/${results.length} reachable, ${blocked.length} blocked to scripts (open in a browser), ${bad.length} broken`);
process.exit(bad.length ? 1 : 0);
