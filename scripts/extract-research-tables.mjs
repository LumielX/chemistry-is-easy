/**
 * One-off, reproducible: turns the machine-captured tables in
 * docs/research/elements.md into data-sources/*.json for build-elements.ts.
 *   node scripts/extract-research-tables.mjs
 *
 * - ciaaw-atomic-weights.json: CIAAW Abridged Standard Atomic Weights 2024 (value before "±").
 *   Elements shown as "—" (no standard atomic weight) are omitted → null in the app.
 * - element-names-th.json: ORST CSV / Royal Gazette 2550 names, Z = 1–111 only.
 *   The unverified 112–118 table is deliberately NOT extracted (DECISIONS D-010).
 */
import { readFileSync, writeFileSync } from 'node:fs';

const md = readFileSync('docs/research/elements.md', 'utf8');
const section = (title) => {
  const start = md.indexOf(title);
  if (start < 0) throw new Error(`section not found: ${title}`);
  const next = md.indexOf('\n## ', start + title.length);
  return md.slice(start, next < 0 ? undefined : next);
};
const rows = (text) =>
  text
    .split('\n')
    .filter((l) => /^\|\s*\d+\s*\|/.test(l))
    .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));

// Q1 main table: | Z | Symbol | Name | Abridged (2024) | Notes | Standard (full) |
const q1 = section('## Q1.');
const mainTable = q1.slice(0, q1.indexOf('NUBASE') > 0 ? q1.lastIndexOf('| Z |') : undefined);
const weights = {};
for (const [z, symbol, , abridged] of rows(mainTable)) {
  if (!symbol || !abridged) continue;
  const m = /^(\d+(?:\.\d+)?)\s*±/.exec(abridged);
  if (m) weights[z] = Number(m[1]);
}

// Q4 main table (before the UNVERIFIED heading): | Z | Symbol | English | Thai | dictionary-2542 |
const q4 = section('## Q4.');
const verified = q4.slice(0, q4.indexOf('UNVERIFIED'));
const thai = {};
// Keep the primary name only: drop the research note "(normalized)" and alternate
// names given in parentheses, e.g. "อะลูมิเนียม (อะลูมินัม)" → "อะลูมิเนียม".
for (const [z, , , name] of rows(verified)) {
  const primary = name?.replace(/\s*\(.*\)\s*$/, '').trim();
  if (primary) thai[z] = primary.normalize('NFC');
}

const zs = Object.keys(thai).map(Number);
if (Math.max(...zs) > 111) throw new Error('unverified Thai names leaked into the extract');
writeFileSync('data-sources/ciaaw-atomic-weights.json', JSON.stringify(weights, null, 2) + '\n');
writeFileSync('data-sources/element-names-th.json', JSON.stringify(thai, null, 2) + '\n');
console.log(`weights: ${Object.keys(weights).length} elements · thai names: ${zs.length} (Z ${Math.min(...zs)}–${Math.max(...zs)})`);
