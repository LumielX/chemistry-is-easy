import { describe, expect, it } from 'vitest';
import { buildSearchIndex, searchEntries } from '@/lib/search/index';
import { tokenizeThai } from '@/lib/search/tokenize';
import { createRegistry } from '@/lib/content/registry';
import { ELEMENTS } from '@/lib/chemistry-engine/data/elements';
import { DATA_TABLES } from '@/lib/content/data-tables';
import { validChapter } from './fixtures/chapters';

const registry = createRegistry([validChapter()]);
const index = buildSearchIndex({
  registry,
  simulators: [{ id: 'sim-a', title: 'ห้องแล็บเสมือน', subtitle: 'อ่านค่าบิวเรตและเลขนัยสำคัญ', chapterId: 'm4-99', tags: ['บิวเรต'] }],
  elements: ELEMENTS,
  dataTables: DATA_TABLES,
});

describe('tokenizeThai', () => {
  it('splits Thai text into words and lower-cases Latin', () => {
    const t = tokenizeThai('ความปลอดภัยในห้อง Lab');
    expect(t).toContain('lab');
    expect(t.join('')).toBe('ความปลอดภัยในห้องlab');
  });
  it('drops punctuation and spaces', () => {
    expect(tokenizeThai('  ,  ')).toEqual([]);
  });
});

describe('searchEntries', () => {
  it('returns nothing for an empty query', () => {
    expect(searchEntries(index, '   ')).toEqual([]);
  });

  it('finds Thai words inside compounds', () => {
    expect(searchEntries(index, 'ไทเทรต').some((e) => e.title.includes('การไทเทรต'))).toBe(true);
    expect(searchEntries(index, 'ปลอดภัย').some((e) => e.kind === 'chapter')).toBe(true);
  });

  it('finds an element by symbol, English or Thai name', () => {
    expect(searchEntries(index, 'Fe')[0]).toMatchObject({ kind: 'element', title: expect.stringContaining('Fe') });
    expect(searchEntries(index, 'iron').some((e) => e.id === 'element-Fe')).toBe(true);
    expect(searchEntries(index, 'เหล็ก').some((e) => e.id === 'element-Fe')).toBe(true);
  });

  it('finds simulators, formulas and quizzes', () => {
    expect(searchEntries(index, 'บิวเรต').some((e) => e.kind === 'simulator')).toBe(true);
    expect(searchEntries(index, 'สูตรสมมุติ').some((e) => e.kind === 'formula')).toBe(true);
    expect(searchEntries(index, 'แบบทดสอบ').some((e) => e.kind === 'quiz')).toBe(true);
  });

  it('requires every word of a multi-word query', () => {
    expect(searchEntries(index, 'ไทเทรต iron')).toEqual([]);
  });

  it('ranks title matches above body matches', () => {
    const r = searchEntries(index, 'บทนำ');
    expect(r[0]?.kind).toBe('section');
  });

  it('gives every entry a site-relative href', () => {
    for (const e of index) expect(e.href.startsWith('/')).toBe(true);
  });
});

describe('data tables in search (M2 Task 1, PLAN §3.8)', () => {
  it('finds a reference table on /data by its Thai name', () => {
    const hit = searchEntries(index, 'มวลอะตอม').find((e) => e.kind === 'data');
    expect(hit?.href).toBe('/data#weights');
  });

  it('every searchable table points at a section id that exists on /data', () => {
    expect(DATA_TABLES.map((t) => t.id).sort()).toEqual(['acid-base-constants', 'bond-energies', 'constants', 'gases-at-stp', 'half-lives', 'indicators', 'isotopic-composition', 'radii', 'reduction-potentials', 'solvents', 'weights']);
  });

  it('finds the chapter 3–5 tables, including Kb with its full name (PLAN §3.5)', () => {
    expect(searchEntries(index, 'ค่าคงที่ของการเพิ่มขึ้นของจุดเดือด').some((e) => e.kind === 'data' && e.href === '/data#solvents')).toBe(true);
    expect(searchEntries(index, 'พลังงานพันธะ').some((e) => e.kind === 'data' && e.href === '/data#bond-energies')).toBe(true);
    expect(searchEntries(index, 'ไอโซโทป').some((e) => e.kind === 'data' && e.href === '/data#isotopic-composition')).toBe(true);
  });

  it('finds the chapter 10 tables', () => {
    expect(searchEntries(index, 'ฟีนอล์ฟทาลีน').some((e) => e.kind === 'data' && e.href === '/data#indicators')).toBe(true);
    expect(searchEntries(index, 'ค่าคงที่การแตกตัวของกรด').some((e) => e.kind === 'data' && e.href === '/data#acid-base-constants')).toBe(true);
  });

  it('finds the chapter 2 tables', () => {
    expect(searchEntries(index, 'ครึ่งชีวิต').some((e) => e.kind === 'data' && e.href === '/data#half-lives')).toBe(true);
    expect(searchEntries(index, 'รัศมีไอออน').some((e) => e.kind === 'data' && e.href === '/data#radii')).toBe(true);
  });
});

describe('closing M2 (Task 30 Step 3, PLAN §3.8): real searches on the real site', () => {
  // Imported lazily so the fixture-based tests above stay independent of the real content.
  it('finds real results for the words learners type', async () => {
    const { allChapters } = await import('@/lib/content/generated/index');
    const { SIMULATORS } = await import('@/lib/simulators/registry');
    const real = buildSearchIndex({ registry: createRegistry(allChapters), simulators: SIMULATORS, elements: ELEMENTS, dataTables: DATA_TABLES });
    const expectations: [string, (e: ReturnType<typeof searchEntries>[number]) => boolean][] = [
      ['สมดุล', (e) => e.id === 'chapter-m5-09'],
      ['เลอชาเตอลิเย', (e) => e.kind === 'simulator' && e.id.includes('le-chatelier')],
      ['เลอชาเตอลิเอ', (e) => e.kind === 'simulator' && e.id.includes('le-chatelier')],
      ['ไทเทรต', (e) => e.kind === 'simulator' && e.id.includes('titration')],
      ['ไอโซเมอร์', (e) => e.id === 'chapter-m6-12'],
      ['ครึ่งชีวิต', (e) => e.kind === 'simulator' && e.id.includes('half-life')],
      ['pH', (e) => e.id === 'chapter-m5-10'],
      ['mole', (e) => e.id === 'chapter-m4-04'],
      ['พอลิเมอร์', (e) => e.id === 'chapter-m6-13'],
      ['บำบัดน้ำเสีย', (e) => e.kind === 'simulator' && e.id.includes('treatment-plant')],
    ];
    for (const [q, want] of expectations) expect(searchEntries(real, q).some(want), q).toBe(true);
  });
});
