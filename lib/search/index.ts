/**
 * Site search (PLAN §3.8). The index is built at build time and served as a
 * static JSON file; the browser downloads it only when someone searches.
 */
import type { Element } from '@/lib/chemistry-engine/data/elements';
import type { Registry } from '@/lib/content/registry';
import type { DataTableInfo } from '@/lib/content/data-tables';
import type { Block } from '@/lib/content/types';
import { normalizeText, tokenizeThai } from './tokenize';

export type SearchKind = 'chapter' | 'section' | 'formula' | 'simulator' | 'quiz' | 'element' | 'data';

export interface SearchEntry {
  id: string;
  kind: SearchKind;
  title: string;
  detail: string;
  href: string;
  /** Tokens of the title (weighted ×3) and of everything else. */
  titleTokens: string[];
  tokens: string[];
  /** Normalized full text for substring fallback. */
  text: string;
}

export interface SimulatorSearchInfo {
  id: string;
  title: string;
  subtitle: string;
  chapterId: string;
  tags: string[];
}

export interface SearchInput {
  registry: Registry;
  simulators: SimulatorSearchInfo[];
  elements: readonly Element[];
  dataTables: readonly DataTableInfo[];
}

/** Strips the inline markup so `**ตัวหนา**` and `$x$` index as plain words. */
const plain = (s: string) => s.replace(/\{\{eq:[\w-]+\}\}/g, ' ').replace(/[*`$\\{}[\]()_^]/g, ' ');

function entry(id: string, kind: SearchKind, title: string, detail: string, href: string, body: string[]): SearchEntry {
  const rest = [detail, ...body].map(plain).join(' ');
  return {
    id,
    kind,
    title,
    detail,
    href,
    titleTokens: tokenizeThai(plain(title)),
    tokens: tokenizeThai(rest),
    text: normalizeText(`${plain(title)} ${rest}`),
  };
}

function blockText(b: Block): string[] {
  switch (b.kind) {
    case 'text':
    case 'lead':
      return [b.text];
    case 'definition':
      return [b.term, b.text];
    case 'list':
      return b.items;
    case 'callout':
    case 'safety':
      return [b.title ?? '', b.text];
    default:
      return [];
  }
}

export function buildSearchIndex({ registry, simulators, elements, dataTables }: SearchInput): SearchEntry[] {
  const out: SearchEntry[] = [];
  for (const c of registry.getAllChapters()) {
    const href = registry.chapterHref(c);
    const label = `บทที่ ${c.number} ${c.title}`;
    out.push(entry(`chapter-${c.id}`, 'chapter', label, c.tagline, href, [c.titleEn, ...c.keywords, ...c.objectives]));

    // One entry per section, with the text that follows the heading.
    let current: { id: string; text: string; body: string[] } | null = null;
    const flush = () => {
      if (current) out.push(entry(`section-${c.id}-${current.id}`, 'section', current.text, `หัวข้อใน${label}`, `${href}#${current.id}`, current.body));
    };
    for (const b of c.learn) {
      if (b.kind === 'heading') {
        flush();
        current = { id: b.id, text: b.text, body: [] };
      } else if (current) current.body.push(...blockText(b));
    }
    flush();

    for (const f of c.formulas) {
      out.push(entry(`formula-${c.id}-${f.id}`, 'formula', f.name, label, `/formulas#${c.id}-${f.id}`, f.variables.map((v) => v.meaning)));
    }
    out.push(entry(`quiz-${c.id}`, 'quiz', `แบบทดสอบ ${label}`, `${c.quiz.length} ข้อ`, registry.quizHref(c), c.quiz.map((q) => q.topic)));
  }

  for (const s of simulators) {
    out.push(entry(`simulator-${s.id}`, 'simulator', s.title, s.subtitle, `/simulator/${s.id}`, s.tags));
  }

  for (const e of elements) {
    const name = e.nameTh ? `${e.nameTh} (${e.nameEn})` : e.nameEn;
    out.push(entry(`element-${e.symbol}`, 'element', `${e.symbol} · ${name}`, `ธาตุลำดับที่ ${e.z}`, `/periodic-table#el-${e.symbol}`, [e.nameEn]));
  }

  for (const t of dataTables) {
    out.push(entry(`data-${t.id}`, 'data', t.title, t.detail, `/data#${t.id}`, t.keywords));
  }
  return out;
}

/**
 * Every query word must match the entry: an exact token, a token prefix, or a
 * substring of the text (catches Thai words segmented differently). Title hits
 * weigh ×3.
 */
export function searchEntries(index: SearchEntry[], query: string, limit = 30): SearchEntry[] {
  const words = tokenizeThai(query);
  if (words.length === 0) return [];
  const scored: { e: SearchEntry; score: number }[] = [];
  for (const e of index) {
    let score = 0;
    let all = true;
    for (const w of words) {
      const s = wordScore(w, e.titleTokens) * 3 + wordScore(w, e.tokens) || (e.text.includes(w) ? 1 : 0);
      if (s === 0) {
        all = false;
        break;
      }
      score += s;
    }
    if (all) scored.push({ e, score });
  }
  return scored
    .sort((a, b) => b.score - a.score || a.e.title.length - b.e.title.length)
    .slice(0, limit)
    .map((x) => x.e);
}

function wordScore(w: string, tokens: string[]): number {
  if (tokens.includes(w)) return 3;
  if (tokens.some((t) => t.startsWith(w))) return 2;
  return 0;
}
