'use client';

import clsx from 'clsx';
import { useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent } from 'react';
import { ELEMENTS, ELEMENT_BY_SYMBOL, type Element } from '@/lib/chemistry-engine/data/elements';
import { CATEGORY_INFO, TREND_INFO, TREND_MAX_MIX, categoryOf, elementGridPosition, trendScale, trendValue, type TrendKey } from '@/lib/chemistry-engine/periodic';
import { ElementDetail } from './ElementDetail';

type Mode = 'category' | TrendKey;
const MODES: { id: Mode; label: string }[] = [
  { id: 'category', label: 'กลุ่มธาตุ' },
  { id: 'atomicRadius', label: 'รัศมีอะตอม' },
  { id: 'electronegativity', label: 'อิเล็กโทรเนกาติวิตี' },
  { id: 'ionizationEnergy', label: 'พลังงานไอออไนเซชัน' },
  { id: 'electronAffinity', label: 'สัมพรรคภาพอิเล็กตรอน' },
];

/** #el-Fe in the URL selects iron (search results link here). */
function subscribeHash(cb: () => void) {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
}
const hashSymbol = () => /^#el-([A-Z][a-z]?)$/.exec(window.location.hash)?.[1] ?? '';

const fmt = (v: number | null, key: TrendKey) => (v === null ? '—' : key === 'electronegativity' ? v.toFixed(2) : String(v));

export function PeriodicTable() {
  const [mode, setMode] = useState<Mode>('category');
  const [showValues, setShowValues] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const fromHash = useSyncExternalStore(subscribeHash, hashSymbol, () => '');
  const selected: Element | undefined = ELEMENT_BY_SYMBOL.get(picked ?? fromHash) ?? undefined;
  const refs = useRef(new Map<string, HTMLButtonElement>());
  const scale = useMemo(() => (mode === 'category' ? null : trendScale(mode)), [mode]);

  const byCell = useMemo(() => new Map(ELEMENTS.map((e) => [JSON.stringify(elementGridPosition(e.z)), e])), []);
  const [focusSym, setFocusSym] = useState('H');

  const move = (e: KeyboardEvent, el: Element) => {
    const d = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key];
    if (!d) return;
    e.preventDefault();
    let { row, col } = elementGridPosition(el.z);
    for (let i = 0; i < 18; i++) {
      row += d[0]!;
      col += d[1]!;
      if (row < 1 || row > 10 || col < 1 || col > 18) return;
      const next = byCell.get(JSON.stringify({ row, col }));
      if (next) {
        setFocusSym(next.symbol);
        refs.current.get(next.symbol)?.focus();
        return;
      }
    }
  };

  const cellStyle = (el: Element): CSSProperties => {
    if (!scale || mode === 'category') {
      return { background: `color-mix(in oklab, var(${CATEGORY_INFO[categoryOf(el)].tint}) var(--soft-mix), var(--surface))` };
    }
    const v = scale.value(el);
    return v === null ? {} : { background: `color-mix(in oklab, var(--primary) ${Math.round(v * TREND_MAX_MIX * 100)}%, var(--surface))` };
  };

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="สิ่งที่แสดงบนตาราง">
        {MODES.map((m) => (
          <label
            key={m.id}
            className={clsx(
              'flex min-h-11 cursor-pointer items-center rounded-sm border px-3 text-[0.9rem] font-medium has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent',
              mode === m.id ? 'border-transparent bg-accent-soft text-accent-ink' : 'border-line text-muted hover:text-text',
            )}
          >
            <input type="radio" name="pt-mode" className="sr-only" checked={mode === m.id} onChange={() => setMode(m.id)} />
            {m.label}
          </label>
        ))}
        {mode !== 'category' ? (
          <label className="ml-1 flex min-h-11 items-center gap-2 text-[0.9rem]">
            <input type="checkbox" checked={showValues} onChange={(e) => setShowValues(e.target.checked)} className="h-4 w-4" />
            แสดงตัวเลข
          </label>
        ) : null}
      </div>

      {scale && mode !== 'category' ? (
        <div className="flex flex-wrap items-center gap-3 text-[0.88rem]" aria-label="คำอธิบายสี">
          <span>{TREND_INFO[mode].labelTh}</span>
          <span className="cie-num">{fmt(scale.min, mode)}</span>
          <span aria-hidden="true" className="h-3 w-40 rounded-full border border-line" style={{ background: `linear-gradient(to right, var(--surface), color-mix(in oklab, var(--primary) ${TREND_MAX_MIX * 100}%, var(--surface)))` }} />
          <span className="cie-num">
            {fmt(scale.max, mode)} {TREND_INFO[mode].unit}
          </span>
          <span className="text-muted">
            · ช่องที่ไม่มีสีและมีขีด “—” คือไม่มีข้อมูล
            {TREND_INFO[mode].excludeReasonTh ? ` · ${TREND_INFO[mode].excludeReasonTh}` : ''}
          </span>
        </div>
      ) : (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[0.85rem]" aria-label="กลุ่มธาตุ">
          {Object.entries(CATEGORY_INFO).map(([k, c]) => (
            <li key={k} className="flex items-center gap-1.5">
              <span className="cie-num rounded-sm border border-line px-1 text-[0.72rem] font-semibold" style={{ background: `color-mix(in oklab, var(${c.tint}) var(--soft-mix), var(--surface))` }}>
                {c.abbr}
              </span>
              {c.labelTh}
            </li>
          ))}
        </ul>
      )}

      <div className="overflow-x-auto pb-2" role="region" aria-label="ตารางธาตุ เลื่อนดูด้านข้างได้" tabIndex={-1}>
        <div className="grid min-w-[56rem] gap-[3px]" style={{ gridTemplateColumns: 'repeat(18, minmax(0, 1fr))' }} role="group" aria-label="ธาตุ 118 ธาตุ ใช้ลูกศรเพื่อเลื่อนไปธาตุข้างเคียง">
          {ELEMENTS.map((el) => {
            const { row, col } = elementGridPosition(el.z);
            const value = mode === 'category' ? null : trendValue(mode, el);
            const sel = selected?.symbol === el.symbol;
            return (
              <button
                key={el.symbol}
                id={`el-${el.symbol}`}
                ref={(b) => {
                  if (b) refs.current.set(el.symbol, b);
                }}
                type="button"
                tabIndex={el.symbol === focusSym ? 0 : -1}
                onFocus={() => setFocusSym(el.symbol)}
                onClick={() => setPicked(el.symbol)}
                onKeyDown={(e) => move(e, el)}
                aria-pressed={sel}
                aria-label={`${el.nameTh ?? el.nameEn} สัญลักษณ์ ${el.symbol} เลขอะตอม ${el.z}${mode !== 'category' ? `, ${TREND_INFO[mode].labelTh} ${fmt(value ?? null, mode)}` : `, ${CATEGORY_INFO[categoryOf(el)].labelTh}`}`}
                style={{ gridRow: row, gridColumn: col, ...cellStyle(el) }}
                className={clsx(
                  'relative flex aspect-[5/6] flex-col items-center justify-center rounded-[6px] border text-text',
                  sel ? 'border-text ring-2 ring-accent' : 'border-line hover:border-line-strong',
                  row === 9 && 'mt-3',
                )}
              >
                <span className="cie-num absolute left-1 top-0.5 text-[0.6rem] leading-none">{el.z}</span>
                <span className="text-[0.95rem] font-semibold leading-none">{el.symbol}</span>
                <span className="cie-num mt-0.5 text-[0.62rem] leading-none text-muted">
                  {mode === 'category' ? CATEGORY_INFO[categoryOf(el)].abbr : showValues ? fmt(value ?? null, mode) : value === null ? '—' : ''}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div aria-live="polite">{selected ? <ElementDetail el={selected} /> : <p className="text-muted">เลือกธาตุเพื่อดูสมบัติ</p>}</div>
    </div>
  );
}
