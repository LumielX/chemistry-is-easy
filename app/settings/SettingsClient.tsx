'use client';

import clsx from 'clsx';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useProgress } from '@/lib/progress/store';
import type { Settings } from '@/lib/settings/preferences';
import { updateSettings, useSettings } from '@/lib/settings/useSettings';

function Choice<K extends keyof Settings>({ name, legend, value, options }: { name: K; legend: string; value: Settings[K]; options: [Settings[K], string][] }) {
  return (
    <fieldset>
      <legend className="text-[1.05rem] font-semibold">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map(([v, label]) => (
          <label
            key={String(v)}
            className={clsx(
              'flex min-h-11 cursor-pointer items-center gap-2 rounded-sm border px-4 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent',
              value === v ? 'border-transparent bg-accent-soft text-accent-ink' : 'border-line bg-surface',
            )}
          >
            <input type="radio" name={name} className="sr-only" checked={value === v} onChange={() => updateSettings({ [name]: v } as Partial<Settings>)} />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function SettingsClient() {
  const s = useSettings();
  const resetAll = useProgress((x) => x.resetAll);
  const dialog = useRef<HTMLDialogElement>(null);
  const [cleared, setCleared] = useState(false);

  return (
    <div className="grid max-w-2xl gap-8">
      <Choice name="theme" legend="ธีม" value={s.theme} options={[['system', 'ตามระบบ'], ['light', 'สว่าง'], ['dark', 'มืด']]} />
      <Choice name="motion" legend="การเคลื่อนไหว" value={s.motion} options={[['system', 'ตามระบบ'], ['reduce', 'ลดการเคลื่อนไหว'], ['full', 'แสดงเต็มที่']]} />
      <Choice name="density" legend="ขนาดตัวอักษรในบทเรียน" value={s.density} options={[['normal', 'ปกติ'], ['comfortable', 'ใหญ่ขึ้น'], ['large', 'ใหญ่มาก']]} />

      <section aria-labelledby="data" className="rounded-lg border border-line bg-surface p-5">
        <h2 id="data" className="text-[1.05rem]">ข้อมูลที่บันทึกในเครื่องนี้</h2>
        <p className="mt-1 text-[0.95rem] text-muted">ความคืบหน้า คะแนน และหัวข้อที่ควรทบทวน เก็บอยู่ในเบราว์เซอร์นี้เท่านั้น</p>
        <Button variant="outline" icon="reset" className="mt-3" onClick={() => dialog.current?.showModal()}>
          ล้างความคืบหน้าทั้งหมด
        </Button>
        <p aria-live="polite" className="mt-2 text-[0.92rem] text-ok-ink">{cleared ? 'ล้างข้อมูลแล้ว' : ''}</p>
      </section>

      <dialog ref={dialog} aria-labelledby="confirm-title" className="m-auto max-w-md rounded-lg border border-line bg-surface p-6 text-text shadow-md backdrop:bg-black/40">
        <h2 id="confirm-title" className="text-[1.15rem]">ล้างความคืบหน้าทั้งหมด?</h2>
        <p className="mt-2 text-[0.95rem]">ขั้นที่เรียนแล้วและคะแนนทุกบทจะหายไป และกู้คืนไม่ได้ ส่วนการตั้งค่าธีมยังอยู่เหมือนเดิม</p>
        <form method="dialog" className="mt-5 flex flex-wrap justify-end gap-2">
          <Button variant="outline" type="submit" autoFocus>
            ยกเลิก
          </Button>
          <Button
            type="submit"
            onClick={() => {
              resetAll();
              setCleared(true);
            }}
          >
            ล้างข้อมูล
          </Button>
        </form>
      </dialog>
    </div>
  );
}
