'use client';

import clsx from 'clsx';
import { useId } from 'react';
import { Button } from '@/components/ui/Button';
import type { Preset, Readout } from '@/lib/simulators/types';

/** Scenarios as a native radio group: arrow keys move between them for free. */
export function PresetPicker({ presets, active, onPick }: { presets: Preset[]; active: string | null; onPick: (id: string) => void }) {
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-2 text-[0.85rem] font-semibold text-muted">สถานการณ์ตัวอย่าง</legend>
      <div className="flex flex-wrap gap-1.5">
        {presets.map((p) => (
          <label
            key={p.id}
            title={p.description}
            className={clsx(
              'cie-press flex min-h-11 cursor-pointer items-center rounded-sm border px-3 text-[0.88rem] font-medium has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent',
              p.id === active ? 'border-transparent bg-accent-soft text-accent-ink' : 'border-line text-muted hover:text-text',
            )}
          >
            <input type="radio" name={name} value={p.id} checked={p.id === active} onChange={() => onPick(p.id)} className="sr-only" />
            {p.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function ReadoutGrid({ readouts }: { readouts: Readout[] }) {
  return (
    <dl className="grid grid-cols-2 gap-2">
      {readouts.map((r) => (
        <div key={r.label} className={clsx('rounded-sm border px-3 py-2', r.highlight ? 'border-transparent bg-accent-soft' : 'border-line bg-surface')}>
          <dt className="text-[0.8rem] text-muted">{r.label}</dt>
          <dd className={clsx('cie-num text-[1.05rem] font-semibold', r.highlight && 'text-accent-ink')}>
            {r.value}
            {r.unit ? <span className="ml-1 text-[0.85rem] font-medium text-muted">{r.unit}</span> : null}
          </dd>
          {r.hint ? <dd className="text-[0.78rem] text-muted">{r.hint}</dd> : null}
        </div>
      ))}
    </dl>
  );
}

export function TransportControls({ running, onToggle, onReset }: { running: boolean; onToggle: () => void; onReset: () => void }) {
  return (
    <div className="flex gap-2">
      <Button variant="secondary" icon={running ? 'pause' : 'play'} onClick={onToggle}>
        {running ? 'หยุดชั่วคราว' : 'เล่นต่อ'}
      </Button>
      <Button variant="outline" icon="reset" onClick={onReset}>
        เริ่มใหม่
      </Button>
    </div>
  );
}
