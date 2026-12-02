'use client';

import { useId, useState, type CSSProperties } from 'react';
import { Icon } from './Icon';

export interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  decimals?: number;
  description?: string;
  onChange: (value: number) => void;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const snap = (v: number, step: number, min: number) => Math.round((v - min) / step) * step + min;

/**
 * Simulator input: a native range (arrow keys, PageUp/PageDown, Home/End for
 * free), −/+ buttons for one step, and a number box for typing an exact value.
 */
export function Slider({ label, value, min, max, step, unit, decimals, description, onChange }: SliderProps) {
  const id = useId();
  const dp = decimals ?? Math.max(0, (String(step).split('.')[1] ?? '').length);
  const fmt = (v: number) => v.toFixed(dp);
  const [draft, setDraft] = useState<string | null>(null);
  const set = (v: number) => onChange(Number(fmt(clamp(snap(v, step, min), min, max))));
  const pct = ((value - min) / (max - min)) * 100;

  const commitDraft = () => {
    if (draft === null) return;
    const n = Number(draft.replace(',', '.'));
    if (Number.isFinite(n)) set(n);
    setDraft(null);
  };

  return (
    <div className="grid gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={`${id}-range`} className="text-[0.92rem] font-medium">
          {label}
        </label>
        <span className="flex items-center gap-1">
          <input
            aria-label={`${label} (พิมพ์ค่า)`}
            inputMode="decimal"
            className="cie-num w-20 rounded-sm border border-line-strong bg-surface px-2 py-1 text-right text-[0.92rem]"
            value={draft ?? fmt(value)}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitDraft}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitDraft();
              if (e.key === 'Escape') setDraft(null);
            }}
          />
          {unit ? <span className="text-[0.85rem] text-muted">{unit}</span> : null}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={`ลด${label}`}
          onClick={() => set(value - step)}
          disabled={value <= min}
          className="cie-press grid h-11 w-11 shrink-0 place-items-center rounded-sm border border-line text-muted hover:text-text disabled:opacity-40"
        >
          <Icon name="minus" size={18} />
        </button>
        <input
          id={`${id}-range`}
          type="range"
          className="cie-range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-valuetext={`${fmt(value)}${unit ? ` ${unit}` : ''}`}
          aria-describedby={description ? `${id}-desc` : undefined}
          style={{ '--pct': `${pct}%` } as CSSProperties}
          onChange={(e) => set(Number(e.target.value))}
        />
        <button
          type="button"
          aria-label={`เพิ่ม${label}`}
          onClick={() => set(value + step)}
          disabled={value >= max}
          className="cie-press grid h-11 w-11 shrink-0 place-items-center rounded-sm border border-line text-muted hover:text-text disabled:opacity-40"
        >
          <Icon name="plus" size={18} />
        </button>
      </div>
      {description ? (
        <p id={`${id}-desc`} className="text-[0.82rem] text-muted">
          {description}
        </p>
      ) : null}
    </div>
  );
}
