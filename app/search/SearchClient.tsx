'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Icon } from '@/components/ui/Icon';
import { searchEntries, type SearchEntry, type SearchKind } from '@/lib/search/index';

const KIND_LABEL: Record<SearchKind, string> = {
  chapter: 'บทเรียน',
  section: 'หัวข้อ',
  formula: 'สูตร',
  simulator: 'เครื่องจำลอง',
  quiz: 'แบบทดสอบ',
  element: 'ธาตุ',
  data: 'ข้อมูลอ้างอิง',
};

export function SearchClient() {
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [index, setIndex] = useState<SearchEntry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const started = useRef(false);

  // Fetch the index on first interaction, not on page load.
  const load = () => {
    if (started.current) return;
    started.current = true;
    fetch('/search-index.json')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: SearchEntry[]) => setIndex(d))
      .catch(() => setFailed(true));
  };

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), 150);
    return () => clearTimeout(t);
  }, [query]);

  const results = useMemo(() => (index && debounced.trim() ? searchEntries(index, debounced) : []), [index, debounced]);
  const status = !debounced.trim()
    ? ''
    : failed
      ? 'โหลดข้อมูลค้นหาไม่สำเร็จ ลองรีเฟรชหน้า'
      : !index
        ? 'กำลังโหลดข้อมูลค้นหา'
        : results.length
          ? `พบ ${results.length} รายการ`
          : `ไม่พบ “${debounced.trim()}” ลองคำที่สั้นลง หรือสะกดแบบอื่น`;

  return (
    <div className="grid gap-5">
      <form role="search" onSubmit={(e) => e.preventDefault()} className="relative max-w-2xl">
        <label htmlFor="q" className="sr-only">ค้นหาทั้งเว็บ</label>
        <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input
          id="q"
          type="search"
          autoComplete="off"
          placeholder="เช่น ไทเทรต, เลขนัยสำคัญ, Fe, ความปลอดภัย"
          value={query}
          onFocus={load}
          onChange={(e) => {
            load();
            setQuery(e.target.value);
          }}
          className="min-h-13 w-full rounded-md border border-line-strong bg-surface pl-11 pr-4 text-[1.05rem]"
        />
      </form>
      <p aria-live="polite" className="min-h-6 text-[0.92rem] text-muted">{status}</p>
      <ul className="grid gap-2">
        {results.map((r) => (
          <li key={r.id}>
            <Link href={r.href} className="cie-press flex flex-col gap-1 rounded-md border border-line bg-surface p-4 hover:border-line-strong">
              <span className="flex flex-wrap items-center gap-2">
                <Badge>{KIND_LABEL[r.kind]}</Badge>
                <span className="font-semibold">{r.title}</span>
              </span>
              <span className="text-[0.9rem] text-muted">{r.detail}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
